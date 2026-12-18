const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { commandUsage } = require("../../utils/commandUsage");
const { getUserId } = require("../../utils/getUserId");

module.exports = {
    name: "unban",
    description: "Desbane um usuário do servidor",
    category: "Moderação",
    usage: "666unban <usuário ou ID> [motivo]",

    async execute(message, args, client) {

        if (!message.guild) return;

        if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply(
                "Você não possui permissão para utilizar este comando."
            );
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply(
                "Não possuo permissão para desbanir usuários."
            );
        }

        if (args.length < 1) {
            return commandUsage(message, module.exports);
        }

        const id = getUserId(args[0]);
        const motivo = args.slice(1).join(" ") || "Não informado";

        if (!id) {
            return commandUsage(message, module.exports);
        }

        try {

            const banimento = await message.guild.bans.fetch({
                user: id,
                force: true
            });

            const usuario = banimento.user;

            await message.guild.bans.remove(id, motivo);

            const embed = new EmbedBuilder()
                .setColor(0x800020)
                .setTitle("Usuário desbanido")
                .setThumbnail(usuario.displayAvatarURL())
                .addFields(
                    {
                        name: "Usuário",
                        value: `${usuario} (${usuario.username})`,
                        inline: true
                    },
                    {
                        name: "Moderador",
                        value: `${message.author}`,
                        inline: true
                    },
                    {
                        name: "ID",
                        value: usuario.id,
                        inline: false
                    },
                    {
                        name: "Motivo",
                        value: motivo,
                        inline: false
                    }
                )
                .setFooter({
                    text: `Solicitado por ${message.author.username}`
                })
                .setTimestamp();

            await message.reply({ embeds: [embed] });

        } catch (error) {

            if (error.code === 10026) {
                return message.reply(
                    "Este usuário não está banido do servidor."
                );
            }

            console.error(error);

            return message.reply(
                "Ocorreu um erro ao tentar desbanir o usuário."
            );
        }
    }
};