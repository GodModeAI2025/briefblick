import {
  launch,
  visit,
  click,
  starts,
  capture,
  file,
  server,
  fixture,
  submit,
  fill,
  button,
  text,
  wait,
  saveDownload,
  pw,
} from './base.mjs'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { resolve } from 'node:path'
const local = await server()
const awaitText = (p, q, part) => p.locator(q).filter({ hasText: part }).first().waitFor()
const prefs = async (p) => {
  await click(p, 'settings')
  await wait(p, '#restore')
}
const msg = (i) =>
  fixture(
    i + '.eml',
    [
      'Message-ID: <k' + i + '@isolated.example>',
      i ? 'In-Reply-To: <k' + (i - 1) + '@isolated.example>' : 'MIME-Version: 1.0',
      'Date: Wed, 10 Mar 2027 10:0' + i + ':00 +0100',
      'From: Atelier <test@isolated.example>',
      'To: mein@post.example',
      'Subject: Test <b>HTML</b>',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      i === 2 ? 'Fest vereinbart · 14. Juni um 12 Uhr.' : i === 8 ? 'Wann passt es?' : 'Nachricht ' + i,
    ].join('\r\n'),
  )
async function edges(b, type) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 840 }, reducedMotion: 'reduce' })
  const p = await visit(ctx, file)
  p.on('dialog', (d) => d.accept())
  await p.keyboard.press('n')
  await fill(p, 'address', 'mein@post.example')
  await fill(p, 'accountName', 'Test')
  await submit(p)
  await click(p, 'eml')
  await awaitText(p, '#error', 'Empfänger fehlt')
  await fill(p, 'to', 'wrong')
  await click(p, 'eml')
  await awaitText(p, '#error', 'E-Mail-Adressen')
  await fill(p, 'to', 'rechts@post.example')
  await fill(p, 'body', 'x'.repeat(2500))
  await click(p, 'mailto')
  await awaitText(p, '#error', 'zu lang')
  await click(p, 'discard')
  await click(p, 'folder:draft')
  assert.equal(await p.locator('.tile').count(), 0)
  await click(p, 'import')
  await p.locator('#files').setInputFiles(Array.from({ length: 9 }, (_, i) => msg(8 - i)))
  await submit(p)
  await awaitText(p, '#notice', '9 neu')
  await starts(p, 'open:')
  await starts(p, 'allow:')
  await awaitText(p, 'h1', 'Posteingang')
  assert.equal(await p.locator('article .message').count(), 9)
  await click(p, 'brief')
  assert.equal(await p.locator('.sources [data-do^="source:"]').count(), 5)
  await awaitText(p, '.sources', '14. Juni')
  assert.equal(await p.locator('article h2 b').count(), 0)
  await p.locator('.sources button').filter({ hasText: '14. Juni' }).click()
  await awaitText(p, '.body', '14. Juni')
  await click(p, 'pin')
  await click(p, 'pin')
  await click(p, 'archive')
  await click(p, 'folder:archive')
  await starts(p, 'open:')
  await click(p, 'archive')
  await click(p, 'folder:inbox')
  await starts(p, 'open:')
  await click(p, 'later')
  await submit(p)
  await click(p, 'folder:later')
  await starts(p, 'open:')
  await click(p, 'later')
  await click(p, 'folder:inbox')
  await starts(p, 'open:')
  await click(p, 'bell')
  await submit(p)
  await click(p, 'bell')
  await click(p, 'clearTime:remind')
  await p.locator('dialog').waitFor({ state: 'hidden' })
  await p.keyboard.press('r')
  await p.locator('#body').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('dialog').waitFor({ state: 'hidden' })
  await p.keyboard.press('/')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'query')
  await fill(p, 'query', 'Atelier')
  await wait(p, '.tile')
  await click(p, 'help')
  if (await button(p, 'agent').count()) {
    await click(p, 'agent')
    await awaitText(p, 'dialog', 'Freigabe beenden')
    await click(p, 'agent')
    await awaitText(p, 'dialog', 'Anzahl freigeben')
    console.log('native WebMCP registered and revoked')
  }
  await click(p, 'cancel')
  await prefs(p)
  await starts(p, 'priority:')
  await p.locator('dialog .gold').first().waitFor()
  await click(p, 'cancel')
  await click(p, 'folder:star')
  assert.equal(await p.locator('.tile').count(), 1)
  await ctx.close()
  console.log(type, 'long thread, keyboard, input checks, reversing actions OK')
  const fallback = await b.newContext()
  await fallback.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: null }))
  const page = await visit(fallback, local.url)
  await click(page, 'switch')
  await wait(page, '.tile')
  await click(page, 'help')
  await awaitText(page, 'dialog', 'Web Storage')
  await fallback.close()
  const session = await b.newContext()
  await session.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { value: null })
    Object.defineProperty(window, 'localStorage', { value: null })
    let tool = null,
      stopped = false
    Object.defineProperty(navigator, 'modelContext', {
      value: {
        registerTool(t, o) {
          tool = t
          o.signal.onabort = () => (stopped = true)
        },
      },
    })
    window.getResult = () => (stopped ? 'stopped' : tool?.execute())
    Object.defineProperty(window, 'LanguageModel', {
      value: {
        availability: async () => 'available',
        create: async () => ({
          prompt: async (s) => (s.includes('Fasse') ? 'Zusammenfassung [1]' : 'Entwurfsvorschlag'),
          destroy() {},
        }),
      },
    })
  })
  const q = await visit(session, file)
  q.on('dialog', (d) => d.accept())
  await awaitText(q, '#list', 'Keine dauerhafte')
  await click(q, 'switch')
  await wait(q, '.tile')
  assert.equal(await q.evaluate(() => window.getResult()), undefined)
  await click(q, 'help')
  await click(q, 'agent')
  const r = await q.evaluate(() => window.getResult())
  assert.deepEqual(r, { content: [{ type: 'text', text: '3' }] })
  await click(q, 'agent')
  assert.equal(await q.evaluate(() => window.getResult()), 'stopped')
  await click(q, 'cancel')
  await click(q, 'model')
  await awaitText(q, '.sources', 'Zusammenfassung [1]')
  await starts(q, 'idea:')
  await click(q, 'suggest')
  await q.waitForFunction(() => document.querySelector('#body').value === 'Entwurfsvorschlag')
  await session.close()
  console.log(type, 'simulated storage fallbacks and simulated WebMCP / LanguageModel OK')
}
async function crash() {
  const folder = mkdtempSync(resolve('.work', 'profile-'))
  const launch = () =>
    pw.chromium.launchPersistentContext(folder, {
      offline: true,
      executablePath: process.env.CHROMIUM || undefined,
    })
  let ctx = await launch()
  try {
    const p = await visit(ctx, file)
    await click(p, 'account')
    await fill(p, 'address', 'test@local.example')
    await fill(p, 'accountName', 'Offline')
    await submit(p)
    await click(p, 'compose')
    await fill(p, 'body', 'Vor Absturz')
    await awaitText(p, '#state', 'Gespeichert')
    const session = await ctx.newCDPSession(p)
    const crashed = p.waitForEvent('crash')
    session.send('Page.crash').catch(() => {})
    await crashed
  } finally {
    await ctx.close()
  }
  ctx = await launch()
  try {
    const p = await visit(ctx, file)
    await click(p, 'folder:draft')
    await starts(p, 'edit:')
    assert.equal(await p.inputValue('#body'), 'Vor Absturz')
    console.log('Chromium renderer crash, offline browser restart OK')
  } finally {
    await ctx.close()
  }
}
try {
  for (const type of ['chromium', 'webkit']) {
    const b = await launch(type)
    try {
      await edges(b, type)
    } finally {
      await b.close()
    }
  }
  await crash()
} finally {
  local.close()
}
