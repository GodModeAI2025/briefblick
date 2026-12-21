# Briefblick 1.0.1

Eine lokale, deutschsprachige Mailablage für mehrere Postfächer. Die Datei **index.html** enthält den gesamten Client einschließlich Symbolen, Illustration, Stilen und MIME-Parser. Entpacke die ZIP-Datei und öffne index.html im Browser. Für die lokale Nutzung brauchst du weder ein Konto beim Anbieter noch einen Server.

## Loslegen

1. **Post importieren** öffnet EML-Dateien und mboxrd-Archive. Gib beim ersten Mal den Namen des Postfachs und deine eigene Absenderadresse ein. Ohne Maildatei kannst du über das Plus bei **Postfächer** eine Adresse anlegen und sofort schreiben.
2. **Freigaben** zeigt Nachrichten neuer Absender getrennt. Prüfe die Adresse und mögliche abweichende Antwortadressen. Erst **Freigeben** bringt die Post dieses Absenders in den Eingang des gewählten Kontos. Eine Freigabe beweist keine Identität. Unter **Konten & Daten** kannst du sie entziehen.
3. **Alle Konten** verbindet die Ansichten. Ein Klick auf einen Postfachnamen grenzt die Auswahl ein. Auf kleinen Bildschirmen öffnet die Schaltfläche links oben die Navigation. Die Zahl am Eingang zählt ungelesene Nachrichten. Die Zeilen in der Mitte bündeln Gespräche.
4. Über **Beispiele öffnen** gelangst du zu einem getrennten Bestand mit erfundenen Daten. **Zurücksetzen** betrifft nur diesen Bereich. Beim Neustart öffnet sich die eigene Post. JMAP steht ausschließlich bei eigener Post zur Verfügung.

## Im Posteingang

- Der Stern neben einem Absender priorisiert seine Adresse im aktuellen Konto. Die Stecknadel hebt ein Gespräch ganz nach oben. Der Filter neben der Suche bietet persönliche Nachrichten, Hinweise, Newsletter, angeheftete Gespräche und Anhänge an. Die Suche verknüpft Begriffe innerhalb einer Nachricht im gewählten Ordner, einschließlich Adressen, Betreff und Dateinamen.
- Absender und technische Kopfzeilen wie List-ID, List-Unsubscribe, Precedence und Auto-Submitted helfen bei der Zuordnung. Über die Kategorie unter dem Betreff kannst du sie ändern.
- Briefblick verbindet Message-ID, References und In-Reply-To pro Konto. Der gemeinsame Bezug genügt auch bei fehlender Elternnachricht. Unbekannte Absender bleiben getrennt. Der Lesebereich zeigt zusammengehörige Ein- und Ausgangspost. Änderungen wie Anheften gelten für die Nachrichten im aktiven Ordner. Archivierte und zurückgestellte Gruppen bleiben separat. Neue Antworten können wieder im Eingang erscheinen.
- **Zurückstellen** verschiebt Post bis zur gewählten Ortszeit nach **Später**. Dort holt die gleiche Schaltfläche sie vorzeitig zurück. **Erinnerung** hält sie am bisherigen Ort und zeigt sie zusätzlich unter Erinnerungen. Fälliges erscheint in der geöffneten App oder beim nächsten Öffnen. Es gibt keinen Hintergrunddienst. Bei fälliger Post kannst du den Hinweis mit **Erledigen** entfernen.
- **Kurzblick** bewertet Sätze lokal, insbesondere Fragen, Zeitangaben, Fristen und Zusagen. Bei langen Verläufen zeigt er bis zu fünf Quellen aus Beginn, Mitte und Schluss, mit Vorrang für Entscheidungen. Jede Quellenzeile öffnet die betreffende Mail. **Antwortvorschlag** setzt einen Auszug der neuesten Nachricht in einen bearbeitbaren Text. Das kann Kontext verlieren. Prüfe Adressen, Zusagen und Termine.
- Bei vorhandener Prompt API kannst du ein bereits verfügbares deutsches Browsermodell gesondert anfordern. Nach Zustimmung erhält es höchstens die fünf jüngsten Texte des angezeigten Gesprächs, jeweils bis zu 2.000 Zeichen. Es kann sich irren. Die App fordert keinen Modelldownload an und bindet keinen Cloud-KI-Dienst ein.
- **Aufgabe exportieren** öffnet Titel, Notizen, lokales Fälligkeitsdatum und Priorität zur Prüfung. Der Download enthält eine Aufgabe in `arbeitsschritte/1` mit stabiler ID je Ausgangsnachricht. Er liest keine weiteren Apps aus.
- **N** schreibt, **/** sucht, **R** antwortet und **Esc** schließt. Nach einer Änderung funktioniert **Rückgängig** oder **⌘/Strg Z** bis zur nächsten Speicherung. In Eingabefeldern bleibt die native Textbearbeitung aktiv. Design, Kontrast und reduzierte Bewegung orientieren sich an den Systemeinstellungen.

## Entwürfe und Ausgabe

Wähle die eigene Adresse unter **Von**. Nutze einfache Internetadressen und trenne mehrere Empfänger mit Kommas. **Antworten** berücksichtigt Reply-To und schreibt Antwortbezüge in die EML. **Weiterleiten** übernimmt Text und Anhänge. Einzelne Anhänge kannst du vor der Weitergabe entfernen.

- Die App sichert Eingaben automatisch. Achte auf den Speicherstatus. Bei einem Konflikt bleibt der offene Text erhalten. **Als Kopie sichern** legt eine neue Fassung an.
- **EML** erzeugt eine RFC-5322-Nachricht mit UTF-8-Text, MIME-Kodierung und ggf. binären Anhängen. Öffne sie im vorhandenen Client. Ob eine EML dort bearbeitbar ist, hängt vom Client ab.
- **Mailprogramm** öffnet nach Bestätigung einen mailto-Aufruf mit Empfängern, Kopie, Betreff und Nachrichtentext. Prüfe dort den Absender und ergänze die Anhänge. Bei mehr als 2.000 Zeichen im kodierten Aufruf nutze EML. Registrierte Webdienste können die Inhalte empfangen. Offline kann eine lokale Mail-App den Entwurf übernehmen, falls sie eingerichtet ist. Beide Übergaben geben keine Auskunft über eine Zustellung.
- **JMAP senden** setzt die folgende Einrichtung voraus. Die Anzeige **Übermittelt** steht für einen angenommenen Auftrag beim Anbieter. Ob die Nachricht den Empfänger erreicht, bleibt offen.

## Optional mit JMAP verbinden

Vergewissere dich beim Anbieter, dass Browserzugriff auf JMAP Mail, eine direkte Session-URL und Bearer-Zugriff möglich sind. Verwende nur ein eigenes Konto und einen für diesen Zweck freigegebenen, kurzlebigen Token mit den nötigen Mailrechten. Eine interaktive OAuth-Anmeldung oder IMAP-Passwörter unterstützt die App nicht.

1. Lege das lokale Postfach mit der Adresse des primären Mailkontos an. Der Token bestimmt, welches primäre Konto der Anbieter öffnet. Prüfe diese Zuordnung selbst. Für weitere Konten richte einzelne lokale Postfächer mit jeweils passenden Tokens ein.
2. Öffne **Konten & Daten → JMAP abrufen**. Gib die direkte Session-URL aus der Anbieterdokumentation ein, beispielsweise `https://mail.example/.well-known/jmap`. Nutze keine URL mit Benutzerinformationen, Token, Query oder Fragment. Füge den Bearer-Token ohne Präfix in das separate Feld ein. Prüfe das angezeigte Ziel vor der Bestätigung. Nach jedem Vorgang ist eine neue Eingabe nötig.
3. Briefblick liest über Session, Mailbox/get, Email/query und Email/get die neuesten 25 Nachrichten des Eingangs und lädt deren rohe MIME-Daten über downloadUrl. Lokale Änderungen gehen nicht zurück zum Server. Bei gleichem Konto und gleicher Message-ID bleibt die bestehende Kopie erhalten. Ohne brauchbare ID dient ein SHA-256-Fingerabdruck der Eingabebytes als Ersatz.
4. Zum Versand im Entwurf **JMAP senden …** wählen und die Verbindungsdaten erneut eingeben. Nach Bestätigung prüft Identity/get die Von-Adresse. Der Client braucht die Rollen drafts und sent. Er überträgt die EML mit uploadUrl, legt per Email/import einen Serverentwurf an und gibt per EmailSubmission/set den Auftrag. Er fordert dabei die Ablage im Gesendet-Ordner an. Kontrolliere sie beim Anbieter.

**Verbindungsgrenzen** sind HTTPS und ein gemeinsamer Ursprung für Session, API, Upload und Download. Nur für lokale Testdienste ist HTTP über localhost oder 127.0.0.1 möglich. Briefblick lehnt Weiterleitungen und fremde Zielursprünge ab. Für Cross-Origin-Zugriff muss der Anbieter den Seitenursprung und die benötigten Methoden GET, POST und OPTIONS sowie die Header Authorization und Content-Type zulassen. Bei file:// kann der Origin null sein. Falls der Anbieter nur freigegebene Webursprünge akzeptiert, verwende einen erlaubten, isolierten Ursprung oder den Dateiweg. Umgehe keine Browserschutzfunktionen.

Bei 401 oder 403 prüfe Token, Konto und Rechte. Bei Verbindungsfehlern prüfe CORS, Weiterleitungen, Netz und die direkte Session-URL. Fehlen Identität, Ordnerrollen oder Submission, verwende EML. Ein Serverentwurf kann nach einem Fehler bestehen bleiben. Nach Verbindungsabbruch während der Übermittlung prüfe den Server, bevor du erneut sendest. Ein offener Versuch bleibt im Entwurf vermerkt.

## Daten und Grenzen

- Der eigene Namensraum `briefblick.v1.store` in IndexedDB hält nach Möglichkeit die drei vorigen Stände je Bereich vor. Bei fehlender IndexedDB nutzt Briefblick Web Storage mit einem Vorgänger und, soweit vorhanden, Web Locks. Ohne dauerhaften Speicher erscheint ein Warnhinweis. **Konten & Daten** bietet lokale Rückkehr und Sicherungsdateien im Format `briefblick/1`. Das Einlesen prüft Struktur, Grenzen, Verweise und Bereich. Prüfe die Quelle der Datei. Das Wiederherstellen ersetzt den aktuellen Bestand einschließlich der Freigaben.
- Daten und Sicherungen sind unverschlüsselt. Verwende einen eigenen vertrauenswürdigen Browserbereich und sichere Daten regelmäßig per Download, insbesondere vor einem Pfad- oder Profilwechsel. Dateizugriff und privater Modus können Daten isolieren oder löschen. Ein eigener lokaler Webursprung ist eine Alternative. Der Browser schränkt den Speicherplatz ein. Die App begrenzt zusätzlich den JSON-Bestand auf 32 MiB, Post auf 5.000 Nachrichten, einen Import auf 500 Nachrichten und 12 MiB, Entwurfsanhänge zusammen auf 12 MiB und 100 Dateien. Für große Archive nutze kleinere Teilbestände.
- Der Import ist für einfache ASCII-Internetadressen, EML und mboxrd mit datierten Trennzeilen ausgelegt. Historische mbox-Varianten und internationale Adressformate können scheitern. Ein ungültiger Eintrag bricht den Import ab. Die App ist keine revisionssichere Rohdatenablage. Behalte die Originale.
- HTML wird vor der Anzeige in Text umgewandelt. Skripte und externe Bilder aus Mails werden nicht geladen. Anhänge sind im Lesebereich inaktiv und werden nur als .bin mit generischem Namen gespeichert. Der ursprüngliche Name steht im Gespräch. Prüfe Dateien vor einer weiteren Verwendung. Eine Virenprüfung findet nicht statt.

## Optional die Anzahl ungelesener Nachrichten freigeben

Öffne **Hilfe und Browsercheck → WebMCP → Anzahl freigeben**. Erst dann registriert Briefblick im aktuellen Tab das Werkzeug `briefblick_ungelesen`. Bei einem Aufruf mit `{}` erhält der Agent ausschließlich die Gesamtzahl ungelesener Nachrichten im Eingang aller Konten dieses Datenbereichs. Zwei ungelesene Nachrichten im selben Gespräch zählen einzeln. Post von gesperrten Absendern, zurückgestellte und archivierte Nachrichten zählen nicht mit. Die Adressfreigabe in **Freigaben** und die WebMCP-Freigabe sind unabhängig voneinander.

Mit **Freigabe beenden** widerrufst du den Zugriff. Der Wechsel zwischen eigener Post und Beispielen sowie das Neuladen beenden ihn ebenfalls. Briefblick speichert die Freigabe weder im Browserbestand noch in Sicherungen. Ist die Schnittstelle nicht verfügbar oder blockiert der Browser sie, bleibt der Zähler in der Navigation nutzbar.

Seit Version 1.0.1 prüft die Hilfe zuerst `document.modelContext` und unterstützt bei fehlender Registrierungsmethode weiterhin `navigator.modelContext`. Eine verweigerte Registrierung wird nicht über eine andere Schnittstelle wiederholt. Die Browserunterstützung hängt von Version, Freischaltung und Berechtigungen ab.

## Quellen, Lizenz und Projekt

Die fachliche Auswahl folgt [Eintrag 5 der Produktivitätsübersicht](https://wisprflow.ai/notetaker/best-productivity-apps-for-entrepreneurs). Marke, Texte, Illustration und Bedienung sind eigenständig. Der GitHub-Verweis führt zum [privaten Projekt](https://github.com/GodModeAI2025/briefblick).

- [JMAP Core, RFC 8620](https://www.rfc-editor.org/rfc/rfc8620.html) und [JMAP Mail, RFC 8621](https://www.rfc-editor.org/rfc/rfc8621.html) beschreiben Session, Methoden, Dateiübertragung und Versandaufträge.
- [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322.html), [RFC 2045](https://www.rfc-editor.org/rfc/rfc2045.html), [RFC 2047](https://www.rfc-editor.org/rfc/rfc2047.html), [RFC 2231](https://www.rfc-editor.org/rfc/rfc2231.html), [RFC 4155](https://www.rfc-editor.org/rfc/rfc4155.html) und [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068.html) behandeln Nachrichten, MIME, mbox und mailto.
- [PostalMime 4.2.2](https://github.com/postalsys/postal-mime) ist als lokale Browserbibliothek eingebunden. Die MIT-0-Lizenz steht in LICENSE-Postal-Mime.txt und in der HTML-Datei. Das Paket stellt auch die HTML-Textumwandlung. Weitere Laufzeitbibliotheken sind nicht nötig.
- [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) und [WebMCP](https://developer.chrome.com/docs/ai/webmcp/updates) sind optionale Browserfunktionen.

Die fertige index.html benötigt keinen Build. Im Quellprojekt erneuert `node build.mjs` die HTML-Datei einschließlich der Inhaltsrichtlinie. Die Testanleitung und die Grenzen der Prüfungen stehen in PRUEFUNG.md.
