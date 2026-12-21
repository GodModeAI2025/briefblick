# Prüfprotokoll · Briefblick 1.0

Stand 21. Dezember 2026. Geprüfte index.html mit SHA-256 `bc6b0acced970be77208d6cc76749fd62e88bd673433c5c5e2340f833da33c3b`. Dieser Hash bezeichnet den ausführbaren Stand im privaten Repository und im lokalen Lieferarchiv.

## Durchführung

Node.js 24.19.0, Playwright 1.65.0, Chromium 158.0.8127.18 und WebKit 27.2 auf dem Mac. Frische, getrennte Testkontexte, nacheinander ausgeführt. Die Testdienste binden ausschließlich an 127.0.0.1 und lassen sich freie Ports zuweisen. Getestet wurden die eigenständige Datei und die gleichen Bytes über HTTP. Alle Absender, Zugänge und Inhalte waren synthetisch. Es wurde kein externes Postfach geöffnet und keine Nachricht an Dritte übertragen.

| Ziel | Probe und beobachtete Wirkung |
| --- | --- |
| Einlesen und Trennen | flows.mjs importiert EML und mboxrd mit verschachteltem multipart/mixed und multipart/alternative, ISO-8859-1, Quoted-Printable, Base64 und UTF-8. Vier neue Nachrichten und ein Duplikat im ersten Konto. Derselbe Brief lässt sich im zweiten Konto erneut aufnehmen. Ein ungültiger Erstimport erzeugt kein Konto. |
| Datenschutz und Freigabe | Skripte, SVG, Iframe und externe Bildquellen im HTML-Testbrief ergeben Text. Keine der fremden Ressourcen wurde angefordert. Der HTML-Anhang kam als BIN mit den Originalbytes zurück. Erst die zweite Adressfreigabe verbindet die zwei Antworten. Rücknahme und Wiederherstellung der Freigabe wurden geprüft. |
| Ordner und Kontext | Subject-Wechsel mit References verbindet den Verlauf. edges.mjs prüft zusätzlich neun in umgekehrter Reihenfolge geladene Nachrichten mit In-Reply-To. Fünf Auszüge einschließlich einer früheren Entscheidung und Sprung zur Quelle. Suche, ungelesen, Kategorie, Anhangfilter, Priorität, Pin, Archiv, Rückholung und Rückgängig wirken auf die Auswahl. |
| Termine | Ungültiger Zeitpunkt abgelehnt. Nach Schließen und Wiederöffnen des Tabs mit simulierter Browserzeit zwei Stunden später ist Später leer und der Hinweis fällig. Vorzeitiges Zurückholen und Entfernen von Erinnerungen separat geprüft. |
| Schreiben | Reply-To, Antwortvorschlag, Bearbeitung, Kopie, Absenderwechsel, Weiterleitung, Anfügen und Entfernen einer Datei. EML-Download mit gefalteten References und In-Reply-To im zweiten Postfach erneut importiert. Text und Anhang mit Umlaut byteweise beziehungsweise inhaltlich geprüft. Ungültige Adressen und zu langes mailto werden abgewiesen. Übergabedialog geöffnet und abgebrochen. |
| Austausch | Download und JSON-Prüfung aller Felder von arbeitsschritte/1 einschließlich lokalem Datum, Priorität und gleicher ID bei Wiederholung. Eine Aufgabendatei und ein Backup mit beschädigtem Base64 werden als Sicherung abgewiesen. |
| Datensicherung | Rückkehr aus dem Beispielbereich nach Reset mit unverändertem Eigenbestand. Automatischer Vorzustand wiederhergestellt. Echter Backup-Download im leeren Browserkontext eingelesen und vollständiger Dateninhalt des erneuten Exports verglichen. |
| Parallelbetrieb | Tab B legt Konto an, A behält offenen Text. A ändert Entwurf, B sieht Änderung und exportiert. Dieselbe Nachricht in beiden Tabs bearbeitet, Konflikt erkannt, Kopie erhalten. Kein Neuladen für den Austausch. Beide Ursprünge und Engines. |
| Absturz und Offlinebetrieb | Beide Engines mit geschlossenem Tab nach bestätigter Sicherung. Zusätzlich in Chromium ein erzwungener Renderer-Absturz über Page.crash und vollständiger Browserneustart mit eigenem persistentem Profil im Offline-Modus. Der gesicherte Entwurf war wieder lesbar. |
| JMAP-Transport | transport.mjs nutzt ein simuliertes JMAP-Gegenüber mit echten lokalen HTTP-Anfragen und zwei isolierten Profilen je Kombination. Übertragung A → B mit Anhang, Antwort B → A, Verknüpfung von Ausgang und Eingang, Duplikatprüfung und Kontrolle der Backups auf Tokens. Identitätsfehler, 401, fremder API-Ursprung und 503 nach dem Upload. Bei 503 blieb der Versuch als offen gespeichert. |
| Optionale Funktionen | edges.mjs simuliert fehlende Speicherarten, WebMCP und ein verfügbares Browsermodell. Lesefreigabe, reine Anzahl, Widerruf, Modelltext und Übernahme in den Entwurf geprüft. Tastaturproben mit N, R, Esc und /. |
| Darstellung | visual.mjs erzeugt Aufnahmen des leeren Starts, des Posteingangs, der Leseansicht, des Editors und der Systemvarianten. Desktop 1440 × 940, schmal 320 × 600, 390 × 844 und Querformat 740 × 340. Die Probe betätigt auch das kompakte Menü und die Freigabe. |
| Lieferung | zip.mjs vergleicht die entpackte HTML-Datei mit dem Original. Offline werden ein Beispiel beantwortet, die EML heruntergeladen, als eigene Datei importiert, freigegeben und nach Neuladen gelesen. |

## Grenzen

Die Proben sind funktionale Stichproben mit echten Browsern. Der lokale Testdienst bildet die genutzten JMAP-Aufrufe nach. Für Anbieterkompatibilität, serverseitige Ablage, Spamprüfung und tatsächliche Zustellung gibt es keinen Nachweis. Die externe Mail-App wurde nicht gestartet. Bei Mailto können Betriebssystem und registrierter Handler unterschiedlich reagieren.

Die Programme für WebMCP und das Sprachmodell prüfen die Anbindung mit Testobjekten. Sie belegen keine Modellqualität und keine verfügbare native Installation. Die Bildschirmgrößen sind Browseransichten. Es gab keinen Test auf physischer Mobilhardware, keine Prüfung mit Screenreader und kein Audit zur Barrierefreiheit. Kein Belastungstest über sämtliche Speichergrenzen oder alle historischen MIME-Varianten. Ein Absturz vor bestätigtem Speichern kann die letzte Eingabe verlieren.

## Wiederholung im Quellprojekt

Benötigt werden Node.js, eine lokale Playwright-Installation sowie die zugehörigen Browser. Für abweichende Pfade unterstützt der Testlauf die Variablen PW, CHROMIUM und WEBKIT. PW zeigt auf das Playwright-Modul, die beiden anderen auf die Browserprogramme. HTML erlaubt die Auswahl der entpackten Datei. Die lokale Ausgabe unter evidence/ ist von Git ausgeschlossen. Die ZIP-Datei enthält die nutzbare Anwendung und Dokumentation, die Testprogramme liegen im Quellprojekt.

```sh
mkdir -p .work
export TMPDIR="$PWD/.work/"
node build.mjs
node test/flows.mjs
node test/transport.mjs
node test/edges.mjs
node test/visual.mjs
HTML="$PWD/.work/entpackt/index.html" node test/zip.mjs
```

Der lokale Browserbaustein in src/mail.min.js wurde aus postal-mime 4.2.2 mit esbuild 0.28.2 gebündelt. Er stellt PostalMime und htmlToText aus dem Paket unter window.mimeTools bereit. Die Abhängigkeit ist bereits enthalten. Für die Wiederholung der Tests wird kein Mailzugang benötigt.
