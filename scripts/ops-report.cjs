#!/usr/bin/env node
/* Generates a local, credential-free release and growth operations snapshot. */
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const rootDir = path.resolve(__dirname, '..')
const outputDir = path.join(rootDir, 'reports')
const write = process.argv.includes('--write')
const read = file => fs.readFileSync(path.join(rootDir, file), 'utf8')
const count = pattern => [...read('sitemap.xml').matchAll(pattern)].length
const git = args => { try { return execFileSync('git', args, { cwd: rootDir, encoding: 'utf8' }).trim() } catch { return 'unavailable' } }
const levels = read('bus/levels.js').match(/\bid:\s*\d+/g) || []
const report = {
  generatedAt: new Date().toISOString(),
  site: 'https://play.mini-games.win',
  release: { branch: git(['branch', '--show-current']), commit: git(['rev-parse', '--short', 'HEAD']), clean: git(['status', '--porcelain']) === '' },
  inventory: { sitemapUrls: count(/<loc>\s*[^<]+\s*<\/loc>/g), fixedBusLevels: levels.length, flagshipPages: ['/', '/bus/', '/en/bus/', '/cosmos/', '/pocket-cosmos/'] },
  automation: { seoAudit: 'node scripts/seo-audit.cjs --strict', regressionSuite: 'node tests/bus.cjs && node tests/bus-playthrough.cjs && node tests/catalog.cjs' },
  manualDependencies: ['Google Search Console property verification and sitemap submission', 'Ad account, billing and campaign approval', 'Store or social account access for creative publishing'],
}
const markdown = `# Web Games operations report\n\nGenerated ${report.generatedAt}\n\n- Commit: ${report.release.commit}\n- Working tree clean: ${report.release.clean}\n- Sitemap URLs: ${report.inventory.sitemapUrls}\n- Fixed Bus Bay Stories levels: ${report.inventory.fixedBusLevels}\n\n## Automated checks\n\n- \`${report.automation.seoAudit}\`\n- \`${report.automation.regressionSuite}\`\n\n## Manual dependencies\n\n${report.manualDependencies.map(item => `- ${item}`).join('\n')}\n`
if (write) {
  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(path.join(outputDir, 'ops-report.json'), JSON.stringify(report, null, 2) + '\n')
  fs.writeFileSync(path.join(outputDir, 'ops-report.md'), markdown)
}
console.log(JSON.stringify(report, null, 2))
