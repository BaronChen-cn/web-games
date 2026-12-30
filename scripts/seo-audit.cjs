#!/usr/bin/env node
/* Deterministic, credential-free SEO and publishing audit for the static arcade. */
const fs = require('node:fs')
const path = require('node:path')

const rootDir = path.resolve(__dirname, '..')
const baseUrl = (process.env.SITE_URL || 'https://play.mini-games.win').replace(/\/$/, '')
const outPath = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : null
const strict = process.argv.includes('--strict')
const errors = []
const warnings = []
const checks = []

function read(file) {
  return fs.readFileSync(path.join(rootDir, file), 'utf8')
}
function exists(file) { return fs.existsSync(path.join(rootDir, file)) }
function check(ok, message, level = 'error') {
  checks.push({ ok, message, level })
  if (!ok) (level === 'error' ? errors : warnings).push(message)
}
function attr(html, selector) {
  const match = html.match(selector)
  return match ? (match[1] || '').trim() : ''
}
function pageFileFromUrl(url) {
  const parsed = new URL(url)
  let rel = decodeURIComponent(parsed.pathname).replace(/^\//, '')
  if (!rel || rel.endsWith('/')) rel += 'index.html'
  return rel
}
function canonicalFor(file) {
  const rel = file.replace(/\/index\.html$/, '').replace(/^index\.html$/, '')
  return `${baseUrl}/${rel ? `${rel}/` : ''}`
}

check(exists('robots.txt'), 'robots.txt exists')
check(exists('sitemap.xml'), 'sitemap.xml exists')
if (exists('robots.txt')) check(read('robots.txt').includes(`${baseUrl}/sitemap.xml`), 'robots.txt points to the production sitemap')

const sitemap = exists('sitemap.xml') ? read('sitemap.xml') : ''
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m => m[1].trim())
check(urls.length > 0, 'sitemap contains URLs')
check(new Set(urls).size === urls.length, 'sitemap has no duplicate URLs')
for (const url of urls) {
  let file
  try { file = pageFileFromUrl(url) } catch { check(false, `invalid sitemap URL: ${url}`); continue }
  check(exists(file), `sitemap target exists: ${url}`)
}

const flagship = ['index.html', 'bus/index.html', 'en/bus/index.html', 'cosmos/index.html', 'pocket-cosmos/index.html']
for (const file of flagship) {
  check(exists(file), `flagship page exists: ${file}`)
  if (!exists(file)) continue
  const html = read(file)
  const title = attr(html, /<title[^>]*>([^<]+)<\/title>/i)
  const description = attr(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
  const canonical = attr(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i)
  check(Boolean(title), `${file} has a title`)
  check(description.length >= 30, `${file} has a useful description of at least 30 characters`)
  check(canonical === canonicalFor(file), `${file} canonical matches its production URL`)
  if (file === 'bus/index.html' || file === 'en/bus/index.html' || file === 'pocket-cosmos/index.html') {
    check(/property=["']og:title["']/i.test(html), `${file} has og:title`)
    check(/property=["']og:description["']/i.test(html), `${file} has og:description`)
    check(/property=["']og:image["']/i.test(html), `${file} has og:image`)
    check(/application\/ld\+json/i.test(html), `${file} has JSON-LD structured data`)
  }
}

const result = {
  site: baseUrl,
  generatedAt: new Date().toISOString(),
  sitemapUrls: urls.length,
  flagshipPages: flagship.length,
  checks: checks.length,
  errors,
  warnings,
  passed: errors.length === 0,
}
if (outPath) {
  const absolute = path.resolve(outPath)
  fs.mkdirSync(path.dirname(absolute), { recursive: true })
  fs.writeFileSync(absolute, JSON.stringify(result, null, 2) + '\n')
}
console.log(`SEO audit ${result.passed ? 'passed' : 'failed'} · ${urls.length} sitemap URLs · ${errors.length} errors · ${warnings.length} warnings`)
for (const message of errors) console.log(`ERROR ${message}`)
for (const message of warnings) console.log(`WARN  ${message}`)
if (strict && errors.length) process.exitCode = 1
