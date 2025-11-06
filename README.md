# Simracing News Discord Bot

Ein vollautomatischer Discord-Bot für Simracing-News mit personalisierten Benachrichtigungen, automatischen täglichen Posts und umfangreichen Statistiken.

## Features

### 📰 Automatische News-Aggregation
- Sammelt News von mehreren RSS-Feeds:
  - bsimracing.com
  - racedepartment.com
  - traxion.gg
  - iracing.com
  - studio-397.com
- Automatische Kategorisierung (Updates, DLCs, Releases, Ankündigungen, Events, Hardware)
- Intelligente Priorisierung nach Keywords

### 🎮 Personalisierung
- **Lieblingsspiele setzen**: Nutzer können ihre bevorzugten Simracing-Titel auswählen
- **Smart Notifications**: Automatische @mentions bei News zu den Favoriten
- **Individuelle Einstellungen**: Jeder Nutzer kann seine Präferenzen verwalten
- Unterstützte Spiele:
  - iRacing
  - Assetto Corsa Competizione
  - rFactor 2
  - Automobilista 2
  - RaceRoom Racing Experience
  - Gran Turismo
  - Forza Motorsport
  - Le Mans Ultimate
  - F1 23
  - Project Cars

### ⏰ Zeitzonenunterstützung
- Konfigurierbare Zeitzone (Standard: Europe/Berlin)
- Cron-Job läuft in der korrekten lokalen Zeit
- Validierung und ausführliches Logging

### 📊 Statistiken & Analytics
- Gesamtzahl geposteter News
- Beliebteste Quellen
- Kategorieverteilung
- Nutzerstatistiken

### 🔔 Interaktive Features
- Voting-System mit Reaktionen (🔥👍👎)
- News-Übersicht der letzten 24h
- On-Demand News abrufen

## Installation

### Voraussetzungen
- Node.js 16.x oder höher
- Discord Bot Token
- Docker (optional, für Container-Deployment)

### 1. Repository klonen

```bash
git clone git@github.com:Phobia943/discord-news-bot.git
cd discord-news-bot
```

Oder per HTTPS:

```bash
git clone https://github.com/Phobia943/discord-news-bot.git
cd discord-news-bot
```

### 2. Dependencies installieren

```bash
npm install
```

### 3. Umgebungsvariablen konfigurieren

Kopiere die Beispiel-Datei und fülle deine eigenen Werte ein:

```bash
cp .env.example .env
```

Bearbeite die `.env` Datei und ersetze die Platzhalter:

```env
DISCORD_TOKEN=dein_discord_bot_token
CLIENT_ID=deine_bot_client_id
GUILD_ID=deine_server_guild_id
```

**So erhältst du diese Werte:**
1. Gehe zum [Discord Developer Portal](https://discord.com/developers/applications)
2. Erstelle eine neue Application oder wähle eine bestehende
3. **Bot Token:** `Bot` → `Reset Token` → Token kopieren
4. **Client ID:** `General Information` → `Application ID`
5. **Guild ID:** In Discord den Developer Mode aktivieren (`Einstellungen` → `Erweitert` → `Entwicklermodus`), dann Rechtsklick auf deinen Server → `Server-ID kopieren`

### 4. Bot-Berechtigungen

Der Bot benötigt folgende Permissions:
- Send Messages
- Embed Links
- Read Message History
- Add Reactions
- Use Slash Commands

**Invite Link generieren:**
```
https://discord.com/api/oauth2/authorize?client_id=DEINE_CLIENT_ID&permissions=274877958144&scope=bot%20applications.commands
```

### 5. Slash Commands registrieren

```bash
node deploy-commands.js
```

### 6. Bot starten

**Normal:**
```bash
node index.js
```

**Mit Docker:**
```bash
docker-compose up -d
```

## Konfiguration

### config.json

Die `config.json` wird automatisch erstellt und gespeichert. Standardwerte:

```json
{
  "newsChannelId": "",
  "timezone": "Europe/Berlin",
  "dailyCronTime": "09:00",
  "lastPostedGuid": null,
  "userPreferences": {},
  "newsStats": {
    "totalPosted": 0,
    "reactionStats": {},
    "sourceStats": {},
    "categoryStats": {}
  },
  "availableGames": [...],
  "newsCategories": {...}
}
```

**Wichtige Einstellungen:**
- `newsChannelId`: ID des Kanals für automatische tägliche Posts (über `/setchannel` setzen)
- `timezone`: Zeitzone für Cron-Jobs (über `/zeitzone` ändern)
- `dailyCronTime`: Uhrzeit für täglichen Post im Format HH:MM (über `/cron-zeit` ändern)

### Zeitzone ändern

Beispiele für gültige Zeitzonen:
- `Europe/Berlin`
- `America/New_York`
- `Asia/Tokyo`
- `UTC`

[Vollständige Liste der Zeitzonen](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)

## Commands (Slash Commands)

### 📰 News Befehle

#### `/jetzt-news`
Holt die nächste ungelesene News. Wenn du Lieblingsspiele gesetzt hast, werden diese priorisiert.

#### `/news-uebersicht`
Zeigt die Top 5 News der letzten 24 Stunden mit Kategorien und Quellen.

### 🎮 Personalisierung

#### `/favoriten`
Öffnet ein Auswahlmenü, um deine Lieblingsspiele zu setzen. Du kannst mehrere Spiele auswählen und erhältst dann personalisierte Benachrichtigungen.

#### `/benachrichtigungen`
- **Parameter:** `aktivieren` (true/false)
- Aktiviert oder deaktiviert @mentions bei News zu deinen Favoriten

#### `/meine-einstellungen`
Zeigt deine aktuellen Einstellungen:
- Lieblingsspiele
- Benachrichtigungsstatus

### 📊 Statistiken & Info

#### `/stats`
Zeigt umfangreiche Bot-Statistiken:
- Anzahl geposteter News
- Registrierte Nutzer
- Top Quellen
- Kategorieverteilung
- Zeitzone

#### `/hilfe`
Zeigt eine Übersicht aller verfügbaren Befehle.

### ⚙️ Admin Befehle

#### `/setchannel`
- **Parameter:** `channel` (Text-Kanal)
- Legt den Kanal fest, in dem tägliche News automatisch gepostet werden

#### `/zeitzone`
- **Parameter:** `zeitzone` (String)
- Setzt die Zeitzone für den Cron-Job
- **Nur für Administratoren**
- Beispiele: `Europe/Berlin`, `America/New_York`, `Asia/Tokyo`

#### `/cron-zeit`
- **Parameter:** `zeit` (String im Format HH:MM)
- Setzt die Uhrzeit für den täglichen automatischen Post
- **Nur für Administratoren**
- **Wichtig:** Bot muss neu gestartet werden, damit die Änderung wirksam wird
- Beispiel: `09:00` für 9 Uhr morgens

## Verwendung

### Ersteinrichtung

1. Bot starten
2. `/setchannel` ausführen und News-Kanal auswählen
3. Optional: `/zeitzone` setzen (Standard: Europe/Berlin)
4. Optional: `/cron-zeit` anpassen (Standard: 09:00)

### Für normale Nutzer

1. `/favoriten` ausführen und Lieblingsspiele auswählen
2. `/benachrichtigungen aktivieren:true` für @mentions
3. `/jetzt-news` für sofortige News
4. `/news-uebersicht` für Übersicht der letzten 24h

### Täglicher automatischer Post

Der Bot postet automatisch jeden Tag zur konfigurierten Zeit (Standard: 09:00 in der gesetzten Zeitzone) die relevanteste News der letzten 24 Stunden.

**Priorisierung:**
1. News zu Keywords (update, patch, dlc, release, announcement)
2. Neueste News
3. Nicht bereits gepostete News

**Benachrichtigungen:**
- Nutzer mit Lieblingsspielen werden automatisch @mentioned, wenn die News zu ihren Favoriten passt
- Nur wenn Benachrichtigungen aktiviert sind

## Docker Deployment

### docker-compose.yml

```yaml
version: '3.8'

services:
  simracing-bot:
    build: .
    container_name: simracing-bot
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - ./config.json:/app/config.json
    environment:
      - TZ=Europe/Berlin
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Befehle

```bash
# Container starten
docker-compose up -d

# Logs ansehen
docker-compose logs -f

# Container neustarten
docker-compose restart

# Container stoppen
docker-compose down
```

## Logging

Der Bot nutzt ausführliches strukturiertes Logging:

```
[CONFIG] Configuration loaded successfully
[CONFIG] Timezone: Europe/Berlin
[CONFIG] Daily news time: 09:00
[BOT] Logged in as BotName#1234
[CRON] Scheduling daily news job at 09:00 (Europe/Berlin)
[CRON] Current time in Europe/Berlin: 2025-11-06 15:30:00
[RSS] Fetching news from 5 RSS feeds...
[RSS] Successfully fetched 50 news items
[POST] Posting article: "iRacing Season 4 Update Released"
[POST] Successfully posted article and updated stats
```

**Log-Präfixe:**
- `[CONFIG]` - Konfigurationsverwaltung
- `[BOT]` - Bot-Lifecycle Events
- `[CRON]` - Cron-Job Ausführung
- `[RSS]` - RSS Feed Parsing
- `[POST]` - News Posting
- `[COMMAND]` - Command Ausführung
- `[ERROR]` - Fehler

## Fehlerbehebung

### Problem: Cron-Job läuft zur falschen Zeit

**Lösung:**
1. Zeitzone prüfen: `/stats` ausführen und Zeitzone überprüfen
2. Zeitzone setzen: `/zeitzone zeitzone:Europe/Berlin`
3. Bot neu starten

### Problem: Keine News werden gepostet

**Überprüfen:**
1. Ist ein News-Kanal gesetzt? → `/setchannel` ausführen
2. Logs prüfen auf RSS-Feed Fehler
3. Ist die `config.json` korrekt?

### Problem: Benachrichtigungen funktionieren nicht

**Überprüfen:**
1. `/meine-einstellungen` - Sind Lieblingsspiele gesetzt?
2. Sind Benachrichtigungen aktiviert?
3. Hat der Bot die Permission "Mention Everyone"?

### Problem: Commands werden nicht angezeigt

**Lösung:**
```bash
node deploy-commands.js
```

Stelle sicher, dass `CLIENT_ID` und `GUILD_ID` in `.env` korrekt sind.

## Entwicklung & Erweiterung

### Neue RSS-Feeds hinzufügen

In `index.js`:
```javascript
const feedUrls = [
    'https://www.bsimracing.com/feed/',
    'https://deine-neue-quelle.com/rss',
    // ...
];
```

### Neue Spiele hinzufügen

In `config.json`:
```json
{
  "availableGames": [
    "iRacing",
    "Neues Spiel",
    // ...
  ]
}
```

### Neue Kategorien hinzufügen

In `config.json`:
```json
{
  "newsCategories": {
    "neue_kategorie": ["keyword1", "keyword2"],
    // ...
  }
}
```

## Architektur

### Hauptkomponenten

1. **Configuration Manager**
   - Lädt und validiert config.json
   - Speichert Änderungen persistent

2. **RSS Feed Aggregator**
   - Fetched von mehreren Quellen parallel
   - Error-tolerant mit Fallbacks

3. **News Categorizer**
   - Kategorisiert basierend auf Keywords
   - Matching gegen User-Präferenzen

4. **Cron Scheduler**
   - Timezone-aware Scheduling
   - Fehlerbehandlung und Logging

5. **Command Handler**
   - Slash Commands
   - Select Menu Interactions
   - Permission Checks

6. **Statistics Tracker**
   - Persistente Statistiken
   - Source und Category Analytics

### Datenfluss

```
RSS Feeds → Parser → Categorizer → Priority Filter → User Matching → Discord Post → Stats Update
                                                                              ↓
                                                                         Reactions
                                                                              ↓
                                                                      Analytics (future)
```

## Technologie-Stack

- **Node.js** - Runtime
- **discord.js** v14 - Discord API Wrapper
- **node-cron** - Task Scheduling
- **rss-parser** - RSS Feed Parsing
- **moment-timezone** - Timezone Handling
- **Docker** - Containerization

## Changelog

### Version 2.0.0 (Aktuell)

**Neue Features:**
- ✅ Timezone-Unterstützung mit Validierung
- ✅ Personalisierte Lieblingsspiele
- ✅ @mention Benachrichtigungen
- ✅ News-Kategorisierung
- ✅ Statistiken & Analytics
- ✅ News-Übersicht Command
- ✅ User-Einstellungen Command
- ✅ Verbessertes Logging
- ✅ Docker Volume für Persistenz
- ✅ Healthchecks
- ✅ Error Handling

**Behobene Probleme:**
- ✅ Cron läuft jetzt in lokaler Zeit statt UTC
- ✅ Config-Validierung beim Start
- ✅ Bessere Fehlerbehandlung

### Version 1.0.0

- Basis Bot mit 3 Commands
- RSS Feed Aggregation
- Täglicher Cron-Job

## Lizenz

ISC License

## Support

Bei Problemen oder Fragen:
1. Logs überprüfen
2. README durchlesen
3. Issue erstellen (falls Repository vorhanden)

## Roadmap

Mögliche zukünftige Features:
- [ ] Web-Dashboard für Statistiken
- [ ] Reaction-basiertes Learning
- [ ] Wöchentliche Digest-Zusammenfassung
- [ ] Filter für Quellen/Keywords
- [ ] Multi-Server Support
- [ ] News-Archiv Suche
- [ ] RSS Feed Management über Commands
- [ ] Grafische Statistiken
- [ ] AI-basierte News-Zusammenfassungen

## Credits

Made with ❤️ for the Simracing Community
