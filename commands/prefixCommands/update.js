const { REST, Routes } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

module.exports = {
    name: "update",
    description: "Atualiza os Slash Commands do bot",
    category: "Desenvolvedor",
    usage: "666update",
    ownerOnly: true,

    async execute(message, args, client) {
        if (message.author.id !== process.env.OWNER_ID) {
            return message.reply(
                "Você não possui permissão para utilizar este comando."
            );
        }

        if (!message.guild) return;

        const response = await message.reply(
            "⏳ Atualizando Slash Commands..."
        );

        try {
            const commands = [];
            const commandsPath = path.join(
                __dirname, "../slashCommands"
            );

            const files = fs.readdirSync(commandsPath)
                .filter(file => file.endsWith(".js"));

            for (const file of files) {
                const command = require(
                    path.join(commandsPath, file)
                );

                if (command.data && command.execute) {
                    commands.push(command.data.toJSON());
                }
            }

            const rest = new REST({ version: "10" })
                .setToken(process.env.TOKEN);

            await rest.put(
                Routes.applicationGuildCommands(
                    process.env.CLIENT_ID,
                    message.guild.id
                ),
                { body: commands }
            );

            await response.edit(
                `✅ ${commands.length} Slash Commands registrados com sucesso!`
            );

        } catch (error) {
            console.error(error);

            await response.edit(
                "❌ Erro ao atualizar os Slash Commands."
            );
        }
    }
};