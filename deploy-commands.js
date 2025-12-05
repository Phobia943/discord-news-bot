require('dotenv').config();
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
const { SlashCommandBuilder } = require('@discordjs/builders');

const commands = [
    // Admin Commands
    new SlashCommandBuilder()
        .setName('setchannel')
        .setDescription('Legt den Kanal für die täglichen Sim-Racing-Nachrichten fest.')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Der Kanal, in dem die Nachrichten gepostet werden sollen.')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('zeitzone')
        .setDescription('[Admin] Setzt die Zeitzone für den täglichen News-Post.')
        .addStringOption(option =>
            option.setName('zeitzone')
                .setDescription('Zeitzone (z.B. Europe/Berlin, America/New_York, Asia/Tokyo)')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('cron-zeit')
        .setDescription('[Admin] Setzt die Uhrzeit für den täglichen automatischen News-Post.')
        .addStringOption(option =>
            option.setName('zeit')
                .setDescription('Zeit im Format HH:MM (z.B. 09:00)')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('setup-roles')
        .setDescription('[Admin] Erstellt das Rollen-Auswahl-Menü im aktuellen Kanal.'),

    // News Commands
    new SlashCommandBuilder()
        .setName('jetzt-news')
        .setDescription('Holt sofort die neuesten Sim-Racing-Nachrichten.'),

    new SlashCommandBuilder()
        .setName('news-uebersicht')
        .setDescription('Zeigt die Top 5 News der letzten 24 Stunden.'),

    // Personalization Commands
    new SlashCommandBuilder()
        .setName('favoriten')
        .setDescription('Setze deine Lieblingsspiele für personalisierte News.'),

    new SlashCommandBuilder()
        .setName('benachrichtigungen')
        .setDescription('Aktiviere oder deaktiviere Benachrichtigungen für deine Favoriten.')
        .addBooleanOption(option =>
            option.setName('aktivieren')
                .setDescription('Benachrichtigungen aktivieren (true) oder deaktivieren (false)')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('meine-einstellungen')
        .setDescription('Zeigt deine aktuellen Einstellungen und Präferenzen.'),

    // Statistics & Info Commands
    new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Zeigt Statistiken über gepostete News, Quellen und Kategorien.'),

    new SlashCommandBuilder()
        .setName('hilfe')
        .setDescription('Zeigt eine Hilfe mit allen verfügbaren Befehlen an.'),
].map(command => command.toJSON());

const rest = new REST({ version: '9' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('Started refreshing application (/) commands.');
        console.log(`Deploying ${commands.length} commands...`);

        // List all commands being deployed
        commands.forEach((cmd, index) => {
            console.log(`  ${index + 1}. /${cmd.name} - ${cmd.description}`);
        });

        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands },
        );

        console.log('Successfully reloaded application (/) commands.');
        console.log('Commands are now available in your Discord server!');
    } catch (error) {
        console.error('Error deploying commands:', error);
    }
})();
