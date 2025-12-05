require('dotenv').config();
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
const { SlashCommandBuilder } = require('@discordjs/builders');

const commands = [
    // Admin Commands
    new SlashCommandBuilder()
        .setName('setchannel')
        .setDescription('Sets the channel for daily Sim Racing news.')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('The channel where news will be posted.')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('zeitzone') // Renamed to 'timezone' for consistency
        .setDescription('[Admin] Sets the timezone for daily news posts.')
        .addStringOption(option =>
            option.setName('timezone')
                .setDescription('Timezone (e.g., Europe/Berlin, America/New_York, Asia/Tokyo)')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('cron-zeit') // Renamed to 'cron-time' for consistency
        .setDescription('[Admin] Sets the time for daily automatic news posts.')
        .addStringOption(option =>
            option.setName('time')
                .setDescription('Time in HH:MM format (e.g., 09:00)')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('setup-roles')
        .setDescription('[Admin] Sets up the role selection menu in the current channel.'),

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
