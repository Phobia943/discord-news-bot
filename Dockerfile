# Verwende ein offizielles Node.js-Laufzeit-Image als Basis
FROM node:24-alpine

# Erstelle und setze das Arbeitsverzeichnis im Container
WORKDIR /usr/src/app

# Kopiere die package.json und package-lock.json
COPY package*.json ./

# Installiere die App-Abhängigkeiten
RUN npm install

# Kopiere den Rest des App-Quellcodes
COPY . .

# Registriere die Slash-Befehle (wird nur beim Bauen des Images ausgeführt)
# Stellen Sie sicher, dass .env-Werte für den Build-Prozess nicht benötigt werden oder verwenden Sie Build-Args
# Für diesen Bot ist es besser, den Befehl manuell vor dem ersten Start auszuführen.
# RUN node deploy-commands.js

# Der Befehl, um den Bot zu starten, wenn der Container startet
CMD [ "node", "index.js" ]
