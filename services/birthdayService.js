const {
    ChannelType,
    EmbedBuilder
} = require("discord.js");

const {
    getTodayBirthdays
} = require("../repositories/birthdayRepository");

const {
    saveChannel,
    getExpiredChannels,
    markChannelAsDeleted
} = require("../repositories/birthdayChannelRepository");

async function celebrateBirthdays(client) {
    const birthdays = await getTodayBirthdays();

    for (const birthday of birthdays) {
        try {
            const guild = await client.guilds.fetch(
                birthday.guild_id
            );

            const member = await guild.members.fetch(
                birthday.user_id
            );

            const category = await guild.channels.fetch(
                birthday.category_id
            );

            const role = await guild.roles.fetch(
                birthday.role_id
            );

            if (!category || category.type !== ChannelType.GuildCategory) {
                continue;
            }

            if (!role || role.id === guild.id) continue;

            const channel = await guild.channels.create({
                name: `🎉・parabens-${member.user.username}`,
                type: ChannelType.GuildText,
                parent: category.id,
                reason: "Comemoração de aniversário"
            });

            try {
                await saveChannel(
                    birthday.id,
                    channel.id,
                    birthday.celebration_year
                );
            } catch (error) {
                await channel.delete().catch(console.error);
                throw error;
            }

            const embed = new EmbedBuilder()
                .setColor(0x5B2D8B)
                .setTitle(`🎉 Feliz aniversário, ${member.displayName}!`)
                .setDescription(
                    `Hoje é um dia muito especial!\n\n` +
                    `Desejamos que seu novo ciclo seja repleto de ` +
                    `felicidade, conquistas e momentos incríveis!\n\n` +
                    `🎂 Deixem suas felicitações neste canal!`
                )
                .setThumbnail(member.user.displayAvatarURL())
                .setFooter({
                    text: "Este canal será excluído após 24 horas."
                })
                .setTimestamp();

            await channel.send({
                content: `<@&${role.id}> <@${member.id}>`,
                embeds: [embed],
                allowedMentions: {
                    parse: [],
                    roles: [role.id],
                    users: [member.id]
                }
            });

            console.log(
                `Aniversário comemorado: ${member.user.username}`
            );

        } catch (error) {
            console.error(
                `Erro ao comemorar aniversário ${birthday.id}:`,
                error
            );
        }
    }
}

async function cleanupExpiredChannels(client) {
    const channels = await getExpiredChannels();

    for (const record of channels) {
        try {
            const channel = await client.channels.fetch(
                record.channel_id,
                { force: true }
            );

            if (channel) {
                await channel.delete(
                    "Canal de aniversário expirado"
                );
            }

            await markChannelAsDeleted(record.channel_id);

            console.log(
                `Canal de aniversário excluído: ${record.channel_id}`
            );

        } catch (error) {
            if (error.code === RESTJSONErrorCodes.UnknownChannel) {
                await markChannelAsDeleted(record.channel_id);
                continue;
            }

            console.error(
                `Erro ao excluir canal ${record.channel_id}:`,
                error
            );
        }
    }
}

module.exports = {
    celebrateBirthdays,
    cleanupExpiredChannels
};