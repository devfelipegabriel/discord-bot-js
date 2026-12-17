const {EmbedBuilder, userMention, Client, User, ClientUser} = require("discord.js");

module.exports = {
    name: "userinfo",
    description: "Exibe as informações de um usuario especifico",
    category: "Informações",
    usage: "666userinfo <usuário>",
    async execute(message, args, client){
        const usuario = message.mentions.users.first() || message.author;
        var id = usuario.id;
        var fetch = await(client.users.fetch(id));

        const embed = new EmbedBuilder()
        .setColor(0x800020)
        .setTitle(`Informacoes de ${usuario}`)
        .setDescription(`O usuario ${usuario} teve sua conta criada em: ${usuario.createdAt}\n`);

        message.reply({ embeds: [embed] });
    }
};