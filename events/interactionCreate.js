const { Events, MessageFlags } = require("discord.js");

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction, client) {
        if (!interaction.isChatInputCommand()) return;

        const command = client.slashCommands.get(
            interaction.commandName
        );

        if (!command) return;

        try {
            await command.execute(interaction, client);
        } catch (error) {
            console.error(error);

            const response = {
                content: "Ocorreu um erro ao executar este comando.",
                flags: MessageFlags.Ephemeral
            };

            if (interaction.deferred && !interaction.replied) {
                await interaction.editReply({
                    content: response.content
                });
            } else if (interaction.replied) {
                await interaction.followUp(response);
            } else {
                await interaction.reply(response);
            }
        }
    }
};