const bytes64 = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0))
function as64(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(text)
}
const encode = (s) => new TextEncoder().encode(s)
async function fingerprint(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return '<' + as64(new Uint8Array(hash)) + '@briefblick.invalid>'
}
function mbox(bytes) {
  const raw = atob(as64(bytes))
  if (!raw.startsWith('From ')) return [bytes]
  const sep =
    /^From [^\r\n]+?\s(?:[A-Za-z]{3}\s+)?[A-Za-z]{3}\s+\d{1,2}\s+\d{1,2}:\d\d(?::\d\d)?[^\r\n]*\d{4}[^\r\n]*\r?\n(?=[!-9;-~]+:)/gm
  const matches = [...raw.matchAll(sep)]
  guard(matches[0]?.index === 0, 'mbox-Trennzeile unbekannt. Bitte mboxrd oder einzelne EML verwenden.')
  guard(matches.length <= 500, 'Maximal 500 Nachrichten pro Import.')
  return matches.map((s, i) =>
    Uint8Array.from(
      raw.slice(s.index + s[0].length, matches[i + 1]?.index).replace(/^>(>*From )/gm, '$1'),
      (c) => c.charCodeAt(0),
    ),
  )
}
const joinAddr = (arr) =>
  clean(
    (arr || [])
      .flatMap((x) => x.group || x)
      .map((x) => x.address)
      .filter(Boolean)
      .join(', '),
  ).slice(0, 4000)
async function parseMessage(bytes, a, seen) {
  guard(bytes.length > 0 && bytes.length <= FILE, 'Nachricht leer oder über 12 MiB.')
  let e
  try {
    e = await new mimeTools.PostalMime({
      attachmentEncoding: 'base64',
      forceRfc822Attachments: true,
      maxNestingDepth: 24,
      maxHeadersSize: 128 * 1024,
      maxPartCount: 300,
    }).parse(bytes)
  } catch {
    throw Error('MIME-Struktur unlesbar oder zu komplex.')
  }
  const header = (k) => e.headers.find((x) => x.key === k)?.value || ''
  guard(
    e.from?.address && e.headers.filter((x) => x.key === 'from').length === 1,
    'Gültiger einzelner From-Kopf fehlt.',
  )
  const from = clean(e.from.address).toLowerCase(),
    reply = clean(e.replyTo?.[0]?.address).toLowerCase()
  guard(email(from), 'Absenderadresse nicht unterstützt. Nutze eine einfache Internetadresse.')
  const mid = midOK(e.messageId) ? e.messageId : await fingerprint(bytes)
  const refs = [
    ...new Set(((e.references || '') + ' ' + (e.inReplyTo || '')).match(/<[^<>\s]{1,250}>/g) || []),
  ]
    .filter(midOK)
    .filter((x) => x !== mid)
    .slice(-100)
  const cat =
    header('list-unsubscribe') || header('list-id') || /bulk|list/i.test(header('precedence'))
      ? 'Newsletter'
      : (header('auto-submitted') && header('auto-submitted') !== 'no') ||
          /^(no[.-]?reply|benachrichtigung|notification|alert|system|hinweis)/i.test(from)
        ? 'Hinweis'
        : 'Persönlich'
  const t = Date.parse(e.date)
  return {
    ...defaults(),
    id: uid(),
    a,
    mid,
    refs,
    from,
    name: clean(e.from.name).slice(0, 255),
    reply: email(reply) ? reply : '',
    to: joinAddr(e.to),
    cc: joinAddr(e.cc),
    date: t >= 0 && t < 253402300800000 ? t : now(),
    cat,
    read: seen ?? /R/i.test(header('status')),
    sub: clean(e.subject).slice(0, 2000),
    body: plain(e.text || mimeTools.htmlToText(e.html || '')).trim(),
    files: e.attachments.map((f) => ({
      name: clean(f.filename || 'Anhang').slice(0, 255),
      data: f.content,
    })),
  }
}
async function ingest(messages, a, account = null) {
  const keys = new Set(D.mail.filter((m) => m.a === a).map((m) => m.mid)),
    fresh = []
  let duplicate = 0
  for (const m of messages) {
    if (keys.has(m.mid)) duplicate++
    else {
      keys.add(m.mid)
      fresh.push(m)
    }
  }
  const waiting = fresh.filter((m) => !person(m)).length
  if (fresh.length || account)
    await save(
      (d) => {
        if (account) d.accounts.push(account)
        d.mail.push(...fresh)
      },
      { paint: false },
    )
  closeModal()
  accountId = a
  folder = waiting ? 'gate' : 'inbox'
  resetView()
  render()
  toast(
    fresh.length + ' neu · ' + waiting + ' zur Freigabe · ' + duplicate + ' Duplikate',
    !!(fresh.length || account),
  )
}
function conversations() {
  // Connect referenced IDs even if the common parent was never imported.
  const roots = new Map(),
    groups = new Map()
  function root(k) {
    let r = k
    while (roots.has(r)) r = roots.get(r)
    while (roots.has(k)) {
      const n = roots.get(k)
      roots.set(k, r)
      k = n
    }
    return r
  }
  const addresses = new Map(D.people.map((p) => [p.a + ':' + p.addr, p]))
  const items = D.mail.map((m) => {
    const p = addresses.get(m.a + ':' + m.from)
    const gate = !m.sent && !p
    const area = gate ? 'gate' : m.later > now() ? 'later' : m.arch ? 'archive' : m.sent ? 'sent' : 'inbox'
    const prefix = m.a + ':' + (area === 'sent' ? 'inbox' : area) + ':' + (gate ? m.from + ':' : '')
    const k = prefix + m.mid
    for (const id of m.refs) {
      const x = root(k),
        y = root(prefix + id)
      if (x !== y) roots.set(y, x)
    }
    return { m, k, area, vip: !!p?.vip }
  })
  const connected = new Map()
  for (const { m, k, area, vip } of items) {
    const thread = root(k),
      key = area + ':' + thread
    if (!connected.has(thread)) connected.set(thread, [])
    connected.get(thread).push(m)
    if (!groups.has(key)) groups.set(key, { area, msg: [], context: connected.get(thread), vip: false })
    const g = groups.get(key)
    g.msg.push(m)
    if (vip) g.vip = true
  }
  return [...groups.values()]
    .map((g) => {
      g.context.sort((a, b) => a.date - b.date)
      g.msg.sort((a, b) => a.date - b.date)
      const x = g.msg.at(-1),
        due = g.msg.some((m) => (m.remind && m.remind <= now()) || (m.later && m.later <= now()))
      return {
        ...g,
        x,
        id: x.id,
        due,
        unread: g.msg.filter((m) => !m.read).length,
        pin: g.msg.some((m) => m.pin),
        remind: g.msg.some((m) => m.remind),
      }
    })
    .sort((a, b) => b.pin - a.pin || b.due - a.due || b.vip - a.vip || b.x.date - a.x.date)
}
const oneLine = (s) => s.replace(/\s+/g, ' ').trim()
function excerpt(m) {
  const lines = m.body
    .slice(0, 16000)
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !/^(>|--|liebe grüße|viele grüße|herzliche grüße|beste grüße|mit freundlichen|hallo.{0,28}[,!]?$|guten morgen.{0,20}$)/i.test(
          l,
        ),
    )
  const chunks = lines.flatMap((l) => l.split(/(?<!\d\.)(?<=[?!.])\s+(?=[A-ZÄÖÜ])/))
  const rank = (l) =>
    Number(
      /\?|bitte|brauche|kannst|bestätig|entscheid|freigabe|schick|frist|zugesagt|bis |vereinbart/i.test(l),
    ) *
      4 +
    Number(/\d/.test(l)) * 2 +
    Number(l.length > 24)
  const s = chunks.sort((a, b) => rank(b) - rank(a))[0] || oneLine(m.body) || 'Kein Text vorhanden.'
  return s.length > 190 ? s.slice(0, 189) + '…' : s
}
function highlights(messages) {
  if (messages.length <= 5) return messages
  const middle = messages.slice(1, -2)
  const decisions = middle
    .filter((m) =>
      /vereinbart|zugesagt|entschieden|bestätigt|freigegeben|verschoben|abgesagt/i.test(excerpt(m)),
    )
    .slice(-2)
  for (const m of middle.reverse()) if (decisions.length < 2 && !decisions.includes(m)) decisions.push(m)
  return [messages[0], ...decisions.sort((a, b) => a.date - b.date), ...messages.slice(-2)]
}
function proposal(m) {
  const q = excerpt(m)
  return (
    'Hallo,\n\nvielen Dank für die Nachricht. ' +
    (q === 'Kein Text vorhanden.'
      ? 'Kannst du mir dazu noch etwas Kontext geben?'
      : q.includes('?')
        ? 'Zu deiner Frage „' + q + '“ prüfe ich die Details und melde mich.'
        : 'Ich habe mir „' + q + '“ notiert. Gibt es dazu noch etwas, das ich berücksichtigen soll?') +
    '\n\nViele Grüße'
  )
}
const fold64 = (s) => s.match(/.{1,76}/g)?.join('\r\n') || ''
function words(s) {
  const parts = []
  let buf = ''
  for (const c of s) {
    if (encode(buf + c).length > 39) {
      parts.push(buf)
      buf = ''
    }
    buf += c
  }
  if (buf) parts.push(buf)
  return parts.map((t) => '=?UTF-8?B?' + as64(encode(t)) + '?=').join('\r\n ')
}
function recipients(s) {
  const a = s
    .split(/[,;]/)
    .map((x) => x.trim())
    .filter(Boolean)
  guard(a.every(email), 'Empfänger als einfache E-Mail-Adressen eingeben, mit Komma trennen.')
  return a
}
function checkDraft(x) {
  guard(acct(x.a) && recipients(x.to).length > 0, 'Empfänger fehlt.')
  recipients(x.cc)
  guard(x.sub.trim() || x.body.trim() || x.files.length, 'Nachricht ist leer.')
}
function eml(x) {
  checkDraft(x)
  const a = acct(x.a),
    boundary = 'bb-' + uid()
  const h = ['From: ' + a.addr, 'To: ' + recipients(x.to).join(',\r\n ')]
  if (x.cc) h.push('Cc: ' + recipients(x.cc).join(',\r\n '))
  h.push(
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <' + x.id + '@briefblick.invalid>',
    'Subject: ' + words(x.sub),
    'MIME-Version: 1.0',
  )
  if (x.reply) h.push('In-Reply-To: ' + x.reply, 'References: ' + x.refs.join('\r\n '))
  const start = '--' + boundary
  if (x.files.length) h.push('Content-Type: multipart/mixed; boundary="' + boundary + '"', '', start)
  h.push(
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    fold64(as64(encode(x.body.replace(/\r?\n/g, '\r\n')))),
  )
  for (const f of x.files) {
    const name = encodeURIComponent(f.name).replace(/['()*!]/g, (c) => '%' + c.charCodeAt(0).toString(16))
    const parts = name.match(/(?:%[0-9A-F]{2}|[^%]){1,20}/g) || ['Anhang']
    h.push(
      start,
      'Content-Type: application/octet-stream',
      'Content-Transfer-Encoding: base64',
      'Content-Disposition: attachment;',
      parts.map((p, i) => ' filename*' + i + '*=' + (i ? '' : "UTF-8''") + p).join(';\r\n '),
      '',
      fold64(f.data),
    )
  }
  if (x.files.length) h.push(start + '--')
  return h.join('\r\n') + '\r\n'
}
function samples() {
  const d = empty()
  const a = uid(),
    b = uid()
  d.accounts = [
    { id: a, name: 'Atelier', addr: 'post@atelier.example' },
    { id: b, name: 'Privat', addr: 'ich@zuhause.example' },
  ]
  const add = (name, sub, body, min, extra = {}) => {
    const from =
      extra.from ||
      name.toLowerCase().replace(/ /g, '.').replace(/ö/g, 'oe').replace(/ü/g, 'ue') + '@post.example'
    const box = extra.a || a
    if (!extra.gate && !d.people.some((p) => p.addr === from))
      d.people.push({ a: box, addr: from, vip: !!extra.vip })
    const { vip, gate, ...props } = extra
    const m = {
      ...defaults(),
      id: uid(),
      mid: '<' + uid() + '@post.example>',
      refs: [],
      a: box,
      from,
      name,
      reply: '',
      to: acct(box, d).addr,
      cc: '',
      sub,
      body,
      date: now() - min * 60000,
      cat: cats[0],
      files: [],
      ...props,
    }
    d.mail.push(m)
    return m.mid
  }
  const topic = 'Sommerausstellung am Hafen'
  const first = add(
    'Nora Linden',
    topic,
    'Hallo zusammen,\n\ndie Räume am Kai sind für den 14. Juni reserviert. Wir können ab 10 Uhr mit dem Aufbau beginnen.\n\nViele Grüße\nNora',
    1560,
    { vip: true, read: true },
  )
  const second = add(
    'Milo Kern',
    'Re: ' + topic,
    'Die Druckerei liefert die Plakate am Donnerstag. Ich bringe auch die drei gerahmten Fotos mit.',
    141,
    { refs: [first], read: true },
  )
  add(
    'Nora Linden',
    'Re: ' + topic,
    'Guten Morgen,\n\nder Entwurf für die Einladung ist fertig. Ich habe das Motiv mit dem Segelboot gewählt und die Uhrzeit für die Eröffnung ergänzt.\n\nKannst du mir den Text bis Freitag um 12 Uhr freigeben? Dann schaffen wir es noch in die nächste Ausgabe des Hafenhefts.\n\nLiebe Grüße\nNora',
    12,
    {
      refs: [first, second],
      pin: true,
      files: [
        { name: 'Einladung.txt', data: as64(encode('Sommer am Kai · Eröffnung am 14. Juni um 18 Uhr')) },
      ],
    },
  )
  add(
    'Juri West',
    'Fotos vom Küstenweg',
    'Die Bilder vom Sonntag sind sortiert. Wollen wir am Samstag gemeinsam die schönsten aussuchen?',
    39,
    { a: b },
  )
  add(
    'Elin Maas',
    'Papiermuster für den Katalog',
    'Die Naturpapiere sind endlich angekommen. Das helle ist mein Favorit.',
    72,
    { read: true },
  )
  add(
    'Form & Farbe',
    'Eine Woche in fünf Farben',
    'Heute geht es um Ultramarin, gebrannten Ton und den ersten Lavendel.',
    133,
    { cat: cats[2], from: 'heft@farben.example' },
  )
  add(
    'Werkraum',
    'Dein Platz ist bestätigt',
    'Der Siebdruckkurs beginnt am Dienstag um 17 Uhr im Raum 3.',
    215,
    { a: b, cat: cats[1], read: true },
  )
  add(
    'Tom Jost',
    'Schlüsselübergabe',
    'Ich bin ab neun im Atelier und kann dir die Schlüssel geben.',
    357,
    { read: true },
  )
  add('Ada Vogt', 'Lesung im Innenhof', 'Wir suchen noch einen Ort für unsere nächste Lesung.', 1440, {
    gate: true,
  })
  add('Sina Paul', 'Im Herbst nach Süden', 'Sollen wir die Tour noch einmal durchgehen?', 1510, {
    a: b,
    later: now() + 86400000,
    read: true,
  })
  add('Ole Baum', 'Bücherliste', 'Danke, die Bücher sind da!', 3000, { arch: true, read: true })
  return d
}
