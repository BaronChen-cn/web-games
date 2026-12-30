#!/usr/bin/env node
/* Creates reusable, consistently tagged promotion links without contacting third-party APIs. */
const fs = require('node:fs')
const path = require('node:path')
const site = (process.env.SITE_URL || 'https://play.mini-games.win').replace(/\/$/, '')
const outputDir = path.resolve(__dirname, '../reports')
const channels = ['google-organic', 'youtube', 'tiktok', 'instagram', 'discord', 'wechat']
const games = [
  { slug: 'bus', name: '巴士站物语 · Bus Bay Stories', copy: '60 个固定关卡的颜色排序益智游戏，随时打开就能玩。' },
  { slug: 'cosmos', name: '吞噬宇宙 · Pocket Cosmos', copy: '从一粒星尘开始，逐步吞噬城市与恒星。' },
]
const links = games.flatMap(game => channels.map(channel => ({
  game: game.slug,
  channel,
  url: `${site}/${game.slug}/?utm_source=${channel}&utm_medium=organic_social&utm_campaign=flagship_games`,
  copy: game.copy,
})))
const result = { generatedAt: new Date().toISOString(), site, campaign: 'flagship_games', links }
const markdown = `# Flagship games promotion kit\n\nGenerated ${result.generatedAt}\n\n${games.map(game => `## ${game.name}\n\n${game.copy}\n\n${channels.map(channel => `- ${channel} ${links.find(link => link.game === game.slug && link.channel === channel).url}`).join('\n')}`).join('\n\n') }\n`
if (process.argv.includes('--write')) {
  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(path.join(outputDir, 'promo-kit.json'), JSON.stringify(result, null, 2) + '\n')
  fs.writeFileSync(path.join(outputDir, 'promo-kit.md'), markdown)
}
console.log(markdown)
