const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "kiss",
    description: "Beija um usuário mencionado ou o próprio usuário",
    category: "Diversão",
    usage: "666kiss <usuário>",

    async execute(message, args) {

        const usuario = message.mentions.users.first() || message.author;


        try {
            const response = await fetch("https://nekos.best/api/v2/kiss");

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            const gif = data.results[0].url;

            if (usuario.id === message.author.id) {
                const embed = new EmbedBuilder()
                    .setColor(0x800020)
                .setTitle(`💋 ${message.author.username} beijou o próprio reflexo no espelho, isso que é amor próprio!`)
                    .setImage(gif)
                    .setFooter({
                        text: `Solicitado por ${message.author.username}`
                    })
                    .setTimestamp();
                    await message.reply({ embeds: [embed] });
            } else {
                const embed = new EmbedBuilder()
                    .setColor(0x800020)
                    .setTitle(`💋 ${message.author.username} beijou ${usuario.username}!`)
                    .setImage(gif)
                    .setFooter({
                    text: `Solicitado por ${message.author.username}`
                })
                .setTimestamp();
                await message.reply({ embeds: [embed] });
                }
        } catch (error) {
            console.error(error);
            message.reply("Não foi possível carregar o GIF :(");
        }
    }
};