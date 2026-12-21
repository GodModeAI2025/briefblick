import {
  launch,
  visit,
  click,
  starts,
  fill,
  file,
  server,
  submit,
  wait,
  text,
  fixture,
  saveDownload,
} from './base.mjs'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
const cap = 'urn:ietf:params:jmap:mail',
  sub = 'urn:ietf:params:jmap:submission'
const a = 'seite-a@post.example',
  b = 'seite-b@post.example'
const tokens = new Map([
  [a, randomUUID()],
  [b, randomUUID()],
])
const host = await server(),
  seen = [],
  submissions = [],
  failures = []
let uploaded,
  receiver,
  authFailures = 0,
  mode = ''
const stub = await server(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  if (req.method === 'OPTIONS') {
    res.end()
    return true
  }
  const auth = req.headers.authorization
  const user = [...tokens.keys()].find((u) => auth === 'Bearer ' + tokens.get(u))
  if (!user) {
    authFailures++
    res.writeHead(401)
    res.end()
    return true
  }
  if (!/^\/(session|api|download|upload)/.test(req.url)) failures.push('unexpected url')
  if ([...tokens.values()].some((t) => req.url.includes(t))) failures.push('token in url')
  const origin = stub.url
  const json = (obj) => {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(obj))
  }
  let body = ''
  for await (const chunk of req) body += chunk
  if (req.url === '/session') {
    json({
      accounts: { abc: { accountCapabilities: { [cap]: {}, [sub]: {} } } },
      primaryAccounts: { [cap]: 'abc' },
      apiUrl: mode === 'redirect' ? host.url + 'api' : origin + 'api',
      uploadUrl: origin + 'upload/{accountId}',
      downloadUrl: origin + 'download/{accountId}/{blobId}/{name}?accept={type}',
    })
  } else if (req.url === '/api') {
    const { methodCalls, using } = JSON.parse(body),
      [method, args, id] = methodCalls[0]
    seen.push(method)
    if (args.accountId !== 'abc' || !using.includes(cap)) failures.push('account')
    const result = { accountId: 'abc' }
    if (method === 'Mailbox/get')
      result.list = ['inbox', 'drafts', 'sent'].map((k) => ({ role: k, id: k + '-id' }))
    else if (method === 'Identity/get') result.list = [{ id: 'myid', email: user }]
    else if (method === 'Email/import') {
      if (!args.emails.msg.mailboxIds['drafts-id'] || args.emails.msg.blobId !== 'blob')
        failures.push('import')
      result.created = { msg: { id: 'out' } }
    } else if (method === 'EmailSubmission/set') {
      if (
        args.create.go.emailId !== 'out' ||
        args.create.go.identityId !== 'myid' ||
        !args.onSuccessUpdateEmail['#go']['mailboxIds/sent-id'] ||
        !using.includes(sub)
      )
        failures.push('submission')
      if (mode === 'drop') {
        res.writeHead(503)
        res.end()
        return true
      }
      result.created = { go: { id: 'ok' } }
      submissions.push(uploaded)
      receiver = uploaded.includes('To: ' + b) ? b : a
    } else if (method === 'Email/query') {
      if (args.filter.inMailbox !== 'inbox-id' || args.limit !== 25) failures.push('filter')
      result.ids = receiver === user ? ['in'] : []
    } else if (method === 'Email/get')
      result.list = [{ id: 'in', size: uploaded.length, blobId: 'blob', keywords: {} }]
    else failures.push('unknown')
    json({ methodResponses: [[method, result, id]] })
  } else if (req.url === '/upload/abc' && req.headers['content-type'] === 'message/rfc822') {
    uploaded = body
    json({ blobId: 'blob', size: body.length })
  } else if (req.url === '/download/abc/blob/post.eml?accept=message%2Frfc822' && receiver === user) {
    res.end(uploaded)
  } else {
    failures.push('wrong path')
    res.writeHead(404)
    res.end()
  }
  return true
})
async function start(browser, url, addr) {
  const ctx = await browser.newContext()
  const p = await visit(ctx, url)
  p.on('dialog', (d) => d.accept())
  await click(p, 'account')
  await fill(p, 'address', addr)
  await fill(p, 'accountName', addr === a ? 'A' : 'B')
  await submit(p)
  await p.locator('dialog').waitFor({ state: 'hidden' })
  return p
}
async function auth(p, token) {
  await fill(p, 'session', stub.url + 'session')
  await fill(p, 'token', token)
}
async function fetchPost(p, addr) {
  await click(p, 'settings')
  await starts(p, 'fetch:')
  await auth(p, tokens.get(addr))
  await submit(p)
  await p.locator('dialog').waitFor({ state: 'hidden' })
}
async function send(p, addr) {
  await click(p, 'send')
  await auth(p, tokens.get(addr))
  await click(p, 'transmit')
}
async function check(p) {
  await click(p, 'settings')
  const data = (await saveDownload(p, () => click(p, 'backup'))).data.toString()
  await click(p, 'cancel')
  for (const t of tokens.values()) assert.ok(!data.includes(t))
  assert.ok(!data.includes(stub.url))
  return JSON.parse(data).data
}
async function run(browser, url) {
  mode = ''
  receiver = null
  const left = await start(browser, url, a),
    right = await start(browser, url, b)
  await click(left, 'compose')
  await fill(left, 'to', b)
  await fill(left, 'sub', 'Grüße')
  await fill(left, 'body', 'Anfrage aus A?')
  await left.locator('#upload').setInputFiles(fixture('Anhang.txt', 'vom ersten Profil'))
  await wait(left, '#parts button')
  await send(left, b)
  await left.getByText(/keine bestätigte/).waitFor()
  assert.equal(await left.inputValue('#token'), '')
  await send(left, a)
  await left.locator('dialog').waitFor({ state: 'hidden' })
  assert.equal((await check(left)).mail[0].sent, true)
  await click(right, 'settings')
  await starts(right, 'fetch:')
  await auth(right, randomUUID())
  await submit(right)
  await right.getByText(/HTTP 401/).waitFor()
  mode = 'redirect'
  await auth(right, tokens.get(b))
  await submit(right)
  await right.getByText(/Fremder/).waitFor()
  mode = ''
  await click(right, 'cancel')
  await fetchPost(right, b)
  await starts(right, 'open:')
  await starts(right, 'allow:')
  await right.locator('h1').filter({ hasText: 'Posteingang' }).waitFor()
  assert.match(await text(right, 'article'), /Anfrage aus A/)
  assert.match(await text(right, 'article'), /Grüße/)
  const f = await saveDownload(right, () => starts(right, 'file:'))
  assert.equal(f.data.toString(), 'vom ersten Profil')
  await fetchPost(right, b)
  await right.locator('#notice').filter({ hasText: '1 Duplikate' }).waitFor()
  assert.equal((await check(right)).mail.length, 1)
  await starts(right, 'open:')
  await starts(right, 'reply:')
  await fill(right, 'body', 'Antwort aus B')
  await send(right, b)
  await right.locator('dialog').waitFor({ state: 'hidden' })
  await fetchPost(left, a)
  await starts(left, 'open:')
  await starts(left, 'allow:')
  await left.locator('h1').filter({ hasText: 'Posteingang' }).waitFor()
  assert.equal(await left.locator('article .message').count(), 2)
  const data = await check(left)
  assert.equal(data.mail[1].body, 'Antwort aus B')
  assert.equal(data.mail[1].refs[0], data.mail[0].mid)
  mode = 'drop'
  await left.locator('.footactions [data-do^="reply:"]').click()
  await fill(left, 'body', 'Offene Antwort')
  await send(left, a)
  await left.getByText(/Versandstatus unklar/).waitFor()
  await click(left, 'cancel')
  assert.equal((await check(left)).drafts[0].status, 'pending')
  await left.context().close()
  await right.context().close()
  console.log(
    'two profiles, identity check, 401, foreign endpoint, files, A to B to A, duplicate, 503 pending OK',
  )
}
try {
  for (const type of ['chromium', 'webkit']) {
    const browser = await launch(type)
    try {
      for (const url of [file, host.url]) {
        console.log(type, url === file ? 'file' : 'HTTP')
        await run(browser, url)
      }
    } finally {
      await browser.close()
    }
  }
  assert.deepEqual(failures, [])
  assert.equal(authFailures, 4)
  assert.equal(submissions.length, 8)
  console.log('Local JMAP stub only.', seen.length, 'method calls')
} finally {
  host.close()
  stub.close()
}
