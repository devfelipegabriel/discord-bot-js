const { EmbedBuilder, GuildAuditLogs, GuildFeature, Guild } = require("discord.js");
module.exports={
    name: "info",
    description: "Exibe informações sobre o servidor",
    category: "Informações",
    usage: "666info",
    execute(message, args){
        const embed = new EmbedBuilder()
        .setColor(0x800020)
        .setTitle(`ℹ️ Informações do servidor ${message.guild.name}!`)
        .setDescription(`${message.guild.description || "Poxa, esse servidor não tem descrição 😔"}\n\n👥 Número de membros: ${message.guild.memberCount}`)
        .setFooter({ text: `Solicitado por ${message.author.username}` })
        .setTimestamp();
        message.reply({ embeds: [embed] });
    }

}