const fs = require('fs');
const { Client, GatewayIntentBits, EmbedBuilder, ChannelType, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');
const cron = require('node-cron');
const Parser = require('rss-parser');
const moment = require('moment-timezone');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers, // Required for role management
    ]
});

// --- Role Configuration ---
const ROLE_CONFIG = [
    {
        category: "🏎️ Simulations",
        roles: [
            { label: "iRacing", emoji: "🏎️" },
            { label: "ACC", emoji: "🏁" },
            { label: "Assetto Corsa", emoji: "🚗" },
            { label: "Rally / Dirt", emoji: "🌲" },
            { label: "F1", emoji: "🏎️" },
            { label: "Le Mans Ultimate", emoji: "⏱️" },
            { label: "BeamNG", emoji: "💥" },
            { label: "RaceRoom", emoji: "🏁" },
            { label: "Truck Sim", emoji: "🚛" }
        ]
    },
    {
        category: "⚙️ Hardware Setup",
        roles: [
            { label: "VR User", emoji: "🥽" },
            { label: "Triple Screen", emoji: "🖥️" },
            { label: "Ultrawide / Single", emoji: "📺" },
            { label: "Motion Rig", emoji: "🎢" },
            { label: "Haptics / Shaker", emoji: "🔊" },
            { label: "Aluminium Rig", emoji: "🔩" },
            { label: "DIY Rig", emoji: "🪵" }
        ]
    },
    {
        category: "🐻 Community & Skills",
        roles: [
            { label: "DIY Enthusiast", emoji: "🛠️" },
            { label: "Livery Designer", emoji: "🎨" },
            { label: "Content Creator", emoji: "📹" },
            { label: "Engineer", emoji: "🔧" }
        ]
    }
];

const parser = new Parser();
const CONFIG_PATH = './config.json';

// --- Configuration Management ---
let config = {
    newsChannelId: null,
    timezone: 'Europe/Berlin',
    dailyCronTime: '09:00',
    lastPostedGuid: null,
    userPreferences: {},
    newsStats: {
        totalPosted: 0,
        reactionStats: {},
        sourceStats: {},
        categoryStats: {}
    },
    availableGames: [
        "iRacing",
        "Assetto Corsa Competizione",
        "rFactor 2",
        "Automobilista 2",
        "RaceRoom Racing Experience",
        "Gran Turismo",
        "Forza Motorsport",
        "Le Mans Ultimate",
        "F1 23",
        "Project Cars"
    ],
    newsCategories: {
        "update": ["update", "patch", "hotfix", "bugfix"],
        "dlc": ["dlc", "content", "expansion", "add-on"],
        "release": ["release", "launched", "available now", "out now"],
        "announcement": ["announce", "announcement", "coming soon", "revealed"],
        "event": ["event", "tournament", "championship", "competition", "race"],
        "hardware": ["wheel", "pedal", "rig", "hardware", "peripheral"]
    }
};

/**
 * Loads configuration from file with validation
 */
function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_PATH)) {
            const fileConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
            config = { ...config, ...fileConfig };
            console.log(`[CONFIG] Configuration loaded successfully`);
            console.log(`[CONFIG] Timezone: ${config.timezone}`);
            console.log(`[CONFIG] Daily news time: ${config.dailyCronTime}`);

            // Validate timezone
            if (!moment.tz.zone(config.timezone)) {
                console.warn(`[CONFIG] Invalid timezone '${config.timezone}', falling back to 'Europe/Berlin'`);
                config.timezone = 'Europe/Berlin';
            }
        } else {
            console.warn('[CONFIG] No config.json found, using defaults');
        }
    } catch (error) {
        console.error('[CONFIG] Error loading configuration:', error);
    }
}

/**
 * Saves configuration to file
 */
function saveConfig() {
    try {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
        console.log('[CONFIG] Configuration saved successfully');
    } catch (error) {
        console.error('[CONFIG] Error saving configuration:', error);
    }
}

loadConfig();

// RSS Feed URLs
const feedUrls = [
    'https://www.bsimracing.com/feed/',
    'https://www.racedepartment.com/news/archive.rss',
    'https://traxion.gg/feed/',
    'https://www.iracing.com/feed/',
    'https://studio-397.com/feed/'
];

// --- Utility Functions ---

/**
 * Categorizes a news item based on its title and content
 * @param {Object} item - RSS feed item
 * @returns {string} - Category name
 */
function categorizeNews(item) {
    const text = (item.title + ' ' + (item.contentSnippet || '')).toLowerCase();

    for (const [category, keywords] of Object.entries(config.newsCategories)) {
        if (keywords.some(keyword => text.includes(keyword.toLowerCase()))) {
            return category;
        }
    }

    return 'general';
}

/**
 * Checks if a news item matches user's favorite games
 * @param {Object} item - RSS feed item
 * @param {Array} favoriteGames - User's favorite games
 * @returns {boolean} - True if matches
 */
function matchesFavoriteGames(item, favoriteGames) {
    if (!favoriteGames || favoriteGames.length === 0) return false;

    const text = (item.title + ' ' + (item.contentSnippet || '')).toLowerCase();
    return favoriteGames.some(game => text.includes(game.toLowerCase()));
}

/**
 * Gets all RSS feed items from configured sources
 * @returns {Array} - All feed items sorted by date
 */
async function getAllFeedItems() {
    console.log(`[RSS] Fetching news from ${feedUrls.length} RSS feeds...`);
    const promises = feedUrls.map(url => parser.parseURL(url).catch(err => {
        console.error(`[RSS] Failed to fetch feed: ${url} - ${err.message}`);
        return null;
    }));
    const feeds = (await Promise.all(promises)).filter(feed => feed !== null);

    let allItems = [];
    for (const feed of feeds) {
        if (feed && feed.items) {
            allItems.push(...feed.items);
        }
    }

    // Sort all items by date, newest first
    allItems.sort((a, b) => new Date(b.isoDate) - new Date(a.isoDate));
    console.log(`[RSS] Successfully fetched ${allItems.length} news items`);
    return allItems;
}

/**
 * Posts an article to a Discord channel with reactions
 * @param {Object} item - RSS feed item
 * @param {Object} channel - Discord channel
 * @param {Array} mentionUsers - Users to mention (optional)
 * @returns {boolean} - Success status
 */
async function postArticle(item, channel, mentionUsers = []) {
    try {
        console.log(`[POST] Posting article: "${item.title}"`);
        const description = (item.contentSnippet || item.content || '')
            .replace(/<[^>]*>?/gm, '')
            .substring(0, 1024);

        const category = categorizeNews(item);
        const source = item.link.split('/')[2];

        const newsEmbed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(item.title)
            .setURL(item.link)
            .setDescription(description)
            .addFields(
                { name: '📰 Source', value: source, inline: true },
                { name: '🏷️ Category', value: category.toUpperCase(), inline: true }
            )
            .setTimestamp(new Date(item.isoDate))
            .setFooter({ text: 'Simracing News Bot' });

        let content = '';
        if (mentionUsers.length > 0) {
            content = `🔔 ${mentionUsers.map(id => `<@${id}>`).join(', ')} - New news about your favorites!`;
        }

        const message = await channel.send({
            content: content || undefined,
            embeds: [newsEmbed]
        });

        // Add reaction emojis for voting
        await message.react('🔥');
        await message.react('👍');
        await message.react('👎');

        // Update stats
        config.lastPostedGuid = item.guid;
        config.newsStats.totalPosted++;
        config.newsStats.sourceStats[source] = (config.newsStats.sourceStats[source] || 0) + 1;
        config.newsStats.categoryStats[category] = (config.newsStats.categoryStats[category] || 0) + 1;
        saveConfig();

        console.log('[POST] Successfully posted article and updated stats');
        return true;
    } catch (error) {
        console.error('[POST] Error in postArticle:', error);
        return false;
    }
}

/**
 * Daily cron job to send relevant news
 */
async function sendRelevantNews(channel) {
    console.log('[CRON] Running daily relevance-based news job...');
    const allItems = await getAllFeedItems();
    if (allItems.length === 0) {
        console.log('[CRON] No news items found');
        return false;
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentItems = allItems.filter(item => new Date(item.isoDate) > twentyFourHoursAgo);

    if (recentItems.length === 0) {
        console.log('[CRON] No recent news found in the last 24 hours');
        return false;
    }

    // Find users to notify based on their preferences
    const usersToNotify = [];
    for (const [userId, prefs] of Object.entries(config.userPreferences)) {
        if (prefs.favoriteGames && prefs.favoriteGames.length > 0) {
            const matchingItem = recentItems.find(item => matchesFavoriteGames(item, prefs.favoriteGames));
            if (matchingItem) {
                usersToNotify.push(userId);
            }
        }
    }

    // Categorize items by priority
    const priorityKeywords = ['update', 'patch', 'dlc', 'release', 'announcement'];
    const priorityItems = recentItems.filter(item =>
        priorityKeywords.some(keyword => item.title.toLowerCase().includes(keyword))
    );

    const bestItem = priorityItems.length > 0 ? priorityItems[0] : recentItems[0];

    if (bestItem.guid === config.lastPostedGuid) {
        console.log('[CRON] Most relevant news was already posted. Skipping.');
        return false;
    }

    // Check if this news matches any user's favorites
    const relevantUsers = [];
    for (const [userId, prefs] of Object.entries(config.userPreferences)) {
        if (prefs.notifications && matchesFavoriteGames(bestItem, prefs.favoriteGames)) {
            relevantUsers.push(userId);
        }
    }

    return await postArticle(bestItem, channel, relevantUsers);
}

/**
 * Command to fetch next best unread news
 */
async function sendNextBestNews(channel, userId = null) {
    console.log('[COMMAND] Fetching next best news...');
    const allItems = await getAllFeedItems();
    if (allItems.length === 0) return false;

    // If user has preferences, prioritize their favorite games
    let nextBestItem = null;
    if (userId && config.userPreferences[userId]?.favoriteGames?.length > 0) {
        const userPrefs = config.userPreferences[userId];
        nextBestItem = allItems.find(item =>
            item.guid !== config.lastPostedGuid &&
            matchesFavoriteGames(item, userPrefs.favoriteGames)
        );
    }

    // Fallback to any unread article
    if (!nextBestItem) {
        nextBestItem = allItems.find(item => item.guid !== config.lastPostedGuid);
    }

    if (!nextBestItem) {
        console.log('[COMMAND] No new, unread articles found');
        return false;
    }

    return await postArticle(nextBestItem, channel);
}

/**
 * Gets top news from the last 24 hours
 */
async function getTopNews(limit = 5) {
    console.log(`[TOP-NEWS] Fetching top ${limit} news from last 24h...`);
    const allItems = await getAllFeedItems();
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentItems = allItems.filter(item => new Date(item.isoDate) > twentyFourHoursAgo);

    return recentItems.slice(0, limit);
}

// --- Bot Lifecycle ---
client.once('ready', () => {
    console.log(`✅ [BOT] Logged in as ${client.user.tag}!`);
    console.log(`[BOT] Bot ID: ${client.user.id}`);
    console.log(`[BOT] Server count: ${client.guilds.cache.size}`);

    // Convert configured time to cron format with timezone support
    const [hour, minute] = config.dailyCronTime.split(':');
    const cronExpression = `${minute} ${hour} * * *`;

    console.log(`[CRON] Scheduling daily news job at ${config.dailyCronTime} (${config.timezone})`);
    console.log(`[CRON] Cron expression: ${cronExpression}`);
    console.log(`[CRON] Current time in ${config.timezone}: ${moment.tz(config.timezone).format('YYYY-MM-DD HH:mm:ss')}`);

    cron.schedule(cronExpression, async () => {
        const now = moment.tz(config.timezone);
        console.log(`[CRON] Daily news job triggered at ${now.format('YYYY-MM-DD HH:mm:ss')} (${config.timezone})`);

        if (!config.newsChannelId) {
            console.log('[CRON] News channel not set. Skipping daily news.');
            return;
        }

        try {
            const channel = await client.channels.fetch(config.newsChannelId);
            if (channel) {
                await sendRelevantNews(channel);
            } else {
                console.error('[CRON] Could not fetch news channel');
            }
        } catch (error) {
            console.error('[CRON] Error in daily news job:', error);
        }
    }, {
        timezone: config.timezone
    });

    console.log('✅ [BOT] Bot is ready and cron job is scheduled!');
});

// --- Command Handler ---
client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand() && !interaction.isStringSelectMenu() && !interaction.isButton()) return;

    // Handle Button Interactions (Roles)
    if (interaction.isButton()) {
        const customId = interaction.customId;
        if (customId.startsWith('role_')) {
            await interaction.deferReply({ ephemeral: true });
            const roleId = customId.replace('role_', '');
            const role = interaction.guild.roles.cache.get(roleId);

            if (!role) {
                return interaction.editReply({ content: '❌ This role was not found (maybe deleted?).' });
            }

            const member = interaction.member;
            // Fetch member to ensure roles are up to date
            const fetchedMember = await interaction.guild.members.fetch(member.id);
            const hasRole = fetchedMember.roles.cache.has(roleId);

            try {
                if (hasRole) {
                    await fetchedMember.roles.remove(role);
                                    await interaction.editReply({ content: `➖ Role **${role.name}** removed.` });
                                } else {
                                    await fetchedMember.roles.add(role);
                                    await interaction.editReply({ content: `➕ Role **${role.name}** added!` });
                                }
                            } catch (error) {
                                console.error('[ROLES] Error changing role:', error);
                                await interaction.editReply({ content: '❌ Error: I do not have sufficient permissions to assign/remove this role. Please check my bot role position (I must be above the roles I manage).' });            }
        }
        return;
    }

    // Handle Select Menu Interactions
    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'favorite_games') {
            const userId = interaction.user.id;
            const selectedGames = interaction.values;

            if (!config.userPreferences[userId]) {
                config.userPreferences[userId] = {};
            }

            config.userPreferences[userId].favoriteGames = selectedGames;
            config.userPreferences[userId].notifications = true;
            saveConfig();

            await interaction.reply({
                content: `✅ Your favorite games have been saved: ${selectedGames.join(', ')}\n🔔 You will now receive notifications for news about these games!`,
                ephemeral: true
            });
        }
        return;
    }

    const { commandName } = interaction;

    try {
        // /setchannel - Set news channel
        if (commandName === 'setchannel') {
            const channel = interaction.options.getChannel('channel');
            if (!channel || channel.type !== ChannelType.GuildText) {
                return interaction.reply({ content: '❌ Please select a text channel.', ephemeral: true });
            }
            config.newsChannelId = channel.id;
            saveConfig();
            await interaction.reply({
                content: `✅ The channel for daily news has been set to <#${channel.id}>.`,
                ephemeral: true
            });
        }

        // /jetzt-news - Get next best news
        else if (commandName === 'jetzt-news') {
            await interaction.deferReply();
            const success = await sendNextBestNews(interaction.channel, interaction.user.id);
            if (success) {
                await interaction.editReply({ content: '✅ Here is the next unread news item:' });
            } else {
                await interaction.editReply({ content: '❌ I could not find any new, unread news items.' });
            }
        }

        // /news-uebersicht - Top 5 news from last 24h
        else if (commandName === 'news-uebersicht') {
            await interaction.deferReply();
            const topNews = await getTopNews(5);

            if (topNews.length === 0) {
                return interaction.editReply({ content: '❌ No news found in the last 24 hours.' });
            }

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('📰 Top News of the Last 24 Hours')
                .setDescription('Here are the latest Simracing News:')
                .setTimestamp();

            topNews.forEach((item, index) => {
                const category = categorizeNews(item);
                const source = item.link.split('/')[2];
                embed.addFields({
                    name: `${index + 1}. ${item.title}`,
                    value: `🏷️ ${category} | 📰 ${source}\n🔗 [Read Article](${item.link})`
                });
            });

            await interaction.editReply({ embeds: [embed] });
        }

        // /favoriten - Set favorite games
        else if (commandName === 'favoriten') {
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('favorite_games')
                .setPlaceholder('Select your favorite games')
                .setMinValues(1)
                .setMaxValues(Math.min(config.availableGames.length, 10))
                .addOptions(
                    config.availableGames.map(game => ({
                        label: game,
                        value: game,
                        description: `Notifications for ${game}`
                    }))
                );

            const row = new ActionRowBuilder().addComponents(selectMenu);

            const currentPrefs = config.userPreferences[interaction.user.id];
            let message = '🎮 Select your favorite games to receive personalized news:';
            if (currentPrefs?.favoriteGames?.length > 0) {
                message += `\n\n**Current Favorites:** ${currentPrefs.favoriteGames.join(', ')}`;
            }

            await interaction.reply({
                content: message,
                components: [row],
                ephemeral: true
            });
        }

        // /benachrichtigungen - Toggle notifications
        else if (commandName === 'benachrichtigungen') {
            const userId = interaction.user.id;
            const enable = interaction.options.getBoolean('aktivieren');

            if (!config.userPreferences[userId]) {
                config.userPreferences[userId] = { notifications: enable };
            } else {
                config.userPreferences[userId].notifications = enable;
            }
            saveConfig();

            const status = enable ? 'enabled ✅' : 'disabled ❌';
            await interaction.reply({
                content: `Notifications have been ${status}`,
                ephemeral: true
            });
        }

        // /stats - Show statistics
        else if (commandName === 'stats') {
            const stats = config.newsStats;
            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('📊 Bot Statistics')
                .addFields(
                    { name: '📰 Total Posted', value: stats.totalPosted.toString(), inline: true },
                    { name: '👥 Registered Users', value: Object.keys(config.userPreferences).length.toString(), inline: true },
                    { name: '⏰ Timezone', value: config.timezone, inline: true }
                )
                .setTimestamp();

            // Top sources
            const topSources = Object.entries(stats.sourceStats)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5);

            if (topSources.length > 0) {
                embed.addFields({
                    name: '📈 Top Sources',
                    value: topSources.map(([source, count]) => `${source}: ${count}`).join('\n')
                });
            }

            // Category distribution
            const categories = Object.entries(stats.categoryStats)
                .sort(([,a], [,b]) => b - a);

            if (categories.length > 0) {
                embed.addFields({
                    name: '🏷️ Categories',
                    value: categories.map(([cat, count]) => `${cat}: ${count}`).join('\n')
                });
            }

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        // /meine-einstellungen - Show user settings
        else if (commandName === 'meine-einstellungen') {
            const userId = interaction.user.id;
            const prefs = config.userPreferences[userId] || {};

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('⚙️ Your Settings')
                .addFields(
                    {
                        name: '🎮 Favorite Games',
                        value: prefs.favoriteGames?.length > 0 ? prefs.favoriteGames.join(', ') : 'None set',
                        inline: false
                    },
                    {
                        name: '🔔 Notifications',
                        value: prefs.notifications ? 'Enabled ✅' : 'Disabled ❌',
                        inline: true
                    }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        // /zeitzone - Set timezone (Command name is 'timezone' in deploy-commands.js)
        else if (commandName === 'zeitzone') {
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({
                    content: '❌ Only administrators can change the timezone.',
                    ephemeral: true
                });
            }

            const timezone = interaction.options.getString('timezone'); // Option name is 'timezone' now

            // Validate timezone
            if (!moment.tz.zone(timezone)) {
                return interaction.reply({
                    content: `❌ Invalid timezone: ${timezone}\nExamples: Europe/Berlin, America/New_York, Asia/Tokyo`,
                    ephemeral: true
                });
            }

            config.timezone = timezone;
            saveConfig();

            const currentTime = moment.tz(timezone).format('YYYY-MM-DD HH:mm:ss');
            await interaction.reply({
                content: `✅ Timezone has been set to **${timezone}**.\n⏰ Current time: ${currentTime}`,
                ephemeral: true
            });
        }

        // /cron-zeit - Set daily cron time (Command name is 'cron-time' in deploy-commands.js)
        else if (commandName === 'cron-zeit') {
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({
                    content: '❌ Only administrators can change the cron time.',
                    ephemeral: true
                });
            }

            const time = interaction.options.getString('time'); // Option name is 'time' now

            // Validate time format (HH:MM)
            if (!/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
                return interaction.reply({
                    content: '❌ Invalid time format. Please use HH:MM (e.g., 09:00)',
                    ephemeral: true
                });
            }

            config.dailyCronTime = time;
            saveConfig();

            await interaction.reply({
                content: `✅ Daily news time has been set to **${time}** (${config.timezone}).\n⚠️ Please restart the bot for the change to take effect.`,
                ephemeral: true
            });
        }

        // /setup-roles - Initialize role menu
        else if (commandName === 'setup-roles') {
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({
                    content: '❌ Only administrators can create this menu.',
                    ephemeral: true
                });
            }

            await interaction.reply({ content: '⏳ Setting up roles...', ephemeral: true });
            const guild = interaction.guild;
            const existingRoles = await guild.roles.fetch();

            // 1. Ensure roles exist and get their IDs
            for (const cat of ROLE_CONFIG) {
                for (const roleDef of cat.roles) {
                    let role = existingRoles.find(r => r.name.toLowerCase() === roleDef.label.toLowerCase());
                    if (!role) {
                        try {
                            role = await guild.roles.create({
                                name: roleDef.label,
                                color: 0x3498db, // Blue
                                reason: 'Bot Setup: Community Roles'
                            });
                        } catch (e) {
                            console.error(`[SETUP] Failed to create role ${roleDef.label}:`, e);
                        }
                    }
                    if (role) roleDef.id = role.id;
                }
            }

            // 2. Post menu
            const embed = new EmbedBuilder()
                .setTitle('Choose your Roles / Wähle deine Rollen')
                .setDescription('Click the buttons below to assign yourself roles. This helps others to know what you are driving!\n\nKlicke auf die Buttons, um dir Rollen zu geben. So sehen andere, was du fährst!')
                .setColor('#0099ff')
                .setFooter({ text: 'Grizzly Simgineering Bot' });

            await interaction.channel.send({ embeds: [embed] });

            for (const cat of ROLE_CONFIG) {
                const rows = [];
                let currentRow = new ActionRowBuilder();
                let count = 0;

                for (const roleDef of cat.roles) {
                    if (!roleDef.id) continue;

                    const btn = new ButtonBuilder()
                        .setCustomId(`role_${roleDef.id}`)
                        .setLabel(roleDef.label)
                        .setStyle(ButtonStyle.Secondary);

                    if (roleDef.emoji) btn.setEmoji(roleDef.emoji);

                    currentRow.addComponents(btn);
                    count++;

                    if (count % 5 === 0 || count === cat.roles.length) {
                        rows.push(currentRow);
                        currentRow = new ActionRowBuilder();
                    }
                }

                if (rows.length > 0) {
                    await interaction.channel.send({ content: `**${cat.category}**`, components: rows });
                }
            }

            await interaction.editReply({ content: '✅ Role menu has been created!' });
        }

        // /hilfe - Help command
        else if (commandName === 'hilfe') {
            const helpEmbed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('📖 Help & Commands')
                .setDescription('Here are all available commands for the Simracing News Bot:')
                .addFields(
                    {
                        name: '📰 News Commands',
                        value: '`/jetzt-news` - Get next unread news\n`/news-uebersicht` - Show top 5 news from last 24h',
                        inline: false
                    },
                    {
                        name: '🎮 Personalization',
                        value: '`/favoriten` - Set your favorite games\n`/benachrichtigungen` - Enable/Disable notifications\n`/meine-einstellungen` - Show your settings',
                        inline: false
                    },
                    {
                        name: '📊 Statistics & Info',
                        value: '`/stats` - Show bot statistics\n`/hilfe` - Show this help',
                        inline: false
                    },
                    {
                        name: '⚙️ Admin Commands',
                        value: '`/setchannel` - Set the news channel\n`/zeitzone` - Set the timezone\n`/cron-zeit` - Set the daily news time\n`/setup-roles` - Setup the self-assignable roles menu',
                        inline: false
                    }
                )
                .setFooter({ text: 'Simracing News Bot | Made with ❤️' })
                .setTimestamp();

            await interaction.reply({ embeds: [helpEmbed], ephemeral: true });
        }

    } catch (error) {
        console.error(`[ERROR] Error handling command '${commandName}':`, error);

        const errorMessage = '❌ An error occurred. Please try again later.';

        if (interaction.deferred) {
            await interaction.editReply({ content: errorMessage });
        } else if (!interaction.replied) {
            await interaction.reply({ content: errorMessage, ephemeral: true });
        }
    }
});

// --- Error Handling ---
client.on('error', error => {
    console.error('[BOT] Discord client error:', error);
});

process.on('unhandledRejection', error => {
    console.error('[PROCESS] Unhandled promise rejection:', error);
});

process.on('SIGINT', () => {
    console.log('\n[BOT] Shutting down gracefully...');
    saveConfig();
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n[BOT] Shutting down gracefully...');
    saveConfig();
    client.destroy();
    process.exit(0);
});

// --- Login ---
console.log('[BOT] Starting bot...');
client.login(process.env.DISCORD_TOKEN).catch(error => {
    console.error('[BOT] Failed to login:', error);
    process.exit(1);
});
