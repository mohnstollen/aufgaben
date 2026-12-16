# 📋 Aufgabenverwaltung (PWA)

Eine installierbare, offline-fähige Aufgaben-App – als PWA, Android-App und Linux-Anwendung. Die Daten liegen **lokal** auf dem
Gerät (Local Storage) – kein Konto, kein Tracking. Optional lassen sie sich über die
**eigene Nextcloud** zwischen mehreren Geräten synchronisieren.

## Features
- Aufgaben mit Name, Fälligkeitsdatum, Priorität, Tags (mehrere pro Aufgabe) und Notiz –
  Projekte gibt es nicht mehr, sie wurden automatisch zu Tags
- **⚡ Schnellaufgaben**: Eingabezeile oben in der Liste – reiner Text wird eine kompakte
  Schnellaufgabe (nur Text, eigener Abschnitt oben); mit Datum/Tag/Priorität eine normale Aufgabe
- **Schnelleingabe** im todo.txt-Stil (siehe unten)
- **Untere Tab-Leiste** mit vier Ansichten und Zählern: **Heute** · **Aufgaben** · **Später** · **Erledigt**
- **📅 Heute**: Begrüßung mit Fortschritt („1 von 4 erledigt“), Wochenleiste mit Punkten für fällige Aufgaben;
  einen Tag antippen zeigt dessen Aufgaben, die Eingabezeile legt dann direkt für diesen Tag an
- **👁 Sichtbar ab / „Später“**: Aufgaben, die erst später wichtig werden (Ostergeschenke, Urlaubsplanung,
  Bastelprojekte), bekommen ein Startdatum. Bis dahin stehen sie nur unter „Später“ und tauchen dann
  von selbst wieder auf. Was heute fällig ist, wird nie versteckt. Die Suche findet auch Zurückgestelltes.
- **Festtage**: `ab ostern-3w`, `bis pfingsten`, `advent-1w` … – Ostern und die davon abhängigen Feste
  rechnet die App selbst aus. Mit `jährlich` bleibt die Aufgabe am Fest verankert und wandert jedes Jahr mit
  („3 Wochen vor Ostern“ statt „gleiches Datum wie letztes Jahr“)
- Nach Fälligkeit **gruppiert**: Überfällig · Heute · Morgen · Nächste 7 Tage · Später fällig · Ohne Datum,
  mit relativen Angaben („heute“, „morgen“, „seit 2 Tagen“)
- Sortieren nach Fälligkeit / Priorität / Name / Erstelldatum (bei Gleichstand nach Priorität bzw. Datum)
- Filtern nach Tags, Live-Suche (auch in Notizen); Filter und Sortierung bleiben gespeichert, die App startet immer mit „Heute“
- Antippen öffnet eine Aufgabe zum Bearbeiten
- Auf dem Handy **wischen**: nach rechts = erledigt, nach links = löschen
- Löschen und Abhaken lassen sich per **„Rückgängig“** zurücknehmen
- **☑ Listen-Vorlagen** (z. B. Packliste „Dienstreise“): „Starten“ legt eine Aufgabe mit eigener Checkliste an,
  die Vorlage bleibt unverändert; Einträge hinzufügen/entfernen, „In Vorlage übernehmen“, Fortschritt auf der Karte
  und im Android-Widget. Schnelleingabe: `!Dienstreise Hamburg morgen`. Vorlagen und Häkchen werden mit synchronisiert
  (paralleles Abhaken auf zwei Geräten wird Eintrag für Eintrag zusammengeführt)
- **Wiederkehrende Aufgaben** (täglich, wöchentlich, monatlich …): beim Abhaken entsteht die nächste
- **🔔 Erinnerungen**: im Dialog „Erinnerung“ anhaken und Datum/Uhrzeit wählen. In der Android-App
  kommt die Benachrichtigung zuverlässig (auch bei geschlossener App und nach Neustart), mit den
  Knöpfen „Erledigt“ und „1 Std. später“. Bei wiederkehrenden Aufgaben wandert sie mit. Im Browser
  erinnert die App nur, solange sie geöffnet ist.
- **Verschieben**: Fälligkeitsdatum antippen → Heute, Morgen, Nächsten Montag, In 1 Woche, Datum wählen;
  bei überfälligen Aufgaben „Alle auf heute“
- Tags bearbeiten/löschen
- **Helles und dunkles Design** (automatisch nach Systemeinstellung oder fest wählbar)
- Zurück-Taste schließt offene Dialoge
- **Export/Import** als JSON-Backup oder todo.txt
- **Nextcloud-Sync** per WebDAV (optional), auf Wunsch auch mit **Nextcloud Tasks**
- **PWA**: installierbar, offline nutzbar

---

## 🚀 Auf GitHub Pages veröffentlichen

### Schritt 1 – Repository anlegen
1. Auf GitHub einloggen → **New repository**.
2. Name z. B. `aufgaben`, Sichtbarkeit **Public**, **ohne** README anlegen → **Create**.

### Schritt 2 – Dateien hochladen
**Variante A – per Weboberfläche (am einfachsten):**
1. Im leeren Repo auf **„uploading an existing file"** klicken.
2. Den **kompletten Inhalt** dieses Ordners hineinziehen – wichtig: die **Ordnerstruktur
   beibehalten** (`icons/`, `.github/`) und auch die versteckte Datei **`.nojekyll`** mit hochladen.
3. Unten **Commit changes**.

**Variante B – per Git (Copy & Paste):**
```bash
# im entpackten Projektordner ausführen
git init
git add -A
git commit -m "Initial commit: Aufgaben PWA"
git branch -M main
git remote add origin https://github.com/<DEIN-USER>/aufgaben.git
git push -u origin main
```

### Schritt 3 – Pages aktivieren
Es gibt zwei Wege – **einer reicht**:

- **Automatisch (empfohlen):** Der mitgelieferte Workflow `.github/workflows/deploy.yml`
  deployt bei jedem Push automatisch.
  → Repo **Settings → Pages → Build and deployment → Source: „GitHub Actions"** auswählen.

- **Klassisch:** Repo **Settings → Pages → Source: „Deploy from a branch"** →
  Branch `main`, Ordner `/ (root)` → **Save**.

Nach ~1 Minute ist die App erreichbar unter:
```
https://<DEIN-USER>.github.io/aufgaben/
```

### Schritt 4 – Auf Android installieren
1. Die Pages-URL in **Chrome** (Android) öffnen.
2. In der App auf **„📲 Installieren"** tippen – oder Chrome-Menü (⋮) → **„App installieren"**.
3. Icon liegt auf dem Homescreen, App startet im Vollbild und funktioniert **offline**. 🎉

---

## 🤖 Android-App (APK)
Zusätzlich zur PWA gibt es eine echte Android-App (mit [Capacitor](https://capacitorjs.com)
gebaut, Paket `io.github.mohnstollen.aufgaben`). Sie enthält dieselbe `index.html`, bringt aber
ein paar Vorteile mit:

- **Nextcloud-Sync ohne CORS-Einrichtung:** WebDAV läuft nativ, die App „WebAppPassword"
  wird nicht gebraucht. Ein App-Passwort reicht. Auch eine Nextcloud im Heimnetz unter
  `http://` funktioniert (dann allerdings unverschlüsselt).
- **Backups als echte Dateien:** Das tägliche Backup landet unter **Dokumente/Aufgaben**,
  alte Dateien werden nach Ablauf der Aufbewahrung automatisch gelöscht. Exporte laufen über
  das Android-**Teilen**-Menü (z. B. in Dateien, Nextcloud oder E-Mail).
- **Zurück-Taste** schließt offene Dialoge, statt die App zu beenden.
- **Schnell hinzufügen, ohne die App zu öffnen** – ein kleiner Eingabedialog über jeder App:
  - **App-Verknüpfung**: lange auf das App-Icon drücken → „Neue Aufgabe“ (lässt sich auch als
    eigenes Icon auf den Homescreen ziehen)
  - **Schnelleinstellungen-Kachel** „＋ Aufgabe“: Statusleiste herunterziehen → Stift-Symbol →
    Kachel in die Liste ziehen
  - **Widget** für den Homescreen: zeigt ⚡ Schnellaufgaben, überfällige und heutige Aufgaben –
    Kreis antippen = erledigt, Text antippen = App öffnen, „＋“ = neue Aufgabe. Das Widget zeigt
    den Stand vom letzten Öffnen der App; im Widget Erledigtes übernimmt die App beim nächsten Öffnen.
  - **Teilen**: in einer anderen App Text oder Link teilen → „Neue Aufgabe“

  Reiner Text wird eine Schnellaufgabe; Syntax wie `morgen`, `#tag`, `(A)` funktioniert wie in
  der App. Die Aufgabe erscheint (und synchronisiert) beim nächsten Öffnen der App.
- Synchronisiert automatisch, sobald die App wieder in den Vordergrund kommt.

Auch die installierte Browser-Version hat die Verknüpfung „Neue Aufgabe“ (Rechtsklick bzw.
langes Drücken auf das Icon) und ist unter Android ein Ziel für „Teilen“.

Die App-Daten sind von der Browser-/PWA-Version getrennt. Zum Umziehen den Nextcloud-Sync
auf beiden einrichten oder per Export/Import übertragen.

### APK herunterladen und aktualisieren
Der Workflow `.github/workflows/android.yml` baut die APK automatisch:
- **Jede Änderung auf `main`** (z. B. ein gemergter PR) erzeugt automatisch ein **Release**
  `v<major>.<minor>.<Laufnummer>`, z. B. `v1.1.14`. Die APK hängt als `aufgaben.apk` daran;
  die neueste Version gibt es immer unter
  https://github.com/mohnstollen/aufgaben/releases/latest/download/aufgaben.apk
- **In der App** unter ⚙️ Einstellungen → App steht die installierte Version mit dem Button
  **„Nach Updates suchen“**. Zusätzlich prüft die App beim Start (höchstens alle 6 Stunden) und
  meldet eine neue Version mit „Laden“. Der Browser lädt die APK herunter; antippen und über die
  installierte App installieren – die Daten bleiben erhalten.
- Pushes auf andere Branches bauen nur eine Test-APK (Actions → Lauf → **Artifacts**), ohne Release.
- Für einen Versionssprung (z. B. auf 2.0) die `version` in `package.json` anpassen.
  Ein von Hand angelegter Tag `v*` erzeugt ebenfalls ein Release.

Releases gibt es nur mit hinterlegtem Signier-Schlüssel (siehe unten), damit sich jedes Update
direkt über die installierte App installieren lässt. Alternativ holt
[Obtainium](https://github.com/ImranR98/Obtainium) neue Releases automatisch.

Installieren: APK auf dem Handy öffnen und „Installation aus unbekannten Quellen" für den
Browser bzw. die Dateien-App erlauben.

### Signier-Schlüssel einrichten (einmalig, wichtig für Updates)
Android installiert ein Update nur, wenn es mit **demselben Schlüssel** signiert ist. Ohne
hinterlegten Schlüssel baut der Workflow eine Debug-APK mit wechselndem Schlüssel. Dann
muss die App für jedes Update deinstalliert werden, und dabei gehen die lokalen Daten verloren.

**Am einfachsten komplett im Browser (GitHub Codespace):**
1. Im Repo auf **Code → Codespaces → „Create codespace on main“** klicken.
2. Im Terminal unten ausführen:
   ```bash
   bash scripts/make-keystore.sh
   ```
   Zweimal ein neues Passwort eingeben. Das Skript erzeugt den Schlüssel und trägt die Secrets
   `ANDROID_KEYSTORE_BASE64` und `ANDROID_KEYSTORE_PASSWORD` automatisch ins Repo ein.
3. Links im Datei-Explorer `aufgaben-release.jks` mit Rechtsklick → **Download** sichern und
   zusammen mit dem Passwort aufbewahren, z. B. im Passwort-Manager. **Geht beides verloren,
   lässt sich die App nie wieder per Update aktualisieren.**
4. Den Codespace danach löschen (github.com/codespaces → „…“ → Delete).

Kann das Skript die Secrets nicht selbst setzen, legt es eine `aufgaben-release.jks.b64` an
und sagt, was Du unter **Settings → Secrets and variables → Actions** von Hand eintragen musst.
Das Skript läuft genauso auf dem eigenen Rechner, wenn Java (und optional die GitHub CLI)
installiert ist. Die `.jks`-Datei gehört **nicht** ins Repo (steht in `.gitignore`).

Ab dann erzeugt jede Änderung auf `main` automatisch ein signiertes Release.

### Selbst bauen (optional)
Mit Node.js 22, JDK 21 und Android SDK (z. B. über Android Studio):
```bash
npm ci
npm run sync          # Web-App nach www/ kopieren und ins Android-Projekt übernehmen
cd android && ./gradlew assembleDebug    # → app/build/outputs/apk/debug/app-debug.apk
```
Nach Änderungen an `index.html` immer erst `npm run sync` ausführen.

> **Hinweis zur bisherigen TWA** (`io.github.mohnstollen.twa`): Sie kann parallel installiert
> bleiben, weil sie eine andere Paket-ID hat. Ihre `assetlinks.json` muss allerdings unter
> `https://mohnstollen.github.io/.well-known/assetlinks.json` liegen, also im Repo
> `mohnstollen.github.io`. Hier unter `/aufgaben/` findet Android sie nicht, deshalb zeigt
> die TWA eine Adressleiste.

## 🐧 Linux-Anwendung (Debian, Ubuntu, Linux Mint, Fedora)
Für den Desktop gibt es die App als eigenes Programm mit Startmenü-Eintrag – ohne Browser, ohne
Electron. Ein kleines GTK-Fenster (Python, WebKitGTK) zeigt dieselbe `index.html`; das Paket ist
nur wenige hundert kB groß und nutzt die Bibliotheken der Distribution. Läuft unter XFCE, Cinnamon, MATE,
GNOME und KDE (X11 und Wayland).

- **Nextcloud-Sync ohne CORS-Einrichtung** – wie in der Android-App: Sync-Datei (WebDAV) und
  **Nextcloud Tasks** (CalDAV) laufen nativ, „WebAppPassword" wird nicht gebraucht.
- **🔐 Mit Nextcloud anmelden** funktioniert: Die Anmeldeseite öffnet sich im Standardbrowser,
  danach geht es im Programm automatisch weiter.
- **Backups als echte Dateien** unter `Dokumente/Aufgaben`; Exporte über einen Speichern-Dialog.
- **Neue Aufgabe ohne Umweg:** Rechtsklick auf das Symbol → „Neue Aufgabe“, oder im Terminal bzw.
  per Tastenkürzel `aufgaben --neu Milch kaufen morgen #einkauf` (legt die Aufgabe direkt an, auch
  wenn das Programm schon läuft). `aufgaben --neu` ohne Text setzt den Cursor in die Eingabezeile.
- Synchronisiert beim Start, nach jeder Änderung, alle 5 Minuten und wenn das Fenster wieder
  in den Vordergrund kommt. **Strg+Q** beendet.

### Installieren
Die Pakete hängen an jedem [Release](https://github.com/mohnstollen/aufgaben/releases/latest):

**Debian (ab 12), Ubuntu (ab 22.04), Linux Mint (ab 21):**
```bash
wget https://github.com/mohnstollen/aufgaben/releases/latest/download/aufgaben.deb
sudo apt install ./aufgaben.deb
```
Alternativ die heruntergeladene Datei doppelklicken (GDebi bzw. Software-Installation).

**Fedora:**
```bash
sudo dnf install https://github.com/mohnstollen/aufgaben/releases/latest/download/aufgaben.rpm
```

Benötigte Systempakete (`python3-gi`, `gir1.2-webkit2-4.1` bzw. `python3-gobject`, `webkit2gtk4.1`)
werden automatisch mitinstalliert. Entfernen: `sudo apt remove aufgaben` bzw. `sudo dnf remove aufgaben`.

**Updates:** Unter ⚙️ Einstellungen → App steht die Version mit „Nach Updates suchen“; das Programm
meldet neue Versionen auch selbst. „Laden“ holt das Paket über den Browser, installiert wird es wie oben.

Die Daten liegen unter `~/.local/share/aufgaben` und sind von Browser- und Android-Version getrennt –
zum Abgleich den Nextcloud-Sync einrichten.

### Selbst bauen / aus dem Quellverzeichnis starten
```bash
sudo apt install python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.1   # Fedora: python3-gobject gtk3 webkit2gtk4.1
python3 linux/aufgaben.py        # direkt starten
bash linux/build.sh              # → dist/aufgaben_<version>_all.deb und (mit rpmbuild) .rpm
node linux/test.mjs              # Sync-Test am laufenden Programm (braucht xvfb)
```
Bleibt das Fenster mit einem exotischen Grafiktreiber leer oder ruckelt es, hilft der Start mit
`AUFGABEN_GPU=1 aufgaben` (schaltet die Hardware-Beschleunigung ein; Standard ist Software-Darstellung).

## 🧪 Automatische Tests
Der Ordner `tests/` enthält Playwright-Tests für die wichtigsten Abläufe:
- **Sync** gegen einen Nachbau der Nextcloud-WebDAV-Schnittstelle (`tests/helpers/mock-webdav.mjs`):
  zwei Geräte, Löschen, Konflikte (412), komprimierte/fehlende ETags, gesperrte Dateien (423)
- **Android-App** mit nachgebildeten Capacitor-Plugins: natives WebDAV, Zurück-Taste,
  Backups, Teilen, Update-Prüfung
- **Anmeldung**: Login Flow v2, Anmelde-QR-Code – der Scan läuft Ende-zu-Ende über eine
  simulierte Kamera, die ein Bild mit QR-Code liefert
- **Nextcloud Tasks** gegen einen CalDAV-Nachbau: Hochladen aller Felder, Änderungen in beide Richtungen,
  Konflikte, Löschen, Wiederholungen, zwei Geräte mit Sync-Datei, Einrichtung im Dialog
- **Bedienung**: Gruppierung, Schnelleingabe, Bearbeiten, Rückgängig, Wischen, Filter, Design
- **Später/Heute** (`tests/later.spec.mjs`): Festtage, Sichtbar ab, Wiederholung mit Fest-Anker,
  Heute-Ansicht mit Wochenleiste, todo.txt `t:` und Nextcloud-Felder
- **Linux-Anwendung** (`linux/test.mjs`, läuft im Linux-Job): das installierte `.deb` gleicht gegen
  denselben Nachbau Sync-Datei und Nextcloud Tasks ab, zwei Rechner, Neustart, `aufgaben --neu`

In GitHub Actions laufen sie bei jedem Pull Request und vor jedem APK-Build und Pages-Deploy
(`.github/workflows/tests.yml`). **Schlägt ein Test fehl, gibt es weder ein Release noch ein
Web-Update.** Lokal:
```bash
npm ci
npx playwright install chromium   # einmalig
npm test
```

## 🔁 Änderungen / Updates ausrollen
Nach Änderungen einfach neu pushen:
```bash
git add -A && git commit -m "Update" && git push
```
Die Service-Worker-Cache-Version steht in `sw.js` (`const CACHE = 'aufgaben-v…'`).
Bei größeren Änderungen die Zahl erhöhen (z. B. `aufgaben-v2`), damit Clients frisch laden.

## ⌨️ Schnelleingabe
Beim Anlegen einfach alles in eine Zeile schreiben, z. B.
`Steuer machen #büro #wichtig freitag (A)`. Die Vorschau zeigt sofort, was erkannt wurde.

| Eingabe | Bedeutung |
|---|---|
| `#tag` (auch `@tag`, `+tag`) | Tag, mehrfach möglich – `+Projekt` aus todo.txt wird ebenfalls zum Tag |
| `(A)` / `(B)` / `(C)` | Priorität Hoch / Mittel / Niedrig |
| `heute`, `morgen`, `übermorgen` | Fälligkeit |
| `montag` … `sonntag` | nächster dieser Wochentag |
| `+3t` / `+3d`, `+2w`, `+1m` | in 3 Tagen, 2 Wochen, 1 Monat |
| `24.12.`, `24.12.27`, `2026-12-24` | festes Datum (ohne Jahr: nächstes Vorkommen) |
| `täglich`, `wöchentlich`, `zweiwöchentlich`, `monatlich`, `jährlich` | wiederholt sich im festen Rhythmus |
| `rec:+2w` / `rec:2w` | alle 2 Wochen ab Fälligkeit / ab Erledigung (wie todo.txt) |
| `bis 31.05.` / `bis:freitag` | Fälligkeit (das „bis“ verschwindet aus dem Namen) |
| `ab 01.03.` / `ab +3m` / `ab:montag` | **Sichtbar ab** – bis dahin nur unter „Später“ |
| `ostern-3w`, `pfingsten+1t`, `advent-1w` | Festtag mit Abstand (`t`/`d` Tage, `w` Wochen, `m` Monate) |
| `ab ostern`, `bis weihnachten` | Festtag ohne Abstand – nur nach `ab`/`bis`, damit „Urlaub über Ostern“ ein Name bleibt |

Feste: `neujahr`, `valentinstag`, `rosenmontag`, `aschermittwoch`, `karfreitag`, `ostern`, `ostermontag`, `muttertag`,
`himmelfahrt`, `pfingsten`, `pfingstmontag`, `fronleichnam`, `advent` (1. Advent), `nikolaus`, `heiligabend`/`weihnachten`, `silvester`.
Gemeint ist immer das nächste Vorkommen.

Beispiele: `Ostergeschenke kaufen ab ostern-3w bis ostern-1w jährlich` ·
`Osterurlaub: Unterkunft buchen ab 04.01. bis 31.01. (A)` · `Fahrradcomputer bauen ab +2m`

Nur das erste Datum wird erkannt; alles Übrige wird zum Namen. Im todo.txt-Export steht das Startdatum als `t:JJJJ-MM-TT`
(übliche todo.txt-Erweiterung „threshold“).

## ☁️ Synchronisation mit Nextcloud
Die App speichert alle Aufgaben als JSON-Datei in Deiner Nextcloud (Standard:
`Aufgaben/aufgaben.json`). Jedes Gerät lädt die Datei, führt sie mit dem lokalen Stand
zusammen und lädt das Ergebnis wieder hoch.

### Einmalig in der Nextcloud
1. **App-Passwort anlegen:** Persönliche Einstellungen → Sicherheit → „Neues App-Passwort
   erstellen". Am besten ein eigenes pro Gerät, damit es sich einzeln widerrufen lässt.
2. **CORS freischalten:** Ab Werk erlaubt Nextcloud keine WebDAV-Zugriffe von anderen
   Webseiten. Als Admin die App **„WebAppPassword"** installieren und in ihren Einstellungen
   die Adresse der Aufgaben-App als erlaubte WebDAV-Origin eintragen, z. B.
   `https://<DEIN-USER>.github.io` (nur Schema + Host, ohne Pfad).
   Alternativ kann ein Reverse-Proxy vor der Nextcloud die CORS-Header setzen
   (erlaubte Methoden: `GET, PUT, MKCOL, OPTIONS`; Header: `Authorization, Content-Type, If-Match`;
   `Access-Control-Expose-Headers: ETag`).

### In der App
**⚙️ Einstellungen → ☁️ Nextcloud-Sync einrichten**, dann einer von drei Wegen:
- **🔐 Mit Nextcloud anmelden** (am einfachsten): Adresse eintragen, antippen, im Browser bei
  Nextcloud anmelden und „Zugriff gewähren“. Die App bekommt automatisch ein eigenes
  App-Passwort und speichert alles. Das funktioniert in der **Android-App**. Im Browser blockiert
  Nextcloud diese Anmeldung in der Regel – „WebAppPassword“ gibt nur WebDAV frei, nicht die
  Anmeldeseite (geprüft mit Hetzner Storage Share). Dort also den Weg „von Hand“ nehmen.
- **📷 QR-Code**: In Nextcloud unter Persönliche Einstellungen → Sicherheit ein App-Passwort
  erstellen, „QR-Code anzeigen“ und mit dem Handy scannen. Alternativ den Text des QR-Codes
  (`nc://login/…`) ins Adressfeld einfügen.
- **Von Hand**: Benutzername und App-Passwort eintragen, **Verbindung testen**, dann
  **Speichern & synchronisieren**.

Auf allen Geräten denselben Dateipfad verwenden. Tipp: Für die Aufgaben ein normales
Benutzerkonto nehmen, nicht das Admin-Konto.

- Synchronisiert wird beim Start, beim Zurückkehren in die App, kurz nach jeder Änderung,
  alle 5 Minuten und per Tipp auf den Status oben rechts.
- Offline geht nichts verloren: Änderungen werden beim nächsten Sync übertragen.
- Konflikte: Pro Aufgabe gewinnt die zuletzt geänderte Version. Ändern zwei Geräte **dieselbe**
  Aufgabe, bevor sie synchronisiert haben, setzt sich die spätere Änderung vollständig durch.
- **Archiv:** Erledigte Aufgaben, die älter als 12 Monate sind, wandern beim Sync in eine
  Jahresdatei neben der Sync-Datei (z. B. `Aufgaben/archiv-2025.json`) und verschwinden aus der
  Liste. So bleibt die Sync-Datei dauerhaft klein; nichts geht verloren.
- Gelöschte Aufgaben werden 180 Tage lang als „gelöscht" vermerkt, damit sie nicht von einem
  anderen Gerät wieder auftauchen.
- Optional legt die App zusätzlich eine `todo.txt` im selben Ordner ab (nur Export, wird
  nicht zurückgelesen).
- Die Datei hat dasselbe Format wie der JSON-Export und kann auch direkt importiert werden.
- Zugangsdaten liegen nur im Local Storage des jeweiligen Geräts.
- Die Nextcloud muss per **https://** erreichbar sein: Eine HTTPS-Seite darf keine
  unverschlüsselten Adressen aufrufen.

## ✅ Abgleich mit Nextcloud Tasks
Zusätzlich oder statt der Sync-Datei kann die App die Aufgaben mit einer Aufgabenliste der Nextcloud
abgleichen (CalDAV). Sie erscheinen dann in der Nextcloud-App **Tasks** und in jeder anderen CalDAV-App
(z. B. Tasks.org, Thunderbird) und lassen sich dort ansehen, bearbeiten, abhaken, anlegen und löschen.

**Einschalten:** ⚙️ Einstellungen → Nextcloud-Sync → „Mit Nextcloud Tasks abgleichen“. Ohne Auswahl nimmt die
App die Liste „Aufgaben“ und legt sie bei Bedarf an; über „Listen laden“ lässt sich eine vorhandene Liste wählen.
Die Sync-Datei kann daneben eingeschaltet bleiben (empfohlen bei mehreren Geräten mit dieser App) oder
abgeschaltet werden.

| In der App | In Nextcloud Tasks |
|---|---|
| Name, Notiz | Titel, Beschreibung |
| Fälligkeitsdatum | Fällig (ganztägig; eine dort gesetzte Uhrzeit bleibt erhalten) |
| Priorität Hoch / Mittel / Niedrig | Priorität 1–4 / keine oder 5 / 6–9 |
| Tags | Kategorien |
| Erledigt | Abgeschlossen |
| Schnellaufgabe, Wiederholung | eigene Felder `X-AUFGABEN-QUICK`, `X-AUFGABEN-REC` (in Tasks nicht sichtbar) |
| Sichtbar ab | Start (`DTSTART`); liegt es nicht vor der Fälligkeit, im eigenen Feld `X-AUFGABEN-START` |
| Fest-Anker („3 Wochen vor Ostern“) | eigenes Feld `X-AUFGABEN-ANCHOR` |

- Beim Zurückschreiben ändert die App nur die Felder, die sich unterscheiden. Erinnerungen, Unteraufgaben,
  Startdatum und alles andere, was die Nextcloud an einer Aufgabe speichert, bleiben erhalten.
- Wurde eine Aufgabe auf beiden Seiten geändert, gewinnt die jüngere Änderung.
- Wird eine wiederkehrende Aufgabe in der Nextcloud abgehakt, legt die App beim nächsten Abgleich die
  nächste an. Die Wiederholung selbst kennt Nextcloud Tasks nicht.
- Erledigtes, das älter als 30 Tage ist, wird nicht mehr neu hochgeladen.
- **Android-App:** funktioniert ohne weitere Einrichtung. **Im Browser** nur, wenn die Nextcloud
  CalDAV-Zugriffe von der Seite erlaubt (CORS) – ob „WebAppPassword“ das abdeckt, hängt von dessen Version ab.

## 💾 Speicher
Die Aufgabenliste liegt im lokalen Speicher des Browsers bzw. der App (Platz für weit über
10.000 Aufgaben). Die täglichen Snapshots liegen in IndexedDB, wo praktisch unbegrenzt Platz ist.
Ein neuer Snapshot entsteht nur, wenn sich etwas geändert hat. Wird der lokale Speicher
trotzdem einmal knapp, zeigt die App eine deutliche Warnung. Wie viel belegt ist, steht unter
⚙️ → Backups.

## 💾 Datensicherung
Ohne Sync liegen die Daten pro Gerät/Browser. Zum Übertragen dann den **Export/Import** nutzen.
Beim Zusammenführen werden doppelte Aufgaben übersprungen.

## 📁 Projektstruktur
```
aufgaben/
├─ index.html               # die App
├─ manifest.webmanifest     # PWA-Manifest
├─ sw.js                    # Service Worker (Offline)
├─ .nojekyll                # verhindert Jekyll-Verarbeitung (wichtig!)
├─ package.json             # Capacitor-Abhängigkeiten & Build-Skripte
├─ capacitor.config.json    # Konfiguration der Android-App
├─ scripts/build-web.mjs    # kopiert die Web-App nach www/
├─ tests/                   # Playwright-Tests (npm test)
├─ android/                 # natives Android-Projekt (inkl. WebDAV-Plugin)
├─ linux/                   # Linux-Anwendung: aufgaben.py (GTK/WebKitGTK), bridge.js, build.sh (.deb/.rpm)
├─ .gitignore
├─ README.md
├─ icons/
│  ├─ icon-192.png
│  ├─ icon-512.png
│  ├─ icon-maskable-512.png
│  ├─ apple-touch-icon.png
│  └─ favicon.png
└─ .github/workflows/
   ├─ tests.yml             # Tests (vor Deploy und APK-Build)
   ├─ deploy.yml            # Auto-Deploy auf GitHub Pages
   └─ android.yml           # baut die APK und die Linux-Pakete
```

> **Warum `.nojekyll`?** GitHub Pages verarbeitet Seiten sonst mit Jekyll und ignoriert
> u. U. Dateien/Ordner mit führendem Unterstrich. Die leere `.nojekyll`-Datei schaltet das ab.
