const glyphs = {
  inbox: 'M3 15V8l3-5h12l3 5v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3Zm0-3h5l2 3h4l2-3h5',
  star: 'm12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z',
  gate: 'M14 21H3v-2a6 6 0 0 1 11-3M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm6 4v5m0 4v.1',
  later: 'M21 12a9 9 0 1 1-9-9m4 0h5l-5 5h5m-9 0v5l3 2',
  draft: 'm13 7 6-5 3 3-11 11-4 1 1-5 5-5M9 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7',
  archive: 'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',
  sent: 'M2 10 22 2l-8 20-3-9-9-3Zm9 3L22 2',
  bell: 'M9 20q3 4 6 0M5 10a7 7 0 0 1 14 0q0 4 2 7H3q2-3 2-7Z',
  pin: 'm10 3 11 11m-2-2-5 4-1 5L3 11l5-1 4-5m-4 11-5 5',
  plus: 'M12 5v14M5 12h14',
  menu: 'M3 5h18M3 12h14M3 19h18',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  down: 'm6 9 6 6 6-6',
  back: 'm14 5-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  filter: 'M3 7h3m5 0h10m-3 10h3M3 17h10M6 4h5v6H6zm7 10h5v6h-5z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  unread: 'M3 5h12M3 5v14h18v-8M3 6l9 7 5-4m6-4a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  clip: 'm8 13 7-7a3 3 0 1 1 4 4L9 20a5 5 0 0 1-7-7L12 3m4 6-9 9',
  answer: 'M10 5 2 12l8 7v-4q8-1 12 4-1-11-12-10Z',
  forward: 'm14 5 8 7-8 7v-4q-8-1-12 4 1-11 12-10Z',
  spark: 'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6',
  import: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
  task: 'M4 3h16v18H4zM8 12l3 3 5-6',
  check: 'm4 12 5 5 11-11',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2',
  swap: 'M3 8h17l-4-4M21 16H4l4 4',
  data: 'M3 8h18v12H3zM5 5h14M8 2h8M9 12h6',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3',
  file: 'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h4',
  github:
    'M9 21c-6 2-6-3-8-3m16 4v-3.5c0-1-.3-1.6-.9-2.2 3-.4 6-1.5 6-7a5 5 0 0 0-1.6-3.7c.2-.8.4-2-.2-3.6-1.5 0-3 1-4 1.6a16 16 0 0 0-8.6 0C6.5 3 5 2 3.7 2c-.6 1.6-.4 2.8-.2 3.6A5 5 0 0 0 2 9.3c0 5.5 3 6.6 6 7-.6.6-1 1.3-1 2.2V22',
}
const icon = (k) =>
  '<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="' + glyphs[k] + '"/></svg>'
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  )
const btn = (action, label, k = '', cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${k ? icon(k) : ''}${label}</button>`
const ib = (action, k, label, cls = '') =>
  btn(action, '', k, 'square ' + cls, 'title="' + esc(label) + '" aria-label="' + esc(label) + '"')
const titles = {
  inbox: 'Posteingang',
  star: 'Priorität',
  gate: 'Freigaben',
  later: 'Später',
  bell: 'Erinnerungen',
  draft: 'Entwürfe',
  sent: 'Übermittelt',
  archive: 'Archiv',
}
const filters = {
  all: 'Alle',
  unread: 'Ungelesen',
  files: 'Anhänge',
  pin: 'Angeheftet',
  0: cats[0],
  1: 'Hinweise',
  2: cats[2],
}
let accountId = '',
  folder = 'inbox',
  filter = 'all',
  query = '',
  selected = '',
  expanded = new Set(),
  brief = false,
  editor = null,
  toastTimer,
  modelResult = '',
  dueSet = new Set(),
  groups = [],
  visible = []
const current = () => groups.find((g) => g.msg.some((m) => m.id === selected))
const time = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
const day = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })
const when = (t) => day(t) + ' · ' + time(t)
const short = (t) => (new Date(t).toDateString() === new Date().toDateString() ? time(t) : day(t))
const nameOf = (m) => m.name || m.from
const subject = (m) => m.sub || '(Ohne Betreff)'
const dot = (id) => '<span class="dot c' + (D.accounts.findIndex((a) => a.id === id) % 6) + '"></span>'
const size = (n) =>
  n < 1024 ? n + ' B' : n < 1048576 ? Math.ceil(n / 1024) + ' KB' : (n / MiB).toFixed(1) + ' MB'
const avatar = (m) => {
  const n = nameOf(m),
    s = n
      .split(/[ .@-]/)
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => [...x][0])
      .join('')
  return (
    '<span class="avatar t' +
    ([...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 7) +
    '">' +
    esc(s.toUpperCase()) +
    '</span>'
  )
}
function toast(msg, undo = false) {
  const n = $('#notice')
  n.innerHTML =
    esc(msg) + (undo && undoState ? btn('undo', 'Rückgängig') : '') + ib('dismiss', 'close', 'Ausblenden')
  n.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => n.classList.remove('show'), 7000)
}
function fail(e) {
  const msg =
    e?.name === 'QuotaExceededError'
      ? 'Speicher voll. Exportiere eine Sicherung.'
      : e?.message || 'Vorgang fehlgeschlagen.'
  if ($('#modal').open && $('#error')) $('#error').textContent = msg
  else toast(msg)
}
function resetView() {
  selected = ''
  query = ''
  filter = 'all'
  brief = false
  modelResult = ''
  expanded.clear()
  $('#app').classList.remove('reading')
  $('#list').scrollTop = 0
}
function inFolder(g, f) {
  return f === 'star'
    ? g.vip && g.area === 'inbox'
    : f === 'bell'
      ? g.remind && g.area !== 'gate'
      : g.area === f
}
function matches(g) {
  let items = g.context || g.msg
  if (filter !== 'all' && folder !== 'draft') {
    if (
      (filter === 'pin' && !g.pin) ||
      (filter === 'unread' && !g.unread) ||
      (filter === 'files' && !items.some((m) => m.files.length)) ||
      (cats[filter] && !items.some((m) => m.cat === cats[filter]))
    )
      return false
  }
  const q = query.toLowerCase().trim().split(/\s+/)
  return (
    !query.trim() ||
    items.some((m) => {
      const text = [m.name, m.from, m.to, m.cc, m.sub, m.body, ...m.files.map((f) => f.name)]
        .join(' ')
        .toLowerCase()
      return q.every((w) => text.includes(w))
    })
  )
}
function render() {
  if (accountId && !acct(accountId)) accountId = ''
  const old = document.activeElement,
    action = old?.dataset?.do,
    searching = old?.id === 'query',
    cursor = searching && old.selectionStart
  const r = $('#readScroll')?.scrollTop || 0
  groups = conversations().filter((g) => !accountId || g.x.a === accountId)
  const drafts = D.drafts.filter((d) => !accountId || d.a === accountId).sort((a, b) => b.date - a.date)
  const count = (f) =>
    f === 'draft'
      ? drafts.length
      : groups
          .filter((g) => inFolder(g, f))
          .reduce((n, g) => n + (f === 'inbox' || f === 'star' ? g.unread : 1), 0)
  const nav = Object.entries(titles)
    .map(([k, label]) => {
      const n = count(k)
      return btn(
        'folder:' + k,
        label + (n ? '<span class="count">' + n + '</span>' : ''),
        k,
        'navitem ' + (folder === k ? 'active' : ''),
        folder === k ? 'aria-current="page"' : '',
      )
    })
    .join('')
  $('#nav').innerHTML =
    `<div class="brand">${$('#logo').innerHTML}Briefblick</div>${btn('compose', 'Schreiben', 'draft', 'primary wide')}
 <nav>${nav}</nav><div class="line"></div><div class="section">Postfächer${ib('account', 'plus', 'Postfach hinzufügen')}</div>
 ${btn('box:', 'Alle Konten', 'inbox', 'navitem ' + (!accountId ? 'active' : ''))}
 ${D.accounts.map((a) => btn('box:' + a.id, dot(a.id) + '<span class="crop">' + esc(a.name) + '</span>', '', 'navitem ' + (accountId === a.id ? 'active' : ''), 'title="' + esc(a.addr) + '"')).join('')}
 <div class="grow"></div>
 ${scope === demo ? '<div class="demo">Beispieldaten ' + btn('reset', 'Zurücksetzen') + '</div>' : ''}
 ${btn('import', 'Post importieren', 'import', 'navitem')}${btn('settings', 'Konten & Daten', 'data', 'navitem')}
 ${btn('switch', scope === demo ? 'Zu eigener Post' : 'Beispiele öffnen', 'swap', 'navitem')}
 <footer>${ib('help', 'help', 'Hilfe und Browsercheck')}<span>${icon('lock')}${mode === 'Arbeitsspeicher' ? 'Nur temporär' : 'Lokal'}</span><a class="square" href="https://github.com/GodModeAI2025/briefblick" target="_blank" rel="noopener noreferrer" title="Privates Projekt auf GitHub" aria-label="GitHub">${icon('github')}</a></footer>`
  visible = (
    folder === 'draft'
      ? drafts.map((x) => ({ x, id: x.id, msg: [x] }))
      : groups.filter((g) => inFolder(g, folder))
  ).filter(matches)
  if (!current()) {
    $('#app').classList.remove('reading')
    selected = ''
  }
  const activeFilter = filter !== 'all' && folder !== 'draft'
  $('#head').innerHTML =
    `<div class="row heading">${ib('menu', 'menu', 'Navigation', 'compact')}<h1>${titles[folder]}</h1>${ib('compose', 'draft', 'Schreiben', 'compact accent')}</div>
 <div class="row subhead">${accountId ? dot(accountId) : ''}<span class="crop">${esc(acct(accountId)?.name || 'Alle Konten')}</span> · ${visible.length} ${folder === 'draft' ? 'Entwürfe' : visible.length === 1 ? 'Gespräch' : 'Gespräche'}${scope === demo ? '<b>Beispiel</b>' : ''}</div>
 <div class="row search"><label>${icon('search')}<input id="query" type="search" aria-label="In diesem Ordner suchen" placeholder="Im Ordner suchen" value="${esc(query)}"></label>${folder !== 'draft' ? ib('filter', 'filter', 'Filtern', activeFilter ? 'active' : 'soft') : ''}</div>
 ${folder !== 'draft' ? '<div class="row tabs">' + ['all', 'unread', ...(!['unread', 'all', 'files'].includes(filter) ? [filter] : ['files'])].map((k) => btn('filter:' + k, filters[k], '', filter === k ? 'chosen' : '', 'aria-pressed="' + (filter === k) + '"')).join('') + '</div>' : ''}`
  renderList()
  renderReader()
  if ($('#readScroll')) $('#readScroll').scrollTop = r
  if (searching) {
    $('#query').focus()
    $('#query').setSelectionRange(cursor, cursor)
  } else if (action && !old.isConnected)
    $$('[data-do]')
      .find((b) => b.dataset.do === action && b.offsetWidth)
      ?.focus({ preventScroll: true })
}
function renderList() {
  let previous = ''
  const node = $('#list')
  node.innerHTML =
    (mode === 'Arbeitsspeicher'
      ? '<p class="warning">Keine dauerhafte Speicherung. Sichere deine Daten vor dem Schließen.</p>'
      : '') +
    visible
      .map((g) => {
        const m = g.x,
          draft = folder === 'draft',
          isOpen = g.msg.some((x) => x.id === selected)
        const label = draft
          ? ''
          : g.pin
            ? 'Angeheftet'
            : g.due
              ? 'Fällig'
              : g.vip
                ? 'Priorität'
                : g.area === 'gate'
                  ? 'Absender prüfen'
                  : 'Weitere Post'
        const section =
          label !== previous && (previous || label !== 'Weitere Post')
            ? '<div class="section listlabel">' + (g.pin ? icon('pin') : '') + label + '</div>'
            : ''
        previous = label
        const who = draft ? m.to || 'Ohne Empfänger' : m.sent ? 'An ' + m.to : nameOf(m)
        const preview = oneLine(m.body).slice(0, 120) || 'Kein Nachrichtentext'
        return (
          section +
          btn(
            (draft ? 'edit:' : 'open:') + g.id,
            `
   ${draft ? '<span class="avatar">' + icon('draft') + '</span>' : avatar(m)}
   <span class="tiletext"><span class="row">${g.unread ? '<i aria-label="Ungelesen"></i>' : ''}<strong class="crop" dir="auto">${esc(who)}</strong>${g.vip ? icon('star') : ''}<time>${short(m.date)}</time></span>
   <span class="row"><span class="crop subject" dir="auto">${esc(subject(m))}</span>${g.context?.length > 1 ? '<small>' + g.context.length + '</small>' : ''}</span>
   <span class="crop preview" dir="auto">${esc(preview)}</span>
   <span class="row meta">${dot(m.a)}<span class="crop">${esc(acct(m.a).name)}</span>${draft ? (m.status ? ' · Status prüfen' : '') : m.cat !== 'Persönlich' ? ' · ' + m.cat : ''}
   ${g.area === 'later' ? ' · ' + when(m.later) : g.remind ? ' · ' + when(g.msg.find((x) => x.remind).remind) : ''}
   <span class="grow"></span>${(g.context || g.msg).some((x) => x.files.length) ? icon('clip') : ''}${g.pin ? icon('pin') : ''}${g.remind ? icon('bell') : ''}</span>
   </span>`,
            '',
            'tile ' + (isOpen ? 'selected ' : '') + (g.unread ? 'bold' : ''),
            isOpen ? 'aria-current="true"' : '',
          )
        )
      })
      .join('') +
    (visible.length
      ? ''
      : `<div class="void">${icon(folder)}<strong>${query || filter !== 'all' ? 'Keine Treffer' : !D.accounts.length ? 'Deine Post beginnt hier' : 'Dieser Ordner ist leer'}</strong>
 ${query || filter !== 'all' ? btn('resetfilter', 'Filter löschen', 'close', 'soft') : !D.accounts.length ? `<p>Öffne EML oder mbox auf diesem Gerät. Neue Kontakte prüfst du vor der Freigabe.</p>${btn('import', 'Post importieren', 'import', 'primary')}${btn('switch', 'Mit Beispielen erkunden', '', 'accent')}` : `${btn('import', 'Post importieren', 'import', 'soft')}`}</div>`)
}
function waves() {
  return (
    '<svg class="wave" viewBox="0 0 200 90" aria-hidden="true">' +
    Array.from(
      { length: 21 },
      (_, i) =>
        '<path d="M0 ' +
        (63 + i * 2) +
        ' C68 ' +
        (94 - i * 3) +
        ' 118 ' +
        (-42 + i * 6) +
        ' 205 ' +
        (39 + i * 2) +
        '" />',
    ).join('') +
    '</svg>'
  )
}
function illustration() {
  return `<svg viewBox="0 0 320 223" width="290" class="art" aria-hidden="true"><defs><linearGradient id="l1" x2="1" y2="1"><stop stop-color="#b4aaff"/><stop offset="1" stop-color="#5a40db"/></linearGradient><linearGradient id="l2" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eeeaff"/></linearGradient></defs>
 <ellipse cx="153" cy="127" rx="148" ry="70" fill="none" stroke="#9382de" stroke-dasharray="3 7" transform="rotate(-16 150 110)"/>
 <g transform="rotate(-10 160 110)"><path d="M61 94Q153-3 170 15L259 94v94H61Z" fill="#5842ce"/>
 <rect x="81" y="46" width="158" height="127" rx="11" fill="url(#l2)"/><circle cx="109" cy="78" r="13" fill="#ffb988"/><path d="M137 73h73m-73 11h49m-89 23h120m-120 12h99" stroke="#bcb1f0" stroke-width="5" stroke-linecap="round"/>
 <path d="M61 92l118 59 80-59v91q0 13-14 13H74q-13 0-13-13Z" fill="url(#l1)"/><path d="M61 190l90-55q8-5 18 0l90 55q-2 6-16 6H74q-9 0-13-6" fill="#927ffd"/></g>
 <path d="M265 19q2 21 21 22-18 2-21 22-2-20-20-22 18-2 20-22Z" fill="#ffa76f"/><circle cx="43" cy="106" r="9" fill="#927ffd"/></svg>`
}
function renderReader() {
  const g = current(),
    reader = $('#reader')
  if (!g) {
    reader.innerHTML = `<div class="empty">${illustration()}<h2>${D.accounts.length ? 'Ein Moment für deine Post' : 'Alle Postfächer im Blick'}</h2><p>${D.accounts.length ? 'Wähle ein Gespräch aus der Liste.' : 'Lege ein Postfach an und schreibe direkt los. Deine Daten bleiben in diesem Browser.'}</p>${!D.accounts.length ? btn('account', 'Postfach anlegen', 'plus', 'soft') : ''}</div>`
    return
  }
  const m = g.x,
    gate = g.area === 'gate',
    later = g.area === 'later',
    arch = g.area === 'archive',
    sent = g.area === 'sent'
  const bar =
    ib('back', 'back', 'Zur Liste', 'mobile') +
    (gate
      ? btn('allow:' + m.id, 'Freigeben', 'check', 'primary')
      : ib('pin', 'pin', g.pin ? 'Lösen' : 'Anheften', g.pin ? 'active' : '') +
        ib('later', 'later', later ? 'Jetzt zurückholen' : 'Zurückstellen', later ? 'active' : '') +
        ib('bell', 'bell', 'Erinnerung', g.remind ? 'active' : '') +
        ib('read', g.unread ? 'mail' : 'unread', g.unread ? 'Gelesen' : 'Ungelesen') +
        ib('archive', arch ? 'inbox' : 'archive', arch ? 'In den Eingang' : 'Archivieren') +
        ib('task', 'task', 'Aufgabe exportieren'))
  const sub = subject(m).replace(/^(?:(?:re|aw):\s*)+/i, '')
  reader.innerHTML = `<div class="row bar">${bar}<span class="grow"></span>${ib('settings', 'data', 'Konten & Daten', 'desktop')}${ib('help', 'help', 'Hilfe', 'desktop')}</div>
 <div id="readScroll"><article><div class="row trail">${dot(m.a)}${esc(acct(m.a).name)} <span>/</span> ${titles[g.area]}</div><h2 tabindex="-1">${esc(sub)}</h2>
 ${gate ? '<div class="warning">Unbekannte Adresse. Prüfe den Absender vor der Freigabe. Die Adresse allein belegt keine Identität.</div>' : ''}
 <div class="row tags">${g.vip ? '<b>' + icon('star') + ' Priorität</b>' : ''}${btn('category', m.cat, 'down', 'tag')}${g.pin ? '<span>' + icon('pin') + ' Angeheftet</span>' : ''}<span>${g.context.length} ${g.context.length === 1 ? 'Nachricht' : 'Nachrichten'}</span></div>
 ${g.msg
   .filter(
     (x, j) =>
       (x.later || x.remind) && g.msg.findIndex((y) => y.later === x.later && y.remind === x.remind) === j,
   )
   .map((x) =>
     [x.later, x.remind]
       .map((t, i) =>
         t
           ? btn(
               t <= now() ? 'done:' + x.id + ':' + (i ? 'remind' : 'later') : i ? 'bell' : 'later',
               (i ? 'Erinnerung ' : 'Wiedervorlage ') + when(t) + (t <= now() ? ' · Erledigen' : ''),
               i ? 'bell' : 'later',
               'soft',
             )
           : '',
       )
       .join(''),
   )
   .join('')}
 ${
   gate
     ? ''
     : `<section class="summary">${waves()}${btn('brief', 'Kurzblick <span>' + (brief ? 'Ausblenden' : 'Zusammenfassen') + '</span>' + icon('down'), 'spark', 'toggle', 'aria-expanded="' + brief + '"')}
 ${
   brief
     ? `<div class="sources">${highlights(g.context)
         .map((x, i) =>
           btn(
             'source:' + x.id,
             '<strong>' +
               esc(nameOf(x)) +
               '</strong> ' +
               esc(excerpt(x)) +
               ' <b>[' +
               (g.context.indexOf(x) + 1) +
               ']</b>',
           ),
         )
         .join('')}
 <small>Lokale Textauszüge · Auswahl ${Math.min(g.context.length, 5)} von ${g.context.length} · antippen für Quelle</small>${globalThis.LanguageModel?.availability ? btn('model', 'Lokales Browsermodell', 'spark', 'soft') : ''}${modelResult ? '<p>' + esc(modelResult) + '</p>' : ''}</div>`
     : ''
 }</section>`
 }
 ${g.context.map((x, i) => messageBlock(x, i, g)).join('')}
 ${gate ? btn('allow:' + m.id, 'Adresse freigeben', 'check', 'primary') : `<div class="row wrap footactions">${btn('reply:' + m.id, 'Antworten', 'answer', 'primary')}${btn('forward:' + m.id, 'Weiterleiten', 'forward', 'soft')}${sent ? '' : btn('idea:' + m.id, 'Antwortvorschlag', 'spark', 'accent')}</div>`}</article></div>`
}
function messageBlock(m, i, g) {
  const open = expanded.has(m.id),
    p = m.sent ? null : person(m)
  return `<section class="message" id="m${m.id}"><div class="row">${btn('expand:' + m.id, avatar(m) + '<span class="flexleft"><strong class="crop">' + esc(m.sent ? 'Ich · ' + m.from : nameOf(m)) + '</strong><span class="crop">' + esc(open ? m.from : oneLine(m.body).slice(0, 120)) + '</span></span><time>' + when(m.date) + '</time>', '', 'row sender', 'aria-expanded="' + open + '"')}${p ? ib('vip:' + m.id, 'star', p.vip ? 'Priorität aufheben' : 'Absender priorisieren', p.vip ? 'gold' : '') : ''}</div>
 ${
   open
     ? `<div class="details">An ${esc(m.to || '–')}${m.cc ? ' · Kopie an ' + esc(m.cc) : ''} · ${new Date(m.date).toLocaleDateString('de-DE')} · [${i + 1}]${m.reply && m.reply !== m.from ? '<div class="warning">Antwort geht an ' + esc(m.reply) + '</div>' : ''}</div>
 <div class="body" dir="auto">${esc(m.body) || 'Kein Nachrichtentext.'}</div>
 ${attachments(m)}
 ${g.area === 'gate' || m === g.x ? '' : '<div class="row">' + btn('reply:' + m.id, 'Antworten', 'answer', 'accent') + btn('forward:' + m.id, 'Weiterleiten', 'forward', 'accent') + '</div>'}`
     : ''
 }</section>`
}
function attachments(m, edit = false) {
  return m.files.length
    ? '<div class="attachments">' +
        m.files
          .map((f, i) =>
            btn(
              edit ? 'remove:' + i : 'file:' + m.id + ':' + i,
              '<span class="crop">' +
                esc(f.name) +
                '</span><small>' +
                size(bytes64(f.data).length) +
                '</small>' +
                icon(edit ? 'close' : 'import'),
              'file',
              'file',
              'title="' + (edit ? 'Entfernen' : 'Als inerte BIN-Datei herunterladen') + '"',
            ),
          )
          .join('') +
        '</div>'
    : ''
}
const modal = $('#modal')
let modalAction = null,
  modalRev,
  modalKind = '',
  busy = false
function dialog(title, content, submit = '', fn = null, kind = '') {
  modalRev = revision
  modalAction = fn
  modalKind = kind
  modal.className = kind
  $('#notice').classList.remove('show')
  modal.innerHTML = `<form autocomplete="off"><div class="row dialogtop"><h2 id="modalTitle">${title}</h2>${ib('cancel', 'close', 'Schließen')}</div>${content}<div id="error" role="alert"></div>${submit ? '<div class="row end"><button class="primary" type="submit">' + submit + '</button></div>' : ''}</form>`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  modal.querySelector('[autofocus]')?.focus()
}
function closeModal() {
  if (busy) return
  modal.close()
  modal.innerHTML = ''
  modalKind = ''
  modalAction = null
  editor = null
}
function options(id) {
  return D.accounts
    .map(
      (a) =>
        '<option value="' +
        a.id +
        '" ' +
        (a.id === id ? 'selected' : '') +
        '>' +
        esc(a.name + ' · ' + a.addr) +
        '</option>',
    )
    .join('')
}
const accountFields = () =>
  '<label>Postfachname<input id="accountName" maxlength="60" placeholder="z. B. Atelier" required autofocus></label><label>Eigene E-Mail-Adresse<input id="address" type="email" placeholder="ich@post.example" required maxlength="254"></label>'
function newAccount() {
  const addr = $('#address').value.trim().toLowerCase(),
    name = $('#accountName').value.trim()
  guard(name && email(addr), 'Name und einfache E-Mail-Adresse angeben.')
  guard(!D.accounts.some((a) => a.addr.toLowerCase() === addr), 'Diese Adresse ist bereits eingerichtet.')
  return { id: uid(), name, addr }
}
function checkTimers() {
  const due = D.mail
    .filter(
      (m) => ((m.later && m.later <= now()) || (m.remind && m.remind <= now())) && (m.sent || person(m)),
    )
    .map((m) => m.id + ':' + m.later + ':' + m.remind)
  if (due.some((id) => !dueSet.has(id))) {
    render()
    toast('Termine fällig. Prüfe Posteingang und Erinnerungen.')
  }
  dueSet = new Set(due)
}
