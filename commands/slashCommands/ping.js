const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Exibe a latência do bot"),

    async execute(interaction, client) {
        await interaction.reply(
            `🏓 Pong! ${client.ws.ping}ms`
        );
    }
};