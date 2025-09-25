const config = require('./config.production.json');
const { Client, GatewayIntentBits, Events, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { registerCommands, createCache } = require("./utils");
let messages;

registerCommands().then(messagesArray => {
    messages = messagesArray;
});
//createCache().then(() => {
//
//});

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

client.once('clientReady', (c) => {
    console.log(`Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const isAdmin = member.permissions.has(PermissionFlagsBits.Administrator);
    if (!isAdmin) {
        return interaction.reply({
            content: 'Admins only.',
            ephemeral: true,
        });
    }

    let content;
    switch (interaction.commandName) {
        case 'sendmessage':
            let key = interaction.options.getString('template', true);
            content = messages[key];
            if (!content) {
                return interaction.reply({
                    content: 'Unknown template.',
                    ephemeral: true,
                });
            }
            await interaction.reply({ content: 'Sending...', flags: MessageFlags.Ephemeral });
            await interaction.channel.send({ content });
            break;
        case 'say':
            content = interaction.options.getString('content', true)
            await interaction.reply({ content: 'Sending...', flags: MessageFlags.Ephemeral });
            await interaction.channel.send({ content });
            break;
        default:
            return;
    }
});


client.login(config.token);