import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { capture, click, dest, file, fill, fixture, pw, server, starts, submit, visit } from './base.mjs'

// Real browser APIs only. All application state changes go through the UI.
const name = 'briefblick_ungelesen'
const hash = createHash('sha256')
  .update(readFileSync(new URL(file)))
  .digest('hex')
const eml = (n, subject, reference = '') =>
  fixture(
    'probe-' + n + '.eml',
    [
      'From: ' + (n === 4 ? 'Fremd <fremd@extern.example>' : 'Rot <rot@quelle.example>'),
      'To: ziel@lokal.example',
      'Subject: ' + subject,
      'Date: Tue, 8 Dec 2026 10:0' + n + ':00 +0100',
      'Message-ID: <bb-' + n + '@quelle.example>',
      ...(reference ? ['References: <bb-' + reference + '@quelle.example>'] : []),
      'Content-Type: text/plain; charset=UTF-8',
      '',
      'Vertraulicher Testtext ' + n,
      '',
    ].join('\r\n'),
  )
const samples = [
  eml(1, 'Anfang'),
  eml(2, 'Zweiter Brief', 1),
  eml(3, 'Einzelbrief'),
  eml(4, 'Fremdbezug', 1),
]

async function run(browser, url, label, flag) {
  const ctx = await browser.newContext({
    offline: url === file,
    locale: 'de-DE',
    viewport: { width: 1330, height: 900 },
  })
  try {
    let foreign = 0
    await ctx.route('**/*', (route) => {
      if (route.request().url() === url) return route.continue()
      foreign++
      return route.abort()
    })
    const page = await visit(ctx, url)
    const api = await page.evaluate(() => ({
      document: typeof document.modelContext?.registerTool,
      navigator: typeof navigator.modelContext?.registerTool,
      getTools: typeof document.modelContext?.getTools,
      executeTool: typeof document.modelContext?.executeTool,
    }))
    assert.equal(api.document, 'function')
    assert.equal(api.getTools, 'function')
    assert.equal(api.executeTool, 'function')
    const report = {
      sha256: hash,
      browser: browser.version(),
      flag,
      origin: url === file ? 'file' : 'HTTP',
      api,
      steps: [],
    }
    const record = (stage, data) => {
      report.steps.push({ stage, ...data })
      console.log(label, stage, JSON.stringify(data))
    }
    const tools = () =>
      page.evaluate(async () => (await document.modelContext.getTools()).map((t) => t.name))
    async function none(stage) {
      const names = await tools()
      assert.deepEqual(names, [])
      record(stage, { getTools: names })
    }
    async function count(stage, expected) {
      const result = await page.evaluate(async () => {
        const api = document.modelContext
        const list = await api.getTools()
        return {
          getTools: list.map((t) => t.name),
          executeTool: list.length === 1 ? await api.executeTool(list[0], {}) : null,
        }
      })
      // Exact equality excludes labels, addresses, subjects and other payload.
      assert.deepEqual(result, { getTools: [name], executeTool: String(expected) })
      record(stage, result)
    }
    const show = (selector, phrase) => page.locator(selector).filter({ hasText: phrase }).first().waitFor()
    const tile = (phrase) => page.locator('#list .tile').filter({ hasText: phrase })
    const badge = (n) =>
      page.waitForFunction(
        (value) =>
          (document.querySelector('#nav [data-do="folder:inbox"] .count')?.textContent || '0') ===
          String(value),
        n,
      )
    await click(page, 'import')
    await fill(page, 'accountName', 'Lokale Probe')
    await fill(page, 'address', 'ziel@lokal.example')
    await page.locator('#files').setInputFiles(samples)
    await submit(page)
    await show('#notice', '4 neu · 4 zur Freigabe')
    await show('h1', 'Freigaben')
    await badge(0)
    await click(page, 'help')
    await show('#mcpControls', 'Anzahl freigeben')
    await none('Vier EML, vor WebMCP-Freigabe')
    await click(page, 'agent')
    await show('#mcpControls', 'Freigabe beenden')
    await count('WebMCP aktiv, beide Absender gesperrt', 0)
    await capture(page, label + '-freigabe')
    await click(page, 'cancel')
    await tile('Einzelbrief').click()
    await count('Vorschau vor Adressfreigabe', 0)
    await starts(page, 'allow:')
    await show('h1', 'Posteingang')
    await badge(3)
    assert.equal(await page.locator('#list .tile').count(), 2)
    assert.equal(await tile('Fremdbezug').count(), 0)
    await count('Erster Absender freigegeben, zweiter gesperrt', 3)
    await capture(page, label + '-eingang')
    await tile('Zweiter Brief').click()
    await badge(1)
    assert.equal(await page.locator('article .message').count(), 2)
    await count('Gespräch mit zwei Nachrichten geöffnet', 1)
    await tile('Einzelbrief').click()
    await badge(0)
    await count('Einzelbrief geöffnet', 0)
    await click(page, 'folder:gate')
    assert.equal(await page.locator('#list .tile').count(), 1)
    await tile('Fremdbezug').click()
    await count('Fremdbezug weiterhin gesperrt', 0)
    await starts(page, 'allow:')
    await badge(1)
    await count('Zweiter Absender freigegeben', 1)
    await click(page, 'settings')
    const contact = page.locator('dialog .setting').filter({ hasText: 'fremd@extern.example' })
    await contact.locator('[data-do^="revoke:"]').click()
    await contact.waitFor({ state: 'detached' })
    await click(page, 'cancel')
    await badge(0)
    await count('Adressfreigabe entzogen', 0)
    await click(page, 'folder:gate')
    await tile('Fremdbezug').click()
    await starts(page, 'allow:')
    await badge(1)
    await count('Adresse erneut freigegeben', 1)
    const retained = await page.evaluateHandle(async () => (await document.modelContext.getTools())[0])
    const schema = await retained.evaluate((t) => t.inputSchema)
    assert.deepEqual(schema, { type: 'object', properties: {}, additionalProperties: false })
    const denied = async (input) =>
      retained.evaluate(async (tool, args) => {
        try {
          await document.modelContext.executeTool(tool, args)
          return null
        } catch (e) {
          return e.name
        }
      }, input)
    const invalid = await denied({ body: true })
    assert.ok(invalid)
    record('Zusatzparameter abgewiesen', { error: invalid })
    await click(page, 'help')
    await click(page, 'agent')
    await show('#mcpControls', 'Anzahl freigeben')
    await none('Widerruf in der Hilfe')
    const stale = await denied({})
    assert.equal(stale, 'NotFoundError')
    record('Alter Verweis nach Widerruf', { error: stale })
    await retained.dispose()
    await capture(page, label + '-widerruf')
    await click(page, 'agent')
    await show('#mcpControls', 'Freigabe beenden')
    await count('Erneute Freigabe', 1)
    await click(page, 'cancel')
    await click(page, 'switch')
    await show('#head', 'Beispiel')
    await none('Beispielbereich')
    await click(page, 'switch')
    await badge(1)
    await none('Zurück zur eigenen Post')
    await click(page, 'help')
    await click(page, 'agent')
    await show('#mcpControls', 'Freigabe beenden')
    await count('Vor Neuladen', 1)
    await page.reload()
    await badge(1)
    await none('Nach Neuladen')
    assert.equal(foreign, 0)
    report.externalRequests = foreign
    writeFileSync(dest + '/' + label + '.json', JSON.stringify(report, null, 2) + '\n')
  } finally {
    await ctx.close()
  }
}

// Exercise a real browser refusal without mocking the interface.
async function blocked(browser, label, url) {
  const ctx = await browser.newContext()
  try {
    const page = await visit(ctx, url)
    await click(page, 'help')
    await click(page, 'agent')
    await page.locator('#error').filter({ hasText: 'Die Anzahl bleibt privat' }).waitFor()
    assert.equal(await page.locator('#mcpControls button').innerText(), 'Anzahl freigeben')
    assert.ok(
      await page.locator('#mcpControls button').evaluate((button) => {
        const box = button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
      }),
    )
    const result = await page.evaluate(async () => {
      try {
        await document.modelContext.getTools()
        return null
      } catch (error) {
        return error.name
      }
    })
    assert.equal(result, 'NotAllowedError')
    console.log(label, 'Permissions-Policy tools=()', result, 'Freigabe inaktiv')
    await capture(page, label + '-abgelehnt')
  } finally {
    await ctx.close()
  }
}
const local = await server((request, response) => {
  if (request.url !== '/blocked') return false
  response.setHeader('Permissions-Policy', 'tools=()')
  response.setHeader('Content-Type', 'text/html')
  response.end(readFileSync(new URL(file)))
  return true
})
try {
  for (const [label, executablePath, flag] of [
    ...(process.env.CHROME ? [['chrome', process.env.CHROME, '--enable-features=WebMCP']] : []),
    ['chromium', process.env.CHROMIUM, '--enable-blink-features=WebMCP'],
  ]) {
    const browser = await pw.chromium.launch({
      executablePath,
      args: [flag, '--disable-background-networking', '--disable-sync'],
    })
    try {
      console.log(label, browser.version(), flag)
      for (const [origin, url] of [
        ['file', file],
        ['http', local.url],
      ])
        await run(browser, url, label + '-' + origin, flag)
      await blocked(browser, label, local.url + 'blocked')
    } finally {
      await browser.close()
    }
  }
} finally {
  local.close()
}
