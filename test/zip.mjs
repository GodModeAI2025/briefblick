import { launch, visit, click, starts, file, saveDownload, submit, wait } from './base.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

assert.deepEqual(readFileSync(new URL(file)), readFileSync('index.html'))

for (const type of ['chromium', 'webkit']) {
  const b = await launch(type)
  try {
    const ctx = await b.newContext({ offline: true, viewport: { width: 1300, height: 900 } })
    const p = await visit(ctx, file)
    await click(p, 'switch')
    await wait(p, '.sources')
    await starts(p, 'idea:')
    await p.locator('#state').filter({ hasText: 'Gespeichert' }).waitFor()
    const out = await saveDownload(p, () => click(p, 'eml'))
    assert.match(out.data.toString(), /In-Reply-To:/)
    await click(p, 'keep')
    await click(p, 'switch')
    await click(p, 'import')
    await p.fill('#accountName', 'Offline')
    await p.fill('#address', 'zugang@post.example')
    await p.locator('#files').setInputFiles({ name: out.name, mimeType: 'message/rfc822', buffer: out.data })
    await submit(p)
    await starts(p, 'open:')
    await starts(p, 'allow:')
    await p.locator('h1').filter({ hasText: 'Posteingang' }).waitFor()
    await p.reload()
    await starts(p, 'open:')
    assert.match(await p.locator('.body').innerText(), /Freitag/)
    await ctx.close()
    console.log(type, b.version(), 'extracted HTML, offline draft, EML, import and reload OK')
  } finally {
    await b.close()
  }
}
