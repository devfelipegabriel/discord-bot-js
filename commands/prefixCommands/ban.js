const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { commandUsage } = require("../../utils/commandUsage");
const { getUserId } = require("../../utils/getUserId");

module.exports = {
    name: "ban",
    description: "Bane um usuário do servidor",
    category: "Moderação",
    usage: "666ban <usuário ou ID> [motivo]",

    async execute(message, args, client) {

        if (!message.guild) return;

        if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply("Você não possui permissão para utilizar este comando.");
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply("Não possuo permissão para banir usuários.");
        }

        if (args.length < 1) {
            return commandUsage(message, module.exports);
        }

        const id = getUserId(args[0]);
        const motivo = args.slice(1).join(" ") || "Não informado";

        if (!id) {
            return commandUsage(message, module.exports);
        }

        if (id === message.author.id) {
            return message.reply("Você não pode banir a si mesmo.");
        }

        if (id === client.user.id) {
            return message.reply("Você não pode me banir.");
        }

        if (id === message.guild.ownerId) {
            return message.reply("Você não pode banir o proprietário do servidor.");
        }

        try {

            const membro = await message.guild.members.fetch({
                user: id,
                force: true
            }).catch(error => {
                if (error.code === 10007) {
                    return null;
                }

                throw error;
            });

            const usuario = membro?.user || await client.users.fetch(id);

            if (membro) {

                if (
                    message.author.id !== message.guild.ownerId &&
                    membro.roles.highest.comparePositionTo(message.member.roles.highest) >= 0
                ) {
                    return message.reply("Você não pode banir este usuário.");
                }

                if (!membro.bannable) {
                    return message.reply("Não possuo permissão para banir este usuário.");
                }
            }

            await message.guild.members.ban(id, {
                reason: motivo
            });

            const embed = new EmbedBuilder()
                .setColor(0x800020)
                .setTitle("🔨 Usuário banido")
                .setThumbnail(usuario.displayAvatarURL())
                .addFields(
                    {
                        name: "Usuário",
                        value: `${usuario}`,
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

            if (error.code === 10013) {
                return message.reply("Não foi possível encontrar este usuário.");
            }

            console.error(error);

            return message.reply("Ocorreu um erro ao tentar banir o usuário.");
        }
    }
};