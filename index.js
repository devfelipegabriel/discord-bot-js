require("dotenv").config();

const { Client, Collection, GatewayIntentBits } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.MessageContent
    ]
});

client.commands = new Collection();
client.slashCommands = new Collection();

const prefixCommandsPath = path.join(
    __dirname, "commands", "prefixCommands"
);

const prefixFiles = fs.readdirSync(prefixCommandsPath)
    .filter(file => file.endsWith(".js"));

for (const file of prefixFiles) {
    const command = require(path.join(prefixCommandsPath, file));

    if (command.name && command.execute) {
        client.commands.set(command.name, command);
    }
}

console.log(`${client.commands.size} Prefix Commands carregados!`);

const slashCommandsPath = path.join(
    __dirname, "commands", "slashCommands"
);

const slashFiles = fs.readdirSync(slashCommandsPath)
    .filter(file => file.endsWith(".js"));

for (const file of slashFiles) {
    const command = require(path.join(slashCommandsPath, file));

    if (command.data && command.execute) {
        client.slashCommands.set(command.data.name, command);
    }
}

console.log(`${client.slashCommands.size} Slash Commands carregados!`);

const eventsPath = path.join(__dirname, "events");

const eventFiles = fs.readdirSync(eventsPath)
    .filter(file => file.endsWith(".js"));

for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));

    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
}

console.log(`${eventFiles.length} arquivos de eventos carregados!`);

const pool = require("./database/connection");

pool.query("SELECT NOW()")
    .then(() => {
        console.log("PostgreSQL conectado com sucesso!");
    })
    .catch(error => {
        console.error("Erro na conexão:", error.message);
    });
    
client.login(process.env.TOKEN);