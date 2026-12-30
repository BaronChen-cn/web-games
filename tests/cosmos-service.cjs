const { service } = require('../server/cosmos.cjs')
const { World } = require('../cosmos/world.ts')
const { record, season, seasonId, valid } = require('../cosmos/season.ts')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { randomBytes } = require('node:crypto')
;(async () => {
  const origin = 'http://127.0.0.1:8788',
    server = service(':memory:', origin)
  await once(server.listen(0, '127.0.0.1'), 'listening')
  try {
    const user = {
      name: 'testPilot',
      password: randomBytes(20).toString('hex'),
    }
    function device() {
      let cookie = ''
      return async (route, body = {}, status = 200) => {
        const res = await fetch(
          'http://127.0.0.1:' + server.address().port + '/api/cosmos/' + route,
          {
            method: 'POST',
            headers: { origin, cookie, 'content-type': 'application/json' },
            body: JSON.stringify(body),
          },
        )
        assert.equal(res.status, status, route)
        if (res.headers.get('set-cookie'))
          cookie = res.headers.get('set-cookie').split(';')[0]
        return res.json()
      }
    }
    const a = device(),
      b = device()
    await a('register', user)
    await b('login', user)
    const p = {
      stock: [10, 20, 30],
      built: [3, 3, 3],
      stars: { 1: true },
      level: 2,
      skin: 2,
      xp: 30,
      plays: 1,
    }
    const day = Math.floor(Date.now() / 86400000)
    for (let i = 0; i < 4; i++)
      record(p, day, { count: 600, score: 1800, level: 1 }, true)
    assert(p.aurora && valid(p))
    assert.equal(season(p, day + 28).points, 0)
    assert.equal(seasonId(day) + 1, seasonId(day + 28))
    await a('upload', { rev: 0, profile: p })
    await b('upload', { rev: 0, profile: p }, 409)
    assert.deepEqual((await b('download')).profile, p)
    const w = new World(11, day, true),
      steps = []
    while (!w.done && steps.length < 1800) {
      const skill = w.choices[0] ?? -1
      if (skill >= 0) w.choose(skill)
      const x = Math.round(Math.sin(w.elapsed) * 100),
        z = Math.round(Math.cos(w.elapsed) * 100),
        len = Math.max(100, Math.hypot(x, z))
      steps.push([x, z, 0, skill])
      w.step(1 / 30, x / len, z / len)
    }
    const result = await a('score', { steps, nick: 'MOMO', day })
    assert.equal(result.score, w.score)
    assert.deepEqual((await b('status')).board, [
      { nick: 'MOMO', score: w.score },
    ])
    await b('logout')
    console.log(
      'Cross-device login, save revision, seasonal reset and daily replay OK',
    )
  } finally {
    server.close()
  }
})()
