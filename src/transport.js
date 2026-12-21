// RFC 8620 and 8621. All session URLs must resolve to the user-confirmed origin.
const core = 'urn:ietf:params:jmap:core',
  mailCap = 'urn:ietf:params:jmap:mail',
  submission = 'urn:ietf:params:jmap:submission'
function credentials(a, sending = false) {
  return `<h3>${sending ? 'Versand' : 'Eingang'} · ${esc(a.addr)}</h3><p>Nur beim eigenen Anbieter. Direkte JMAP-Session-URL ohne Umleitung, gleiches HTTPS-Ziel für alle Aufrufe, Browserfreigabe (CORS). Primäres Mailkonto. ${sending ? 'Übergibt die Nachricht samt Anhängen an den Anbieter.' : 'Importiert die neuesten 25 Nachrichten, bis 12 MiB zusammen. Keine Synchronisation lokaler Änderungen.'}</p>
 <label>Session-URL<input id="session" type="url" autocomplete="off" placeholder="https://mail.example/.well-known/jmap" required></label>
 <label>Bearer-Token für diesen Vorgang<input id="token" autocomplete="off" type="text" spellcheck="false" autocapitalize="off" required></label>
 <p>Kein IMAP-Passwort. Token nicht in die URL schreiben. Briefblick speichert den Token nicht.</p><div id="progress" role="status"></div>`
}
async function connect(a, send = false) {
  const url = $('#session').value.trim(),
    input = $('#token'),
    token = input.value.trim()
  input.value = ''
  guard(
    /^https?:\/\/[^\s?#@]+$/i.test(url) && /^[A-Za-z0-9._~+\/-]+=*$/.test(token),
    'Direkte Session-URL und Bearer-Token erforderlich.',
  )
  let base
  try {
    base = new URL(url)
  } catch {
    throw Error('Ungültige Session-URL.')
  }
  const check = (address) => {
    const u = new URL(address, base)
    guard(
      (u.protocol === 'https:' ||
        (u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname))) &&
        !u.username &&
        !u.password &&
        !u.hash &&
        u.origin === base.origin,
      'Fremder oder unsicherer JMAP-Endpunkt abgelehnt.',
    )
    return u
  }
  check(url)
  guard(
    confirm(
      (send
        ? 'Nachricht und alle Anhänge an ' +
          editor.to +
          (editor.cc ? ' · Kopie an ' + editor.cc : '') +
          ' von ' +
          a.addr +
          ' wirklich senden?'
        : 'Post für ' + a.addr + ' abrufen?') +
        '\nToken nur an ' +
        base.origin +
        ' übermitteln. Prüfe den Anbieter.',
    ),
    'Vorgang abgebrochen.',
  )
  const request = async (address, type, body, limit = 2 * MiB, raw = false) => {
    const u = check(address)
    let res
    try {
      res = await fetch(u, {
        method: body ? 'POST' : 'GET',
        body,
        headers: { Authorization: 'Bearer ' + token, ...(type ? { 'Content-Type': type } : {}) },
        redirect: 'error',
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(25000),
      })
    } catch {
      throw Error('Keine Verbindung. Prüfe Netz, HTTPS, CORS, Weiterleitungen und Zeitlimit.')
    }
    guard(
      res.ok,
      'JMAP HTTP ' +
        res.status +
        ([401, 403].includes(res.status) ? ' · Token oder Berechtigung prüfen.' : ' · Anbieter prüfen.'),
    )
    const stream = res.body.getReader(),
      parts = []
    let total = 0
    while (true) {
      const { value, done } = await stream.read()
      if (done) break
      total += value.byteLength
      if (total > limit) {
        await stream.cancel()
        throw Error('Abruf überschreitet Größenlimit.')
      }
      parts.push(value)
    }
    const bytes = new Blob(parts)
    if (raw) return new Uint8Array(await bytes.arrayBuffer())
    try {
      return JSON.parse(await bytes.text())
    } catch {
      throw Error('Keine gültige JMAP-Antwort.')
    }
  }
  const session = await request(url)
  const accountId = session.primaryAccounts?.[mailCap]
  guard(
    accountId && session.accounts?.[accountId]?.accountCapabilities?.[mailCap] && session.apiUrl,
    'Kein primäres JMAP-Mailkonto gefunden.',
  )
  if (send)
    guard(
      session.accounts[accountId].accountCapabilities[submission],
      'Anbieter unterstützt hier keine JMAP-Übermittlung.',
    )
  const using = [core, mailCap, ...(send ? [submission] : [])]
  const call = async (method, args = {}) => {
    const result = await request(
      session.apiUrl,
      'application/json',
      JSON.stringify({ using, methodCalls: [[method, { accountId, ...args }, 'req']] }),
    )
    const tuple = result.methodResponses?.[0]
    guard(
      tuple?.[0] === method && tuple[1]?.accountId === accountId && tuple[2] === 'req',
      method + ' fehlgeschlagen. Prüfe Rechte und Konto.',
    )
    return tuple[1]
  }
  const address = (pattern, obj = {}) => {
    guard(typeof pattern === 'string', 'JMAP-Dateizugriff fehlt.')
    const s = pattern.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent({ accountId, ...obj }[k] || ''))
    guard(!/[{}]/.test(s), 'Nicht unterstützte URL-Vorlage.')
    return s
  }
  const folders = (await call('Mailbox/get', { properties: ['id', 'role'] })).list
  const role = (name) => {
    const id = folders.find((f) => f.role === name)?.id
    guard(id, 'Ordner ' + name + ' fehlt.')
    return id
  }
  return { request, call, role, address, session }
}
async function runTransport(fn) {
  busy = true
  modal.querySelectorAll('button,input,textarea,select').forEach((e) => (e.disabled = true))
  $('#progress').textContent = 'Verbinde …'
  $('#error').textContent = ''
  try {
    return await fn()
  } finally {
    busy = false
    modal.querySelectorAll('button,input,textarea,select').forEach((e) => (e.disabled = false))
    if ($('#progress')) $('#progress').textContent = ''
  }
}
function fetchDialog(id) {
  const a = acct(id)
  dialog('JMAP abrufen', credentials(a), 'Abrufen', async () => {
    const messages = await runTransport(async () => {
      const { request, call, role, address, session } = await connect(a)
      const { ids } = await call('Email/query', {
        filter: { inMailbox: role('inbox') },
        sort: [{ property: 'receivedAt', isAscending: false }],
        limit: 25,
      })
      guard(Array.isArray(ids) && ids.length <= 25, 'Ungültige Nachrichtenliste.')
      if (!ids.length) return []
      const { list, notFound } = await call('Email/get', {
        ids,
        properties: ['id', 'blobId', 'size', 'keywords'],
      })
      guard(
        !notFound?.length && list.length === ids.length && list.reduce((n, x) => n + x.size, 0) <= FILE,
        'Abruf unvollständig oder über 12 MiB. EML verwenden.',
      )
      const items = []
      let left = FILE
      for (const x of list) {
        $('#progress').textContent = 'Lade ' + (items.length + 1) + ' von ' + list.length
        const u = address(session.downloadUrl, {
          blobId: x.blobId,
          name: 'post.eml',
          type: 'message/rfc822',
        })
        const raw = await request(u, null, null, left, true)
        left -= raw.length
        items.push(await parseMessage(raw, a.id, !!x.keywords?.$seen))
      }
      return items
    })
    await ingest(messages, id)
  })
}
async function transmit() {
  const x = editor
  pullDraft()
  checkDraft(x)
  if (!editing) persistDraft()
  await queue
  guard(!broken, conflict)
  if (x.status)
    guard(
      confirm(
        'Früherer Sendeversuch unklar. Hast du beim Anbieter geprüft, dass kein Auftrag besteht? Erneutes Senden kann Duplikate erzeugen.',
      ),
      'Kein erneuter Auftrag.',
    )
  const a = acct(x.a),
    message = eml(x)
  let attempted = false,
    accepted = false,
    uploaded = false
  const update = async (status) => {
    const stamp = uid()
    await save(
      (d) => {
        const y = d.drafts.find((v) => v.id === x.id)
        guard(y?.stamp === x.stamp, conflict)
        Object.assign(y, { status, stamp })
      },
      { undo: false, paint: false },
    )
    Object.assign(x, { status, stamp })
  }
  try {
    await runTransport(async () => {
      const { call, request, role, address, session } = await connect(a, true)
      const identities = (await call('Identity/get')).list
      const identityId = identities.find((y) => y.email?.toLowerCase() === a.addr)?.id
      guard(identityId, 'Von-Adresse ist keine bestätigte JMAP-Identität.')
      const drafts = role('drafts'),
        sent = role('sent')
      $('#progress').textContent = 'Übertrage Entwurf …'
      const { blobId } = await request(address(session.uploadUrl), 'message/rfc822', message)
      guard(blobId, 'Hochladen fehlgeschlagen.')
      const imported = await call('Email/import', {
        emails: {
          msg: { blobId, mailboxIds: { [drafts]: true }, keywords: { $draft: true, $seen: true } },
        },
      })
      const emailId = imported.created?.msg?.id
      guard(emailId, 'Anbieter hat den Entwurf nicht übernommen. Duplikat oder Größenlimit prüfen.')
      uploaded = true
      await update('pending')
      attempted = true
      const response = await call('EmailSubmission/set', {
        create: { go: { identityId, emailId } },
        onSuccessUpdateEmail: {
          '#go': { 'keywords/$draft': null, ['mailboxIds/' + drafts]: null, ['mailboxIds/' + sent]: true },
        },
      })
      guard(response.created?.go?.id, 'Kein bestätigter Sendeauftrag.')
      accepted = true
      const sentMessage = await parseMessage(encode(message), a.id, true)
      sentMessage.sent = true
      await save(
        (d) => {
          guard(d.drafts.find((y) => y.id === x.id)?.stamp === x.stamp, conflict)
          d.drafts = d.drafts.filter((y) => y.id !== x.id)
          if (!d.mail.some((y) => y.a === a.id && y.mid === sentMessage.mid)) d.mail.push(sentMessage)
        },
        { undo: false, paint: false },
      )
    })
    closeModal()
    accountId = a.id
    folder = 'sent'
    resetView()
    render()
    toast('Sendeauftrag angenommen. Zustellung offen.')
  } catch (err) {
    if (attempted)
      throw Error(
        (accepted ? 'Auftrag angenommen, lokale Speicherung fehlgeschlagen.' : 'Versandstatus unklar.') +
          ' Vor erneutem Versand beim Anbieter prüfen.',
      )
    if (uploaded) throw Error('Entwurf beim Anbieter angelegt. Kein Versand gestartet. ' + err.message)
    throw err
  }
}
window.addEventListener('pagehide', () => {
  if ($('#token')) $('#token').value = ''
  stopMCP()
})
boot().catch(fail)
