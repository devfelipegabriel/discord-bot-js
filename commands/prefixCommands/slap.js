const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "slap",
    description: "Dê um tapa em um usuário mencionado ou o próprio usuário",
    category: "Diversão",
    usage: "666slap <usuário>",

    async execute(message, args) {

        const usuario = message.mentions.users.first() || message.author;


        try {
            const response = await fetch("https://nekos.best/api/v2/slap");

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            const gif = data.results[0].url;

            if (usuario.id === message.author.id) {
                const embed = new EmbedBuilder()
                    .setColor(0x800020)
                    .setTitle(`😤 ${message.author.username} se deu um tapa (?????)`)
                    .setImage(gif)
                    .setFooter({
                        text: `Solicitado por ${message.author.username}`
                    })
                    .setTimestamp();
                    await message.reply({ embeds: [embed] });
            } else {
                const embed = new EmbedBuilder()
                    .setColor(0x800020)
                    .setTitle(`😤 ${message.author.username} tapeou ${usuario.username}!`)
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