export const seasonId = (day: number) => Math.floor((day + 3) / 28)
export function season(p: any, day: number) {
  const id = seasonId(day)
  if (p.season?.id !== id)
    p.season = { id, points: 0, rounds: 0, wins: 0, top: 0 }
  return p.season
}
export function record(p: any, day: number, w: any, won: boolean) {
  const s = season(p, day)
  const earned =
    Math.min(100, Math.floor(w.count / 5)) +
    (won ? 50 : 0) +
    (w.daily || w.race ? 25 : 0)
  s.points += earned
  s.rounds++
  s.wins += +won
  s.top = Math.max(s.top, w.score)
  p.aurora ||= s.points >= 600
  p.solar ||= !!p.stars[100]
  const mode = w.daily ? 'daily' : w.race ? 'race' : 'tour'
  p.history = [
    { day, level: w.level, score: w.score, mode, won },
    ...(p.history || []),
  ].slice(0, 10)
  p.highs = { ...p.highs, [mode]: Math.max(p.highs?.[mode] || 0, w.score) }
  return earned
}
export function valid(p: any) {
  const n = (v: any, max = 1e9) => Number.isSafeInteger(v) && v >= 0 && v <= max
  const three = (v: any, max: number) =>
    Array.isArray(v) && v.length === 3 && v.every((x) => n(x, max))
  return (
    p &&
    Object.keys(p).every(
      (k) =>
        /^[A-Za-z][A-Za-z0-9]*$/.test(k) &&
        !['constructor', 'prototype', 'toString'].includes(k),
    ) &&
    (!p.season ||
      ['id', 'points', 'rounds', 'wins', 'top'].every((k) => n(p.season[k]))) &&
    (!p.highs ||
      ['tour', 'daily', 'race'].every(
        (k) => p.highs[k] === undefined || n(p.highs[k]),
      )) &&
    n(p.level, 100) &&
    p.level >= 1 &&
    three(p.stock, 1e9) &&
    three(p.built, 6) &&
    n(p.skin, 9) &&
    n(p.xp) &&
    n(p.plays) &&
    typeof p.stars === 'object' &&
    p.stars !== null &&
    !Array.isArray(p.stars) &&
    Object.entries(p.stars).every(([k, v]) => n(+k, 100) && v === true) &&
    (!p.history ||
      (Array.isArray(p.history) &&
        p.history.length <= 10 &&
        p.history.every(
          (r: any) =>
            r &&
            n(r.day, 100000) &&
            n(r.level, 100) &&
            r.level > 0 &&
            n(r.score) &&
            ['daily', 'tour', 'race'].includes(r.mode),
        ))) &&
    (!p.tasks ||
      (n(p.tasks.date) &&
        ['values', 'claimed'].every(
          (k) => Array.isArray(p.tasks[k]) && p.tasks[k].length === 4,
        ) &&
        p.tasks.values.every((v: any) => n(v)) &&
        p.tasks.claimed.every((v: any) => typeof v === 'boolean'))) &&
    (!p.nickname || (typeof p.nickname === 'string' && p.nickname.length <= 24))
  )
}
