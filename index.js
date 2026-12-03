const {
  Client,
  Events,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID; // Optional: instant guild command sync when testing

if (!token || !clientId) {
  console.error('Missing required environment variables: DISCORD_TOKEN and CLIENT_ID');
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check bot latency and uptime'),
  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Repeat a message')
    .addStringOption((option) =>
      option
        .setName('text')
        .setDescription('Message to repeat')
        .setRequired(true)
    ),
].map((cmd) => cmd.toJSON());

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(token);

  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
      body: commands,
    });
    console.log(`Registered slash commands for guild ${guildId}`);
  } else {
    await rest.put(Routes.applicationCommands(clientId), {
      body: commands,
    });
    console.log('Registered global slash commands (may take up to 1 hour to appear everywhere)');
  }
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
  try {
    await registerCommands();
  } catch (err) {
    console.error('Failed to register commands:', err);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    const sent = await interaction.reply({ content: 'Pinging...', withResponse: true });
    const roundtrip =
      sent.resource?.message?.createdTimestamp
        ? sent.resource.message.createdTimestamp - interaction.createdTimestamp
        : Math.round(client.ws.ping);

    await interaction.editReply(
      `Pong! Gateway: ${Math.round(client.ws.ping)}ms | Roundtrip: ${roundtrip}ms`
    );
  } else if (interaction.commandName === 'say') {
    const text = interaction.options.getString('text', true);
    await interaction.reply(text);
  }
});

// Keep container logs clean and exit cleanly on platform stop signals
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down...');
  client.destroy();
  process.exit(0);
});

client.login(token);
