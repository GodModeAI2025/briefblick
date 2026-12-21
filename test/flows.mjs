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
} from './base.mjs'
import assert from 'node:assert/strict'
const cr = (s) => s.trim().replaceAll('\n', '\r\n') + '\r\n'
const main = cr(`From: =?ISO-8859-1?Q?J=F6rg_B=E4r?= <joerg@post.example>
To: ich@post.example
Reply-To: antwort@post.example
Subject: =?utf-8?Q?Pr=C3=BCfung_=C3=9Cberblick?=
Date: Wed, 10 Mar 2027 10:00:00 +0100
Message-ID: <A@t>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="m"

--m
Content-Type: multipart/alternative; boundary="a"

--a
Content-Type: text/plain; charset=iso-8859-1
Content-Transfer-Encoding: quoted-printable

Gr=FC=DFe aus K=F6ln. Bitte bis Montag antworten!
--a
Content-Type: text/html; charset=UTF-8

<script>alert(1)</script><img src="https://invalid.example/bad">
--a--
--m
Content-Type: text/html; name="test.html"
Content-Disposition: attachment; filename*=UTF-8''%C3%84pfel.html
Content-Transfer-Encoding: base64

${Buffer.from('<script>alert(7)</script>').toString('base64')}
--m--`)
const sep = 'From test@post.example Wed Mar 10 11:00:00 2027\r\n'
const follow = cr(`From: Ola <ola@post.example>
To: ich@post.example
Subject: Anderes Thema
Message-ID: <B@t>
Date: Wed, 10 Mar 2027 11:00:00 +0100
References: <A@t>
Content-Type: text/html; charset=UTF-8

<body><svg onload="alert(2)"></svg><iframe src="http://127.0.0.1:9"></iframe><p>Könnt ihr mir die Freigabe bestätigen?</p><img src="https://invalid.example/pixel"><script>document.title='bad'</script><div>&lt;img src=x&gt; &amp; mehr</div></body>`)
const mail = (from, id, sub, extra) =>
  cr(
    'From: ' +
      from +
      '\nTo: ich@post.example\nMessage-ID: <' +
      id +
      '@t>\nSubject: ' +
      sub +
      '\nDate: Wed, 10 Mar 2027 12:00:00 +0100\n' +
      extra +
      '\n\n>From fern',
  )
const many = [
  follow,
  main,
  mail('no-reply@post.example', 'C', 'Termin', 'Auto-Submitted: auto-generated'),
  mail('news@post.example', 'D', 'Lesetipp', 'List-Unsubscribe: <https://invalid.example/stop>'),
]
  .map((m) => sep + m)
  .join('')
const importFiles = async (p, files, initial) => {
  await click(p, 'import')
  if (initial) {
    await fill(p, 'accountName', 'Erstes')
    await fill(p, 'address', 'ich@post.example')
  }
  await p.locator('#files').setInputFiles(files)
  await submit(p)
}
async function account(p, addr, name) {
  await click(p, 'account')
  await fill(p, 'accountName', name)
  await fill(p, 'address', addr)
  await submit(p)
  await p.locator('dialog').waitFor({ state: 'hidden' })
}
async function approve(p, q) {
  await fill(p, 'query', q)
  await starts(p, 'open:')
  await starts(p, 'allow:')
  await until(p, 'h1', 'Posteingang')
  await wait(p, '#reader .message')
}
async function backup(p) {
  await click(p, 'settings')
  const b = await saveDownload(p, () => click(p, 'backup'))
  await click(p, 'cancel')
  return JSON.parse(b.data)
}
const tiles = (p) => p.locator('#list .tile').count()
const stamp = async (p) => {
  await p.getByText('Gespeichert', { exact: true }).waitFor()
}
const until = async (p, sel, re) =>
  p.waitForFunction(
    ([s, r]) => Array.from(document.querySelectorAll(s)).some((e) => e.innerText.includes(r)),
    [sel, re],
  )
async function run(b, url, label) {
  const ctx = await b.newContext({ viewport: { width: 1376, height: 850 }, locale: 'de-DE' })
  const net = [],
    bad = []
  ctx.on('request', (req) => {
    if (req.url() !== url) net.push(req.url())
  })
  ctx.on('page', (p) => p.on('pageerror', (err) => bad.push(err.message)))
  let p = await visit(ctx, url)
  p.on('dialog', (d) => d.dismiss())
  assert.equal(await tiles(p), 0)
  await importFiles(p, fixture('bad.eml', 'just text'), true)
  await until(p, '#error', 'From')
  await click(p, 'cancel')
  assert.equal((await backup(p)).data.accounts.length, 0)
  await importFiles(p, [fixture('main.eml', main), fixture('eingang.mbox', many)], true)
  await until(p, '#notice', '1 Duplikate')
  assert.equal(await tiles(p), 4)
  await approve(p, 'Jörg')
  assert.match(await text(p, 'article'), /Grüße aus Köln/)
  assert.match(await text(p, 'article'), /Äpfel.html/)
  assert.match(await text(p, 'article'), /Prüfung Überblick/)
  assert.doesNotMatch(await text(p, 'article'), /bestätigen/)
  const bin = await saveDownload(p, () => starts(p, 'file:'))
  assert.equal(bin.data.toString(), '<script>alert(7)</script>')
  assert.ok(bin.name.endsWith('.bin'))
  await starts(p, 'reply:')
  assert.equal(await p.inputValue('#to'), 'antwort@post.example')
  await stamp(p)
  await click(p, 'cancel')
  await click(p, 'folder:gate')
  await approve(p, 'Ola')
  assert.equal(await tiles(p), 1)
  assert.equal(await p.locator('article .message').count(), 2)
  assert.equal(await p.locator('article img,article iframe,article script').count(), 0)
  assert.match(await text(p, 'article'), /<img src=x> & mehr/)
  await click(p, 'brief')
  await starts(p, 'source:')
  assert.equal(await p.locator('.body').count(), 2)
  await starts(p, 'vip:')
  await click(p, 'pin')
  await click(p, 'folder:star')
  assert.equal(await tiles(p), 1)
  await starts(p, 'open:')
  await click(p, 'archive')
  await until(p, '#notice', 'Archiviert')
  assert.equal(await tiles(p), 0)
  await click(p, 'undo')
  await until(p, '#notice', 'rückgängig')
  assert.equal(await tiles(p), 1)
  await starts(p, 'open:')
  await click(p, 'read')
  await click(p, 'filter:unread')
  assert.equal(await tiles(p), 1)
  await starts(p, 'open:')
  await click(p, 'filter:all')
  await starts(p, 'open:')
  await click(p, 'category')
  await click(p, 'category:1')
  await click(p, 'filter')
  await click(p, 'filter:1')
  assert.equal(await tiles(p), 1)
  await click(p, 'filter:all')
  await starts(p, 'open:')
  await click(p, 'task')
  await fill(p, 'due', '2027-01-19')
  await fill(p, 'title', 'Probe')
  const task = JSON.parse((await saveDownload(p, () => submit(p))).data)
  assert.equal(task.format, 'arbeitsschritte/1')
  assert.deepEqual(task.tasks, [
    {
      id: task.tasks[0].id,
      title: 'Probe',
      notes: 'Könnt ihr mir die Freigabe bestätigen?',
      due: '2027-01-19',
      priority: 1,
      durationMinutes: 30,
      assignee: '',
      project: '',
      done: false,
    },
  ])
  await click(p, 'task')
  assert.equal(JSON.parse((await saveDownload(p, () => submit(p))).data).tasks[0].id, task.tasks[0].id)
  await starts(p, 'idea:')
  assert.match(await p.inputValue('#body'), /Könnt ihr/)
  await fill(p, 'body', 'Antwort mit Umlaut ä.')
  await fill(p, 'cc', 'kopie@post.example')
  await p.locator('#upload').setInputFiles(fixture('Bär.txt', 'Käse'))
  await until(p, '#parts', 'Bär.txt')
  await stamp(p)
  const output = await saveDownload(p, () => click(p, 'eml'))
  const out = output.data.toString()
  assert.match(out, /In-Reply-To: <B@t>/)
  assert.match(out, /References: <A@t>\s+<B@t>/)
  await click(p, 'mailto')
  await click(p, 'keep')
  await account(p, 'zweites@post.example', 'Zweites')
  await importFiles(p, [fixture('out.eml', output.data), fixture('main.eml', main)])
  await until(p, '#notice', '2 neu')
  await approve(p, 'ola@post.example')
  assert.match(await text(p, 'article'), /Antwort mit Umlaut ä/)
  assert.match(await text(p, 'article'), /Bär.txt/)
  assert.equal((await saveDownload(p, () => starts(p, 'file:'))).data.toString(), 'Käse')
  await starts(p, 'forward:')
  assert.equal(await p.inputValue('#to'), '')
  assert.match(await text(p, '#parts'), /Bär.txt/)
  await click(p, 'remove:0')
  assert.equal(await text(p, '#parts'), '')
  await p.locator('#from').selectOption({ index: 0 })
  await stamp(p)
  await click(p, 'keep')
  await click(p, 'box:')
  assert.equal(await tiles(p), 2)
  await fill(p, 'query', 'kein-treffer')
  assert.equal(await tiles(p), 0)
  await click(p, 'resetfilter')
  await click(p, 'filter:files')
  assert.equal(await tiles(p), 2)
  await p.locator('#nav .navitem').filter({ hasText: 'Erstes' }).click()
  await starts(p, 'open:')
  await click(p, 'bell')
  await fill(p, 'deadline', '2000-01-01T00:00')
  await submit(p)
  await until(p, '#error', 'Zukunft')
  const deadline = new Date(Date.now() + 3600000)
  await fill(p, 'deadline', await p.evaluate((ms) => localInput(ms), deadline.getTime()))
  await submit(p)
  await click(p, 'later')
  await fill(p, 'deadline', await p.evaluate((ms) => localInput(ms), deadline.getTime()))
  await submit(p)
  await click(p, 'folder:later')
  assert.equal(await tiles(p), 1)
  const stored = await backup(p)
  assert.equal(stored.data.accounts.length, 2)
  assert.equal(stored.data.mail.length, 6)
  assert.equal(stored.data.drafts.length, 3)
  assert.equal(stored.data.mail.find((m) => m.mid === '<C@t>').cat, 'Hinweis')
  assert.equal(stored.data.mail.find((m) => m.mid === '<D@t>').cat, 'Newsletter')
  assert.equal(stored.data.mail.find((m) => m.mid === '<D@t>').body, 'From fern')
  console.log(label, 'MIME, Gate, Thread, actions, exports and deadlines OK')
  await p.close()
  if (url === file) await ctx.setOffline(true)
  p = await visit(ctx, url)
  await p.clock.setFixedTime(new Date(Date.now() + 7200000))
  await until(p, '#notice', 'fällig')
  await click(p, 'folder:later')
  assert.equal(await tiles(p), 0)
  await click(p, 'folder:bell')
  await starts(p, 'open:')
  await starts(p, 'done:')
  await click(p, 'box:')
  await click(p, 'compose')
  await fill(p, 'to', 'eva@post.example')
  await fill(p, 'body', 'Tababbruch')
  await stamp(p)
  await p.close()
  p = await visit(ctx, url)
  await click(p, 'folder:draft')
  await until(p, '#list', 'Tababbruch')
  await starts(p, 'edit:')
  assert.equal(await p.inputValue('#body'), 'Tababbruch')
  const peer = await visit(ctx, url)
  await account(peer, 'drei@post.example', 'Drittes')
  await p.bringToFront()
  await until(p, '#nav', 'Drittes')
  assert.equal(await p.inputValue('#body'), 'Tababbruch')
  await fill(p, 'body', 'Bearbeitet')
  await stamp(p)
  await click(p, 'keep')
  await click(peer, 'box:')
  await click(peer, 'folder:draft')
  await peer.bringToFront()
  await until(peer, '#list', 'Bearbeitet')
  assert.ok((await backup(peer)).data.drafts.some((x) => x.body === 'Bearbeitet'))
  await starts(p, 'edit:')
  await starts(peer, 'edit:')
  await fill(p, 'body', 'Tab A')
  await stamp(p)
  await peer.bringToFront()
  await until(peer, '#error', 'parallel')
  await fill(peer, 'body', 'Tab B')
  await click(peer, 'copy')
  await stamp(peer)
  await click(peer, 'keep')
  await click(p, 'keep')
  await p.bringToFront()
  await until(p, '#list', 'Tab B')
  const checked = await backup(p)
  assert.ok(
    checked.data.drafts.some((d) => d.body === 'Tab A') &&
      checked.data.drafts.some((d) => d.body === 'Tab B'),
  )
  await peer.close()
  console.log(label, 'restart, draft and two tabs OK')
  await click(p, 'switch')
  await click(p, 'reset')
  await submit(p)
  await click(p, 'switch')
  assert.deepEqual((await backup(p)).data, checked.data)
  await click(p, 'settings')
  await starts(p, 'revoke:')
  await click(p, 'cancel')
  await click(p, 'settings')
  await starts(p, 'restore:')
  await submit(p)
  assert.deepEqual((await backup(p)).data, checked.data)
  await ctx.close()
  assert.deepEqual(net, [])
  assert.deepEqual(bad, [])
  const fresh = await b.newContext()
  p = await visit(fresh, url)
  await click(p, 'settings')
  const restore = (v) => p.locator('#restore').setInputFiles(fixture('probe.json', JSON.stringify(v)))
  await restore(task)
  await until(p, '#error', 'Falsches Format')
  const corrupt = structuredClone(checked)
  corrupt.data.mail[0].files[0].data = '!!!'
  await restore(corrupt)
  await until(p, '#error', 'Ungültig')
  await restore(checked)
  await submit(p)
  await wait(p, '#list .tile')
  assert.deepEqual((await backup(p)).data, checked.data)
  await fresh.close()
  console.log(label, 'isolation, auto-backup, clean profile restore, 0 foreign requests OK')
}
const s = await server()
try {
  for (const type of (process.env.BROWSERS || 'chromium webkit').split(' ')) {
    const b = await launch(type)
    try {
      for (const origin of (process.env.ORIGINS || 'file web').split(' ')) {
        console.log('Start', type, b.version(), origin)
        await run(b, origin === 'file' ? file : s.url, type + ' ' + origin)
      }
    } finally {
      await b.close()
    }
  }
} finally {
  s.close()
}
