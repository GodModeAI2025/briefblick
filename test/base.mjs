import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createServer } from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
export const pw = require(process.env.PW || 'playwright')
export const dest = process.env.OUT || 'evidence'
fs.mkdirSync(dest, { recursive: true })
export const file = pathToFileURL(resolve(process.env.HTML || 'index.html')).href
export const launch = (type) =>
  pw[type].launch({ executablePath: process.env[type.toUpperCase()] || undefined })
export async function server(handler = () => false) {
  const srv = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.url === '/' || req.url === '/index.html') {
      res.setHeader('Content-Type', 'text/html')
      res.end(fs.readFileSync(new URL(file)))
      return
    }
    if (!(await handler(req, res))) {
      res.writeHead(404)
      res.end()
    }
  })
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  return { url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => srv.close() }
}
export const button = (p, k) => p.locator('[data-do="' + k + '"]:visible').first()
export const click = (p, k) => button(p, k).click()
export const starts = (p, k) =>
  p
    .locator('[data-do^="' + k + '"]:visible')
    .first()
    .click()
export const fill = (p, id, v) => p.locator('#' + id).fill(v)
export const submit = (p) => p.locator('dialog [type=submit]').click()
export async function capture(p, name) {
  await p.waitForTimeout(300)
  const over = await p.evaluate(() =>
    [
      ...document.querySelectorAll(
        'body,#head,#list,#readScroll,dialog,form,.tile,.bar,.summary,.end,article',
      ),
    ]
      .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
      .map((e) => [e.id || e.className, e.scrollWidth, e.clientWidth]),
  )
  if (over.length) console.log('overflow', name, over)
  await p.screenshot({ path: dest + '/' + name + '.png', animations: 'disabled' })
}
export async function visit(ctx, url) {
  const p = await ctx.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', (err) => console.error('pageerror', err))
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 200))
  })
  await p.goto(url)
  await p.locator('#query').waitFor()
  return p
}
export async function saveDownload(p, action) {
  const d = p.waitForEvent('download')
  await action()
  const file = await d
  return { name: file.suggestedFilename(), data: fs.readFileSync(await file.path()) }
}
export const text = (p, selector) => p.locator(selector).innerText()
export const wait = (p, s) => p.locator(s).first().waitFor()
export const fixture = (name, s) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(s) })
