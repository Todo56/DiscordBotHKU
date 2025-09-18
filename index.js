const config = require('./config.production.json');
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('sendmessage')
    .setDescription('Sends a predefined message.')
    .addStringOption((opt) =>
      opt
        .setName('template')
        .setDescription('Choose a message to send')
        .setRequired(true)
        .addChoices(
          { name: 'Rules', value: 'rules' },
          { name: 'Links', value: 'links' },
          { name: 'Application Details', value: 'applydetails' },
          { name: 'Contact Form', value: 'contact' },
          { name: 'English Requirements', value: 'englishrequirements' }
        )
    )
    .toJSON(),
];

const rest = new REST({ version: '10' }).setToken(config.token);

async function main() {
  const guildId = config.guildId;
  const appId = config.appId;

  await rest.put(
    Routes.applicationGuildCommands(appId, guildId),
    { body: commands }
  );

  console.log('Registered guild commands.');
}
main().catch(console.error);




const { Client, GatewayIntentBits, Events, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
let messages = {};
fs.readdir('./messages', {}, function(err, files){
    files.forEach((file)=>{
        messages[file.split('.')[0]] = fs.readFileSync('./messages/' + file);
    });
    
});
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

client.once('clientReady', (c) => {
  console.log(`Logged in as ${c.user.id}`);
});
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'sendmessage') return;

  const key = interaction.options.getString('template', true);
  const content = messages[key].toString();

  if (!content) {
    return interaction.reply({
      content: 'Unknown template.',
      ephemeral: true,
    });
  }

  const member = await interaction.guild.members.fetch(interaction.user.id);
  const isAdmin = member.permissions.has(PermissionFlagsBits.Administrator);
  if (!isAdmin) {
    return interaction.reply({
      content: 'Admins only.',
      ephemeral: true,
    });
  }

  await interaction.reply({ content });
});


client.login(config.token);