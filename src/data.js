'use strict'
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)]
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('')
const copy = (v) => structuredClone(v),
  MiB = 1048576,
  MAX = 32 * MiB,
  FILE = 12 * MiB
const guard = (ok, msg = 'Ungültige oder beschädigte Briefblick-Daten.') => {
  if (!ok) throw new Error(msg)
}
const cats = ['Persönlich', 'Hinweis', 'Newsletter']
const email = (s) =>
  typeof s === 'string' &&
  s.length <= 254 &&
  /^[a-z0-9_%+~-]+(?:\.[a-z0-9_%+~-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(s)
const midOK = (s) => typeof s === 'string' && /^<[!-;=?-~]{1,250}>$/.test(s)
const clean = (s) =>
  String(s ?? '')
    .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .trim()
const plain = (s) => String(s ?? '').replace(/[\u202a-\u202e\u2066-\u2069\0]/g, '')
const empty = () => ({ accounts: [], mail: [], drafts: [], people: [] })
const defaults = () => ({ read: false, pin: false, arch: false, later: 0, remind: 0, sent: false })
const blankDraft = (a) => ({
  id: uid(),
  a,
  to: '',
  cc: '',
  sub: '',
  body: '',
  files: [],
  refs: [],
  reply: '',
  date: Date.now(),
  stamp: uid(),
  status: '',
})
const format = 'briefblick/1',
  own = 'eigen',
  demo = 'beispiele'
let scope = own,
  db,
  mode = 'Arbeitsspeicher',
  D = empty(),
  revision = 0,
  undoState = null,
  ready = false,
  queue = Promise.resolve(),
  mem = {}
const now = () => Date.now(),
  acct = (id, d = D) => d.accounts.find((a) => a.id === id)
const person = (m, d = D) => d.people.find((p) => p.a === m.a && p.addr === m.from)
function validate(d) {
  const obj = (o, keys) =>
    guard(
      o &&
        Object.getPrototypeOf(o) === Object.prototype &&
        Object.keys(o).sort().join(' ') == keys.split(' ').sort().join(' '),
    )
  const str = (s, n = 1000) => guard(typeof s === 'string' && s.length <= n)
  const arr = (x, n = 5000) => guard(Array.isArray(x) && x.length <= n)
  const date = (n) => guard(Number.isSafeInteger(n) && n >= 0 && n < 253402300800000)
  const seen = new Set(),
    unique = (k) => {
      guard(!seen.has(k))
      seen.add(k)
    }
  const id = (k) => {
    guard(typeof k === 'string' && /^[0-9a-f]{24}$/.test(k))
    unique(k)
  }
  const line = (s, n = 1000) => {
    str(s, n)
    guard(!/[\r\n\0\u202a-\u202e\u2066-\u2069]/.test(s))
  }
  obj(d, 'accounts mail drafts people')
  arr(d.accounts, 100)
  arr(d.mail)
  arr(d.drafts, 500)
  arr(d.people)
  for (const a of d.accounts) {
    obj(a, 'id name addr')
    id(a.id)
    line(a.name, 60)
    guard(email(a.addr) && a.name.trim())
    unique(a.addr.toLowerCase())
  }
  for (const p of d.people) {
    obj(p, 'a addr vip')
    guard(acct(p.a, d) && email(p.addr) && typeof p.vip === 'boolean')
    unique(p.a + ' ' + p.addr)
  }
  for (const x of [...d.mail, ...d.drafts]) {
    id(x.id)
    guard(acct(x.a, d))
    date(x.date)
    line(x.to, 4000)
    line(x.cc, 4000)
    line(x.sub, 2000)
    str(x.body, FILE)
    arr(x.refs, 100)
    x.refs.forEach((r) => guard(midOK(r)))
    arr(x.files, 100)
    for (const f of x.files) {
      obj(f, 'name data')
      line(f.name, 255)
      str(f.data, 16 * MiB)
      guard(
        f.data.length % 4 === 0 &&
          !/[^a-zA-Z0-9+/=]/.test(f.data) &&
          !f.data.slice(0, -2).includes('=') &&
          !/=[^=]$/.test(f.data),
      )
    }
  }
  for (const m of d.mail) {
    obj(m, 'id a mid refs from name reply to cc sub date body files cat read pin arch later remind sent')
    guard(midOK(m.mid) && cats.includes(m.cat))
    unique(m.a + ' ' + m.mid)
    line(m.from, 254)
    line(m.name, 255)
    line(m.reply, 254)
    guard(!m.reply || email(m.reply))
    date(m.later)
    date(m.remind)
    for (const k of ['read', 'pin', 'arch', 'sent']) guard(typeof m[k] === 'boolean')
    guard(!m.sent || m.from === acct(m.a, d).addr)
  }
  for (const x of d.drafts) {
    obj(x, 'id a to cc sub body files refs reply date stamp status')
    id(x.stamp)
    guard((!x.reply || midOK(x.reply)) && ['', 'pending', 'unknown'].includes(x.status))
  }
  guard(
    new Blob([JSON.stringify(d)]).size <= MAX,
    'Lokale Grenze von 32 MiB erreicht. Sichere deinen Bestand und nutze ein weiteres Browserprofil.',
  )
  return d
}
const prefix = 'briefblick.v1.'
function openDB() {
  return new Promise((ok, no) => {
    const req = indexedDB.open(prefix + 'store', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('state')
    req.onsuccess = () => {
      db = req.result
      db.onversionchange = () => db.close()
      ok()
    }
    req.onerror = () => no(req.error)
  })
}
function readKey(k) {
  if (!db) return mode === 'Web Storage' ? JSON.parse(localStorage.getItem(prefix + k)) : copy(mem[k])
  return new Promise((ok, no) => {
    const r = db.transaction('state').objectStore('state').get(k)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
}
const conflict = 'In einem anderen Tab geändert. Aktuellen Stand prüfen und erneut versuchen.'
// A revision and its predecessor are replaced in the same IndexedDB transaction.
async function atomic(k, data, expected) {
  let value = { rev: expected + 1, data, time: now() }
  if (db)
    return new Promise((ok, no) => {
      let problem
      const tx = db.transaction('state', 'readwrite'),
        s = tx.objectStore('state'),
        r = s.get(k)
      r.onsuccess = () => {
        if ((r.result?.rev || 0) !== expected) {
          problem = new Error(conflict)
          tx.abort()
          return
        }
        if (r.result) s.put(r.result, k + '.' + (expected % 3))
        s.put(value, k)
        s.put(value.rev, k + '#')
      }
      tx.oncomplete = () => ok(value.rev)
      tx.onabort = () => no(problem || tx.error)
    })
  const run = async () => {
    const current = await readKey(k)
    guard((current?.rev || 0) === expected, conflict)
    if (mode === 'Web Storage') {
      if (current) localStorage.setItem(prefix + k + '.save', JSON.stringify(current))
      localStorage.setItem(prefix + k, JSON.stringify(value))
    } else {
      mem[k + '.save'] = current
      mem[k] = copy(value)
    }
    return value.rev
  }
  return navigator.locks?.request ? navigator.locks.request(prefix + k, run) : run()
}
async function loadScope() {
  const s = await readKey(scope)
  D = s ? validate(s.data) : empty()
  revision = s?.rev || 0
  undoState = null
}
function serial(f) {
  const task = queue.then(f)
  queue = task.catch(() => {})
  return task
}
function save(change, { note = '', undo = true, paint = true, expected } = {}) {
  const area = scope
  return serial(async () => {
    guard(scope === area && ready, 'Der Bereich ist nicht verfügbar.')
    guard(expected === undefined || expected === revision, conflict)
    const before = D,
      next = copy(D)
    change(next)
    validate(next)
    const rev = await atomic(area, next, revision)
    undoState = undo ? { data: before, rev } : null
    revision = rev
    D = next
    if (paint) render()
    if (note) toast(note, undo)
  })
}
async function refresh() {
  if (!ready || document.hidden) return
  return serial(async () => {
    const r = db ? await readKey(scope + '#') : (await readKey(scope))?.rev
    if (r > revision) {
      await loadScope()
      render()
      if (editor && D.drafts.find((x) => x.id === editor.id)?.stamp !== editor.stamp) draftConflict()
      else toast('Änderungen aus einem anderen Tab übernommen.')
    }
    checkTimers()
  })
}
async function boot() {
  try {
    await openDB()
    await readKey(own)
    mode = 'IndexedDB'
  } catch {
    db = null
    try {
      localStorage.setItem(prefix + 'probe', '1')
      localStorage.removeItem(prefix + 'probe')
      mode = 'Web Storage'
    } catch {}
  }
  try {
    await loadScope()
    ready = true
    render()
    checkTimers()
    setInterval(() => refresh().catch(fail), 1800)
    window.addEventListener('focus', () => refresh().catch(fail))
    document.addEventListener('visibilitychange', () => refresh().catch(fail))
  } catch {
    $('#list').textContent =
      'Speicher nicht lesbar. Keine Änderungen durchgeführt. Prüfe Browser und Profil oder öffne eine exportierte Sicherung in einem neuen Profil.'
  }
}
