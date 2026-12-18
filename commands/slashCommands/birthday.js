const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags,
    InteractionContextType
} = require("discord.js");

const {
    saveBirthday
} = require("../../repositories/birthdayRepository");

const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro"
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName("aniversario")
        .setDescription("Gerencie seu aniversário")
        .setContexts(InteractionContextType.Guild)
        .addSubcommand(subcommand =>
            subcommand
                .setName("cadastrar")
                .setDescription("Cadastre ou atualize seu aniversário")
                .addIntegerOption(option =>
                    option
                        .setName("dia")
                        .setDescription("Dia do seu aniversário")
                        .setRequired(true)
                        .setMinValue(1)
                        .setMaxValue(31)
                )
                .addIntegerOption(option =>
                    option
                        .setName("mes")
                        .setDescription("Mês do seu aniversário")
                        .setRequired(true)
                        .addChoices(
                            ...months.map((month, index) => ({
                                name: month,
                                value: index + 1
                            }))
                        )
                )
        ),

    async execute(interaction) {
        if (!interaction.inGuild()) return;

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === "cadastrar") {
            const day = interaction.options.getInteger("dia");
            const month = interaction.options.getInteger("mes");

            const maxDays = new Date(2000, month, 0).getDate();

            if (day > maxDays) {
                return interaction.reply({
                    content: "❌ A data informada é inválida.",
                    flags: MessageFlags.Ephemeral
                });
            }

            await interaction.deferReply({
                flags: MessageFlags.Ephemeral
            });

            await saveBirthday(
                interaction.user.id,
                interaction.guildId,
                day,
                month
            );

            const embed = new EmbedBuilder()
                .setColor(0x5B2D8B)
                .setTitle("🎂 Aniversário cadastrado!")
                .setDescription(
                    `Seu aniversário foi salvo com sucesso!\n\n` +
                    `📅 **Data:** ${day} de ${months[month - 1]}\n\n` +
                    `Agora poderei comemorar essa data especial com você!`
                )
                .setThumbnail(
                    interaction.user.displayAvatarURL()
                )
                .setTimestamp();

            await interaction.editReply({
                embeds: [embed]
            });
        }
    }
};