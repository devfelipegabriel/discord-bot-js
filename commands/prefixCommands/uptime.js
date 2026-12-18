const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "uptime",
    description: "Mostra por quanto tempo o bot está online",
    category: "Informações",
    usage: "666uptime",

    execute(message, args){
        const temp = process.uptime();
        var uptimeFormatado = "";
        const dias = Math.floor(temp/86400);
        if (dias > 0)
        {
            uptimeFormatado += ` ${dias}d ·`;
        }
        const restod = temp % 86400;
        const horas = Math.floor(restod/3600);
        if (horas > 0)
        {
            uptimeFormatado += ` ${horas}h ·`;
        }
        const restoh = restod % 3600;
        const min = Math.floor(restoh/60);
        if (min > 0)
        {
            uptimeFormatado += ` ${min}m ·`;
        }
        const restom = restoh % 60;
        const seg = Math.floor(restom);
        if (seg > 0)
        {
            uptimeFormatado += ` ${seg}s`;
        }
        if (uptimeFormatado === "")
        {
            uptimeFormatado = "Alguns segundos..."
        }
        const embed = new EmbedBuilder()
        .setColor(0x800020)
        .setTitle("Quanto tempo o bot está online?")
        .setDescription(`Olá, eu sou o tinhoso e estou ativo há:\n⏱️\n **${uptimeFormatado}**`)
        .setThumbnail("https://cdn.discordapp.com/avatars/1453863735306490149/af735981c8586acd6e5a3c80c5e52531.webp?size=2048")
        .setFooter({ text: `Solicitado por ${message.author.username}` })
        .setTimestamp();
        message.reply({ embeds: [embed] });
    }
};