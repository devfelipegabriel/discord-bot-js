const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags,
    InteractionContextType,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const {
    saveBirthday,
    getBirthday,
    deleteBirthday,
    getUpcomingBirthdays,
} = require("../../repositories/birthdayRepository");

const {
    saveSettings,
    getSettings
} = require("../../repositories/birthdaySettingsRepository");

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
        )

        .addSubcommand(subcommand =>
            subcommand
                .setName("consultar")
                .setDescription("Consulte seu aniversário cadastrado")
        )

        .addSubcommand(subcommand =>
            subcommand
                .setName("remover")
                .setDescription("Remova seu aniversário cadastrado")
        )

        .addSubcommand(subcommand =>
            subcommand
                .setName("proximos")
                .setDescription("Veja os próximos aniversariantes do servidor")
        )

        .addSubcommand(subcommand =>
    subcommand
        .setName("configurar")
        .setDescription("Configure o sistema de aniversários")
        .addChannelOption(option =>
            option
                .setName("categoria")
                .setDescription("Categoria dos canais de aniversário")
                .addChannelTypes(ChannelType.GuildCategory)
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("cargo")
                .setDescription("Cargo mencionado nas comemorações")
                .setRequired(true)
        )
),

    async execute(interaction) {
        if (!interaction.inGuild()) return;

        const subcommand = interaction.options.getSubcommand();
        const userId = interaction.user.id;
        const guildId = interaction.guildId;

        await interaction.deferReply({
            flags: MessageFlags.Ephemeral
        });

        switch (subcommand) {
            case "cadastrar": {
                const day = interaction.options.getInteger("dia");
                const month = interaction.options.getInteger("mes");

                const maxDays = new Date(2000, month, 0).getDate();

                if (day > maxDays) {
                    return interaction.editReply({
                        content: "❌ A data informada é inválida."
                    });
                }

                await saveBirthday(userId, guildId, day, month);

                const embed = new EmbedBuilder()
                    .setColor(0x5B2D8B)
                    .setTitle("🎂 Aniversário cadastrado/atualizado com sucesso!")
                    .setDescription(
                        `Seu aniversário foi salvo com sucesso!\n\n` +
                        `📅 **Data:** ${day} de ${months[month - 1]}\n\n` +
                        `Agora poderei comemorar essa data especial com você!`
                    )
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setTimestamp();

                return interaction.editReply({
                    embeds: [embed]
                });
            }

            case "consultar": {
                const birthday = await getBirthday(userId, guildId);

                if (!birthday) {
                    return interaction.editReply({
                        content: "❌ Você ainda não cadastrou seu aniversário."
                    });
                }

                const embed = new EmbedBuilder()
                    .setColor(0x5B2D8B)
                    .setTitle("🎂 Seu aniversário")
                    .setDescription(
                        `📅 **Data:** ${birthday.birth_day} de ` +
                        `${months[birthday.birth_month - 1]}`
                    )
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setTimestamp();

                return interaction.editReply({
                    embeds: [embed]
                });
            }

            case "remover": {
                const deleted = await deleteBirthday(userId, guildId);

                if (!deleted) {
                    return interaction.editReply({
                        content: "❌ Você não possui um aniversário cadastrado."
                    });
                }

                const embed = new EmbedBuilder()
                    .setColor(0x5B2D8B)
                    .setTitle("🗑️ Aniversário removido!")
                    .setDescription(
                        "Seu aniversário foi removido com sucesso."
                    )
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setTimestamp();

                return interaction.editReply({
                    embeds: [embed]
                });
            }

            case "proximos": {
            const birthdays = await getUpcomingBirthdays(guildId);

                if (!birthdays.length) {
                    return interaction.editReply({
                        content: "Nenhum aniversário cadastrado neste servidor."
                    });
                }

                const description = birthdays.map((birthday, index) => {
                    const days = birthday.days_remaining;

                    const date = `${birthday.birth_day} de ${
                        months[birthday.birth_month - 1]
                    }`;

                    let remaining;

                    if (days === 0) {
                        remaining = "🎉 Hoje!";
                    } else if (days === 1) {
                        remaining = "Amanhã!";
                    } else {
                        remaining = `Faltam ${days} dias`;
                    }

                    return (
                        `**${index + 1}.** <@${birthday.user_id}>\n` +
                        `📅 ${date} — ${remaining}`
                    );
                }).join("\n\n");

                const embed = new EmbedBuilder()
                    .setColor(0x5B2D8B)
                    .setTitle("🎂 Próximos aniversariantes")
                    .setDescription(description)
                    .setThumbnail(interaction.guild.iconURL())
                    .setFooter({
                        text: "Os próximos 10 aniversariantes do servidor"
                    })
                    .setTimestamp();

                return interaction.editReply({
                    embeds: [embed],
                    allowedMentions: { parse: [] }
                });
            }

            case "configurar": {

            if (!interaction.memberPermissions.has(
                PermissionFlagsBits.Administrator
            )) {
                return interaction.editReply({
                    content: "❌ Apenas administradores podem configurar o sistema."
                });
            }

            const category = interaction.options.getChannel("categoria");
            const role = interaction.options.getRole("cargo");

            if (role.id === guildId) {
                return interaction.editReply({
                    content: "❌ Não é permitido utilizar o cargo @everyone."
                });
            }

            const botMember = interaction.guild.members.me;

            const permissions = category.permissionsFor(botMember);

            if (!permissions?.has([
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ManageChannels,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.EmbedLinks
            ])) {
                return interaction.editReply({
                    content: "❌ Não possuo as permissões necessárias nessa categoria."
                });
            }

            if (!role.mentionable && !permissions.has(
                PermissionFlagsBits.MentionEveryone
            )) {
                return interaction.editReply({
                    content: "❌ Não possuo permissão para mencionar esse cargo."
                });
            }

            await saveSettings(
                guildId,
                category.id,
                role.id
            );

            const embed = new EmbedBuilder()
                .setColor(0x5B2D8B)
                .setTitle("⚙️ Sistema de aniversários configurado!")
                .setDescription(
                    "As configurações foram salvas com sucesso!"
                )
                .addFields(
                    {
                        name: "📁 Categoria",
                        value: `<#${category.id}>`,
                        inline: true
                    },
                    {
                        name: "🔔 Cargo",
                        value: `<@&${role.id}>`,
                        inline: true
                    }
                )
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp();

            return interaction.editReply({
                embeds: [embed],
                allowedMentions: { parse: [] }
            });
        }

        default:
            return interaction.editReply({
                content: "❌ Subcomando desconhecido."
            });
        }
    }
};