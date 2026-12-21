import { launch, visit, click, starts, capture, file, server } from './base.mjs'
const s = await server()
try {
  for (const type of ['chromium', 'webkit']) {
    const b = await launch(type)
    try {
      for (const origin of ['file', 'web']) {
        const ctx = await b.newContext({ viewport: { width: 1440, height: 940 }, locale: 'de-DE' })
        const p = await visit(ctx, origin === 'file' ? file : s.url)
        console.log(type, origin, b.version(), await p.evaluate(() => mode))
        const n = type + '-' + origin + '-'
        await capture(p, n + 'leer')
        await click(p, 'switch')
        await capture(p, n + 'eingang')
        await p.emulateMedia({ colorScheme: 'dark' })
        await capture(p, n + 'dunkel')
        await p.emulateMedia({ colorScheme: 'light', contrast: 'more' })
        await capture(p, n + 'kontrast')
        await p.emulateMedia({ contrast: 'no-preference' })
        for (const [width, height] of [
          [320, 600],
          [390, 844],
          [740, 340],
        ]) {
          await p.setViewportSize({ width, height })
          await capture(p, n + width)
          await starts(p, 'open:')
          await click(p, 'brief')
          await capture(p, n + width + '-post')
          await starts(p, 'idea:')
          await capture(p, n + width + '-entwurf')
          await click(p, 'cancel')
          await click(p, 'back')
        }
        await click(p, 'menu')
        await click(p, 'folder:gate')
        await starts(p, 'open:')
        await starts(p, 'allow:')
        await click(p, 'back')
        await ctx.close()
      }
    } finally {
      await b.close()
    }
  }
} finally {
  s.close()
}
