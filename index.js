const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  throw new Error("Missing DISCORD_TOKEN or DISCORD_CLIENT_ID environment variable");
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check whether the bot is online"),

  new SlashCommandBuilder()
    .setName("hello")
    .setDescription("Say hello to the bot"),

  new SlashCommandBuilder()
    .setName("info")
    .setDescription("Show bot information")
].map(command => command.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

async function start() {
  console.log("Registering slash commands...");

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Slash commands registered!");

  await client.login(TOKEN);
}

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
  console.log(`Bot ID: ${client.user.id}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "ping") {
    const latency = Math.round(client.ws.ping);

    await interaction.reply(`🏓 Pong! WebSocket latency: ${latency}ms`);
  }

  if (interaction.commandName === "hello") {
    await interaction.reply(`Hello, ${interaction.user}! 👋`);
  }

  if (interaction.commandName === "info") {
    await interaction.reply(
      `🤖 **Bot information**\n` +
      `Name: ${client.user.tag}\n` +
      `Servers: ${client.guilds.cache.size}\n` +
      `Node.js: ${process.version}`
    );
  }
});

start().catch(error => {
  console.error("Bot startup failed:", error);
  process.exit(1);
});
