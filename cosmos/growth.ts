export const targets = [1, 1, 150, 25]
export const rewards = [20, 25, 35, 40]
export function dailyState(p: any, today: number) {
  if (p.tasks?.date !== today)
    p.tasks = {
      date: today,
      values: [1, 0, 0, 0],
      claimed: [false, false, false, false],
    }
  return p.tasks
}
export function settle(
  p: any,
  today: number,
  count: number,
  combo: number,
  won: boolean,
) {
  const q = dailyState(p, today)
  q.values[1]++
  q.values[2] += count
  q.values[3] = Math.max(combo, q.values[3])
  const xp = Math.min(60, Math.floor(count / 5)) + (won ? 20 : 0)
  p.xp += xp
  return xp
}
export function claim(p: any, date: number, i: number) {
  const q = dailyState(p, date)
  if (!targets[i] || q.claimed[i] || q.values[i] < targets[i]) return 0
  q.claimed[i] = true
  if (i === 0) {
    p.streak = p.lastDay === date - 1 ? p.streak + 1 : 1
    p.lastDay = date
    p.record = Math.max(p.record, p.streak)
  }
  const xp = rewards[i] + (i === 0 && p.streak % 7 === 0 ? 80 : 0)
  p.xp += xp
  p.stock[i % 3] += i === 0 ? 12 : 6
  return xp
}
export const rank = (xp: number) => 1 + Math.floor(xp / 100)
export function available(p: any) {
  const built = p.built.reduce((a: number, b: number) => a + b, 0)
  return [
    true,
    built >= 1,
    built >= 5,
    built >= 12,
    rank(p.xp) >= 2,
    rank(p.xp) >= 5,
    p.record >= 3,
    built === 18,
    !!p.aurora,
    !!p.solar,
    !!p.comet,
    !!p.eclipse,
    ...Array.from(
      { length: 12 },
      (_, i) => !!((p.voyage?.mask || 0) & (1 << i)),
    ),
    ...[1, 2, 3, 7, 14, 28].map((d) => (p.voyage?.days || 0) >= d),
  ]
}
