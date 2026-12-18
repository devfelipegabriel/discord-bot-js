const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { commandUsage } = require("../../utils/commandUsage");
const { parseDuration } = require("../../utils/parseDuration");
const { getUserId } = require("../../utils/getUserId");

module.exports = {
    name: "mute",
    description: "Silencia temporariamente um membro do servidor",
    category: "Moderação",
    usage: "666mute <usuário ou ID> <tempo: s/min/h/d/w> [motivo]",

    async execute(message, args, client) {

        if (!message.guild) return;

        if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return message.reply("Você não possui permissão para utilizar este comando.");
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return message.reply("Não possuo permissão para silenciar usuários.");
        }

        if (args.length < 2) {
            return commandUsage(message, module.exports);
        }

        const id = getUserId(args[0]);
        const tempo = parseDuration(args[1]);
        const motivo = args.slice(2).join(" ") || "Não informado";

        const tempoMaximo = 28 * 24 * 60 * 60 * 1000;

        if (!id) {
            return commandUsage(message, module.exports);
        }

        if (!Number.isFinite(tempo) || tempo <= 0 || tempo > tempoMaximo) {
            return message.reply(
                "Informe uma duração válida, como `10s`, `10min`, `2h` ou `7d`. O limite é de 28 dias."
            );
        }

        if (id === message.author.id) {
            return message.reply("Você não pode mutar a si mesmo.");
        }

        if (id === client.user.id) {
            return message.reply("Você não pode me mutar.");
        }

        if (id === message.guild.ownerId) {
            return message.reply("Você não pode mutar o proprietário do servidor.");
        }

        try {

            const usuario = await message.guild.members.fetch({
                user: id,
                force: true
            });

            if (
                message.author.id !== message.guild.ownerId &&
                usuario.roles.highest.comparePositionTo(message.member.roles.highest) >= 0
            ) {
                return message.reply("Você não pode mutar este usuário.");
            }

            if (!usuario.moderatable) {
                return message.reply("Não possuo permissão para mutar este usuário.");
            }

            const usuarioMutado = await usuario.timeout(tempo, motivo);

            const embed = new EmbedBuilder()
                .setColor(0x800020)
                .setTitle("🔇 Usuário silenciado")
                .setThumbnail(usuarioMutado.displayAvatarURL())
                .addFields(
                    {
                        name: "Usuário",
                        value: `${usuarioMutado}`,
                        inline: true
                    },
                    {
                        name: "Moderador",
                        value: `${message.author}`,
                        inline: true
                    },
                    {
                        name: "Duração",
                        value: args[1],
                        inline: true
                    },
                    {
                        name: "ID",
                        value: usuarioMutado.id,
                        inline: false
                    },
                    {
                        name: "Motivo",
                        value: motivo
                    },
                    {
                        name: "Término da punição",
                        value: `<t:${Math.floor(usuarioMutado.communicationDisabledUntilTimestamp / 1000)}:R>`
                    }
                )
                .setFooter({
                    text: `Solicitado por ${message.author.username}`
                })
                .setTimestamp();

            await message.reply({ embeds: [embed] });

        } catch (error) {

            if (error.code === 10007) {
                return message.reply("Este usuário não foi encontrado no servidor.");
            }

            console.error(error);

            return message.reply("Ocorreu um erro ao tentar mutar o usuário.");
        }
    }
};