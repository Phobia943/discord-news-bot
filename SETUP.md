# Setup-Anleitung für den Simracing News Bot

## Schnellstart-Anleitung

### 1. Repository klonen

```bash
git clone https://github.com/Phobia943/discord-news-bot.git
cd discord-news-bot
```

### 2. Umgebungsvariablen einrichten

```bash
cp .env.example .env
```

Bearbeite dann die `.env` Datei und füge deine Discord-Credentials ein:
- `DISCORD_TOKEN` - Dein Bot Token
- `CLIENT_ID` - Deine Bot Client ID
- `GUILD_ID` - Deine Server Guild ID

Siehe [README.md](./README.md#3-umgebungsvariablen-konfigurieren) für Details, wie du diese Werte erhältst.

### 3. Dependencies installieren

```bash
npm install
```

Die wichtigsten Dependencies:
- `discord.js@^14.x` - Discord API Wrapper
- `moment-timezone@^0.5.45` - Für Zeitzonenbehandlung
- `rss-parser@^3.13.0` - Für RSS Feed Parsing
- `node-cron@^4.x` - Task Scheduling

### 4. Commands deployen

```bash
node deploy-commands.js
```

Das registriert alle 10 Slash Commands:
- ✅ /setchannel
- ✅ /zeitzone
- ✅ /cron-zeit
- ✅ /jetzt-news
- ✅ /news-uebersicht
- ✅ /favoriten
- ✅ /benachrichtigungen
- ✅ /meine-einstellungen
- ✅ /stats
- ✅ /hilfe

### 5. Bot starten

```bash
node index.js
```

Oder mit Docker:

```bash
docker-compose up -d --build
```

### 6. Initiale Konfiguration im Discord

1. **News-Kanal setzen:**
   ```
   /setchannel channel:#simracing-news
   ```

2. **Zeitzone setzen (optional, Standard ist Europe/Berlin):**
   ```
   /zeitzone zeitzone:Europe/Berlin
   ```

3. **Cron-Zeit setzen (optional, Standard ist 09:00):**
   ```
   /cron-zeit zeit:09:00
   ```

4. **Als Nutzer: Lieblingsspiele setzen:**
   ```
   /favoriten
   ```
   → Wähle deine Lieblingsspiele aus dem Dropdown

5. **Benachrichtigungen aktivieren:**
   ```
   /benachrichtigungen aktivieren:true
   ```

## Überprüfung, ob alles funktioniert

### 1. Bot-Status prüfen

Logs ansehen:
```bash
# Normal
tail -f /var/log/bot.log  # falls logging konfiguriert

# Docker
docker-compose logs -f
```

Erwartete Logs beim Start:
```
[CONFIG] Configuration loaded successfully
[CONFIG] Timezone: Europe/Berlin
[CONFIG] Daily news time: 09:00
✅ [BOT] Logged in as BotName#1234!
[BOT] Bot ID: 123456789
[BOT] Server count: 1
[CRON] Scheduling daily news job at 09:00 (Europe/Berlin)
[CRON] Current time in Europe/Berlin: 2025-11-06 15:30:00
✅ [BOT] Bot is ready and cron job is scheduled!
```

### 2. Manuell News testen

```
/jetzt-news
```

Erwartete Logs:
```
[COMMAND] Fetching next best news...
[RSS] Fetching news from 5 RSS feeds...
[RSS] Successfully fetched 50 news items
[POST] Posting article: "..."
[POST] Successfully posted article and updated stats
```

### 3. Statistiken prüfen

```
/stats
```

Sollte anzeigen:
- Anzahl geposteter News
- Registrierte Nutzer
- Top Quellen
- Kategorien

### 4. Zeitzone überprüfen

Die aktuelle Zeit in deiner gesetzten Zeitzone siehst du in:
- `/stats` Output
- Bot Logs beim Start
- Nach `/zeitzone` Command

## Fehlerbehebung beim Setup

### Problem: "Cannot find module 'moment-timezone'"

**Lösung:**
```bash
npm install moment-timezone
```

### Problem: "Commands not showing in Discord"

**Lösung:**
1. Überprüfe `.env` Datei:
   ```env
   DISCORD_TOKEN=...
   CLIENT_ID=...
   GUILD_ID=...
   ```

2. Commands erneut deployen:
   ```bash
   node deploy-commands.js
   ```

3. Warte 1-2 Minuten (Discord braucht Zeit)

4. Discord-App neu starten

### Problem: Bot startet nicht

**Überprüfen:**
1. Ist Node.js installiert? → `node --version` (min. v16)
2. Sind Dependencies installiert? → `npm install`
3. Ist `.env` vorhanden und korrekt?
4. Ist `config.json` valides JSON?

### Problem: Cron läuft nicht zur richtigen Zeit

**Debug-Schritte:**
1. Logs beim Start prüfen:
   ```
   [CRON] Current time in Europe/Berlin: ...
   ```

2. Zeitzone validieren:
   ```
   /zeitzone zeitzone:Europe/Berlin
   ```

3. Bot neu starten (Cron wird nur beim Start initialisiert)

4. System-Zeit prüfen:
   ```bash
   date
   timedatectl  # Linux
   ```

### Problem: Docker-Container startet nicht

**Lösung:**
1. Logs ansehen:
   ```bash
   docker-compose logs
   ```

2. Container neu bauen:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

3. Volume-Permissions prüfen:
   ```bash
   ls -la config.json
   # Sollte lesbar sein
   ```

## Migrations-Guide von Version 1.0 zu 2.0

Falls du bereits Version 1.0 laufen hattest:

### 1. Backup erstellen

```bash
cp config.json config.json.backup
```

### 2. Neue Dependencies installieren

```bash
npm install moment-timezone
```

### 3. Neue config.json Felder

Die alte config.json wird automatisch erweitert. Manuell kannst du hinzufügen:

```json
{
  "newsChannelId": "existing-value",
  "timezone": "Europe/Berlin",
  "dailyCronTime": "09:00",
  "lastPostedGuid": "existing-value",
  "userPreferences": {},
  "newsStats": {
    "totalPosted": 0,
    "reactionStats": {},
    "sourceStats": {},
    "categoryStats": {}
  }
}
```

### 4. Commands neu deployen

```bash
node deploy-commands.js
```

### 5. Bot neu starten

```bash
# Normal
pm2 restart simracing-bot

# Docker
docker-compose restart
```

## Docker-Spezifische Setup-Schritte

### 1. Image bauen

```bash
docker-compose build
```

### 2. Container starten

```bash
docker-compose up -d
```

### 3. Logs verfolgen

```bash
docker-compose logs -f
```

### 4. Container stoppen

```bash
docker-compose down
```

### 5. Container neu starten (bei Code-Änderungen)

```bash
docker-compose down
docker-compose up -d --build
```

## Produktion Best Practices

### 1. Process Manager verwenden (nicht Docker)

Mit PM2:
```bash
npm install -g pm2
pm2 start index.js --name simracing-bot
pm2 save
pm2 startup
```

### 2. Logging einrichten

Erstelle `logs` Verzeichnis:
```bash
mkdir logs
```

Mit PM2:
```bash
pm2 start index.js --name simracing-bot --log logs/bot.log --error logs/error.log
```

### 3. Auto-Restart bei System-Neustart

**PM2:**
```bash
pm2 startup
pm2 save
```

**Docker:**
Bereits konfiguriert via `restart: unless-stopped`

### 4. Monitoring

**PM2:**
```bash
pm2 monit
```

**Docker:**
```bash
docker stats simracing-bot
```

## Erweiterte Konfiguration

### RSS Feeds anpassen

In `index.js`, Zeile 77:
```javascript
const feedUrls = [
    'https://www.bsimracing.com/feed/',
    'https://www.racedepartment.com/news/archive.rss',
    'https://traxion.gg/feed/',
    'https://www.iracing.com/feed/',
    'https://studio-397.com/feed/',
    // Füge hier weitere RSS Feeds hinzu
];
```

### Verfügbare Spiele anpassen

In `config.json`:
```json
{
  "availableGames": [
    "iRacing",
    "Assetto Corsa Competizione",
    "Eigenes Spiel hier"
  ]
}
```

### Kategorien anpassen

In `config.json`:
```json
{
  "newsCategories": {
    "update": ["update", "patch", "hotfix"],
    "eigene_kategorie": ["keyword1", "keyword2"]
  }
}
```

## Checkliste für die Inbetriebnahme

- [ ] Node.js 16+ installiert
- [ ] Repository geklont
- [ ] `.env` Datei erstellt (`cp .env.example .env`)
- [ ] `.env` Datei mit korrekten Discord-Credentials ausgefüllt
- [ ] `npm install` ausgeführt
- [ ] `node deploy-commands.js` ausgeführt
- [ ] Bot in Discord-Server eingeladen (mit korrekten Permissions)
- [ ] Bot gestartet (`node index.js` oder `docker-compose up -d`)
- [ ] `/setchannel` ausgeführt
- [ ] Optional: `/zeitzone` und `/cron-zeit` konfiguriert
- [ ] `/jetzt-news` getestet
- [ ] `/favoriten` für Nutzer konfiguriert

## Support & Weitere Hilfe

Bei Problemen:
1. Logs überprüfen
2. README.md durchlesen
3. SETUP.md (diese Datei) konsultieren
4. Config-Datei validieren: https://jsonlint.com/

## Nützliche Commands

```bash
# Dependencies installieren
npm install

# Commands deployen
node deploy-commands.js

# Bot starten
node index.js

# Mit Docker
docker-compose up -d
docker-compose logs -f
docker-compose restart
docker-compose down

# Mit PM2
pm2 start index.js --name simracing-bot
pm2 logs simracing-bot
pm2 restart simracing-bot
pm2 stop simracing-bot
pm2 delete simracing-bot

# Config-Datei prüfen
cat config.json | python -m json.tool  # Python
cat config.json | jq .                 # jq
```
