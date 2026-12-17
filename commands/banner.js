const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "banner",
    description: "Exibe o banner de um usuário mencionado ou do próprio usuário",
    category: "Informações",
    usage: "666banner <usuário>",

    async execute(message, args, client) {

        const usuario = message.mentions.users.first() || message.author;

        const user = await client.users.fetch(usuario.id, {
            force: true
        });

        const banner = user.bannerURL({
            size: 4096,
            forceStatic: false
        });

        if (banner) {
            const embed = new EmbedBuilder()
                .setColor(0x800020)
                .setTitle(`Banner de ${user.username}`)
                .setImage(banner);

            message.reply({ embeds: [embed] });
        } else {
            message.reply("Esse usuário não possui um banner para mostrar :(");
        }
    }
};