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
    Math.min(100, Math.floor((w.total ?? w.count) / 5)) +
    (won ? 50 : 0) +
    (w.daily || w.race ? 25 : 0)
  s.points += earned
  s.rounds++
  s.wins += +won
  s.top = Math.max(s.top, w.score)
  p.aurora ||= s.points >= 600
  p.solar ||= !!p.stars[100]
  const mode =
    w.expedition ||
    (w.hunt ? 'hunt' : w.daily ? 'daily' : w.race ? 'race' : 'tour')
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
      [
        'tour',
        'daily',
        'race',
        'hunt',
        'endless',
        'survival',
        'duel',
        'rift',
      ].every((k) => p.highs[k] === undefined || n(p.highs[k]))) &&
    n(p.level, 150) &&
    p.level >= 1 &&
    three(p.stock, 1e9) &&
    three(p.built, 6) &&
    n(p.skin, 29) &&
    (p.voyage === undefined ||
      (p.voyage &&
        n(p.voyage.days, 100000) &&
        n(p.voyage.last, 100000) &&
        n(p.voyage.mask, 4095) &&
        n(p.voyage.bestWave) &&
        n(p.voyage.secrets, 31))) &&
    (p.skin < 12 ||
      (p.skin < 24
        ? !!(p.voyage?.mask & (1 << (p.skin - 12)))
        : p.voyage?.days >= [1, 2, 3, 7, 14, 28][p.skin - 24])) &&
    (p.skin !== 10 || p.comet === true) &&
    (p.skin !== 11 || p.eclipse === true) &&
    [p.comet, p.eclipse].every(
      (v) => v === undefined || typeof v === 'boolean',
    ) &&
    (p.hunt === undefined ||
      (p.hunt &&
        n(p.hunt.last, 100000) &&
        n(p.hunt.streak, 100000) &&
        p.hunt.streak > 0 &&
        n(p.hunt.wins, 28) &&
        p.hunt.wins > 0)) &&
    n(p.xp) &&
    n(p.plays) &&
    typeof p.stars === 'object' &&
    p.stars !== null &&
    !Array.isArray(p.stars) &&
    Object.entries(p.stars).every(([k, v]) => n(+k, 150) && v === true) &&
    (!p.history ||
      (Array.isArray(p.history) &&
        p.history.length <= 10 &&
        p.history.every(
          (r: any) =>
            r &&
            n(r.day, 100000) &&
            n(r.level, 150) &&
            r.level > 0 &&
            n(r.score) &&
            [
              'daily',
              'tour',
              'race',
              'hunt',
              'endless',
              'survival',
              'duel',
              'rift',
            ].includes(r.mode),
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

// One calendar shared by the lobby, game and result screen. Days start at 00:00 UTC.
export function festival(day: number) {
  const id = seasonId(day),
    offset = (day + 3) % 28,
    week = Math.floor(offset / 7),
    theme = id <= 743 ? id % 3 : (id - 744) % 8
  return {
    id,
    theme,
    week,
    level: [
      [11, 21, 71, 91],
      [31, 51, 81, 11],
      [61, 41, 21, 71],
      [101, 31, 111, 51],
      [111, 91, 101, 71],
      [121, 81, 51, 31],
      [131, 21, 61, 11],
      [141, 121, 71, 101],
    ][theme][week],
    remaining: 28 - offset,
    untilMap: 7 - (offset % 7),
  }
}
export function festivalProgress(p: any, day: number) {
  const run = p.hunt
  return {
    wins: run && seasonId(run.last) === seasonId(day) ? run.wins : 0,
    streak: run && run.last >= day - 1 && run.last <= day ? run.streak : 0,
    today: run?.last === day,
  }
}
export function rewardHunt(p: any, day: number) {
  if (p.hunt?.last >= day) return 0
  const prev = festivalProgress(p, day)
  const streak = prev.streak + 1,
    wins = prev.wins + 1
  p.hunt = { last: day, streak, wins }
  const extra = 20 + Math.min(streak - 1, 4) * 10
  p.xp += extra
  if (streak >= 3) p.comet = true
  if (wins >= 7) p.eclipse = true
  return extra
}

export function logVoyage(p: any, today: number, w: any, played: boolean) {
  const v = (p.voyage ??= {
    last: 0,
    days: 0,
    mask: 0,
    bestWave: 0,
    secrets: 0,
  })
  if (!played) return
  if (today > v.last) {
    v.days++
    v.last = today
  }
  for (const i of w.links) v.mask |= 1 << i
  if (w.endless) v.bestWave = Math.max(v.bestWave, w.wave)
  if (w.rift && w.cleared) v.secrets |= 1 << (w.biome - 10)
}
