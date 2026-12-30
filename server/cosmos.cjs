// Node 24+ behind an HTTPS reverse proxy mounted at /api/cosmos/.
// Use a persistent database outside the static website. No external packages.
const { createServer } = require('node:http')
const { DatabaseSync } = require('node:sqlite')
const {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
} = require('node:crypto')
const hash = require('node:util').promisify(scrypt)
const { valid } = require('../cosmos/season.ts')
const { World } = require('../cosmos/world.ts')
const digest = (v) => createHash('sha256').update(v).digest('hex')
function replay(day, steps) {
  if (!Array.isArray(steps) || steps.length > 1800) throw Error()
  const w = new World(11, day, true)
  for (const step of steps) {
    if (
      !Array.isArray(step) ||
      step.length !== 4 ||
      !step.every(Number.isInteger) ||
      w.done
    )
      throw Error()
    const [x, z, boost, skill] = step
    if (Math.hypot(x, z) > 100.72 || boost < 0 || boost > 1) throw Error()
    if (w.choices.length) {
      if (!w.choices.includes(skill)) throw Error()
      w.choose(skill)
    } else if (skill !== -1) throw Error()
    if (boost) w.boost()
    const len = Math.max(100, Math.hypot(x, z))
    w.step(1 / 30, x / len, z / len)
  }
  if (!w.done && steps.length !== 1800) throw Error()
  return w.score
}
function service(path, origin) {
  if (
    !origin ||
    (!/^https:\/\//.test(origin) && !/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
  )
    throw Error('Configure HTTPS origin')
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY,name TEXT COLLATE NOCASE UNIQUE,salt TEXT,key BLOB,save TEXT,rev INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,player INTEGER REFERENCES players(id) ON DELETE CASCADE,expires INTEGER);
 CREATE TABLE IF NOT EXISTS board(day INTEGER,player INTEGER REFERENCES players(id) ON DELETE CASCADE,nick TEXT,score INTEGER,PRIMARY KEY(day,player));`)
  const sql = (s) => db.prepare(s)
  const attempts = new Map()
  let minute = 0
  const server = createServer(async (req, res) => {
    // Static allowlist for an optional standalone game origin. The public Pages build remains offline.
    if (req.method === 'GET') {
      const url = req.url.split('?')[0]
      const page = [
        '/cosmos/',
        '/en/cosmos/',
        '/cosmos/index.html',
        '/en/cosmos/index.html',
      ].includes(url)
      if (
        !page &&
        ![
          '/cosmos/game.js',
          '/shared/cosmos.css',
          '/shared/locale.js',
          '/shared/translate.js',
          '/shared/locale.css',
          '/shared/vendor/three.min.js',
          '/covers/cosmos.webp',
        ].includes(url)
      ) {
        res.writeHead(302, {
          Location:
            'https://play.mini-games.win' +
            (url.startsWith('/en/') ? '/en/' : ''),
        })
        return res.end()
      }
      const file = require('node:path').join(
        __dirname,
        '..',
        url + (url.endsWith('/') ? 'index.html' : ''),
      )
      const type = page
        ? 'text/html; charset=utf-8'
        : url.endsWith('.webp')
          ? 'image/webp'
          : url.endsWith('.js')
            ? 'text/javascript'
            : 'text/css'
      res.setHeader('Content-Type', type)
      if (page) {
        res.setHeader('Cache-Control', 'no-store')
        return res.end(
          require('node:fs')
            .readFileSync(file, 'utf8')
            .replace(
              'data-id="cosmos"',
              'data-id="cosmos" data-cloud="enabled"',
            )
            .replace(
              /<script async src="https:\/\/www.google[^]*?<\/script>/,
              '',
            )
            .replace(
              'href="../index.html"',
              'href="https://play.mini-games.win/' +
                (url.startsWith('/en/') ? 'en/' : '') +
                '"',
            ),
        )
      }
      return require('node:fs').createReadStream(file).pipe(res)
    }
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    const reply = (code, data = {}) => {
      res.statusCode = code
      res.end(JSON.stringify(data))
    }
    try {
      if (
        !req.url.startsWith('/api/cosmos/') ||
        req.method !== 'POST' ||
        req.headers.origin !== origin ||
        req.headers['content-type'] !== 'application/json'
      )
        return reply(403)
      let raw = ''
      req.setEncoding('utf8')
      for await (const s of req) {
        raw += s
        if (raw.length > 80000) return reply(413)
      }
      const body = JSON.parse(raw),
        route = req.url.split('/').pop()
      const now = Date.now(),
        day = Math.floor(now / 86400000)
      if (minute !== Math.floor(now / 60000)) {
        minute = Math.floor(now / 60000)
        attempts.clear()
        sql('DELETE FROM sessions WHERE expires<?').run(now)
      }
      const ip = req.socket.remoteAddress
      const limit = (key, max) => {
        const k = ip + key,
          n = (attempts.get(k) || 0) + 1
        attempts.set(k, n)
        return n > max
      }
      const token = digest(
        req.headers.cookie?.match(/(?:^|; )pc_session=([a-f0-9]{64})/)?.[1] ||
          '',
      )
      const cookie = (value, ttl) =>
        res.setHeader(
          'Set-Cookie',
          'pc_session=' +
            value +
            '; HttpOnly; SameSite=Strict; Path=/api/cosmos/; Max-Age=' +
            ttl +
            (origin.startsWith('https') ? '; Secure' : ''),
        )
      if (route === 'register' || route === 'login') {
        if (limit('login', 20)) return reply(429)
        const { name, password } = body
        if (
          typeof name !== 'string' ||
          !/^\w{4,24}$/.test(name) ||
          typeof password !== 'string' ||
          password.length < 12 ||
          password.length > 128
        )
          return reply(400)
        const user = sql('SELECT * FROM players WHERE name=?').get(name)
        const salt = user?.salt || randomBytes(16).toString('hex')
        const key = await hash(password, salt, 32, {
          N: 32768,
          maxmem: 64 * 1024 * 1024,
        })
        let id
        if (route === 'register') {
          const result = sql(
            'INSERT OR IGNORE INTO players(name,salt,key) VALUES(?,?,?)',
          ).run(name, salt, key)
          if (!result.changes) return reply(409)
          id = result.lastInsertRowid
        } else {
          if (!user || !timingSafeEqual(user.key, key)) return reply(401)
          id = user.id
        }
        const value = randomBytes(32).toString('hex')
        sql('DELETE FROM sessions WHERE token=?').run(token)
        sql('INSERT INTO sessions VALUES(?,?,?)').run(
          digest(value),
          id,
          now + 86400000,
        )
        cookie(value, 86400)
        return reply(200)
      }
      const user = sql(
        'SELECT p.id,p.name,p.rev,p.save FROM players p JOIN sessions s ON p.id=s.player WHERE s.token=? AND expires>?',
      ).get(token, now)
      if (!user) return reply(401)
      if (route === 'logout') {
        sql('DELETE FROM sessions WHERE token=?').run(token)
        cookie('', 0)
        return reply(200)
      }
      if (route === 'status')
        return reply(200, {
          name: user.name,
          rev: user.rev,
          board: sql(
            'SELECT nick,score FROM board WHERE day=? ORDER BY score DESC,player LIMIT 20',
          ).all(day),
        })
      if (route === 'download')
        return reply(200, { profile: JSON.parse(user.save), rev: user.rev })
      if (route === 'upload') {
        if (!valid(body.profile)) return reply(400)
        const r = sql(
          'UPDATE players SET save=?,rev=rev+1 WHERE id=? AND rev=?',
        ).run(JSON.stringify(body.profile), user.id, body.rev)
        return reply(r.changes ? 200 : 409)
      }
      if (route === 'score') {
        if (limit('score', 10)) return reply(429)
        if (
          body.day !== day ||
          typeof body.nick !== 'string' ||
          !/^([\p{L}\p{N}_ -]){1,16}$/u.test(body.nick)
        )
          return reply(400)
        const score = replay(day, body.steps)
        sql(
          'INSERT INTO board VALUES(?,?,?,?) ON CONFLICT(day,player) DO UPDATE SET nick=excluded.nick,score=excluded.score WHERE excluded.score>board.score',
        ).run(day, user.id, body.nick, score)
        return reply(200, { score })
      }
      return reply(404)
    } catch {
      return reply(400)
    }
  })
  server.on('close', () => db.close())
  return server
}
module.exports = { service, replay }
if (require.main === module) {
  const { COSMOS_DB, COSMOS_ORIGIN, PORT } = process.env
  if (!COSMOS_DB) throw Error('Provide COSMOS_DB outside the site directory')
  service(COSMOS_DB, COSMOS_ORIGIN).listen(Number(PORT || 8787), '127.0.0.1')
}
