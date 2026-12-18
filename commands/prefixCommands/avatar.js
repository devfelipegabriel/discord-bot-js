const {EmbedBuilder, userMention, Client, User, ClientUser} = require("discord.js");
module.exports = {
    name: "avatar",
    description: "Exibe o avatar de um usuário mencionado ou o avatar do próprio usuário",
    category: "Informações",
    usage: "666avatar <usuário>",
    execute(message, args){
        const usuario = message.mentions.users.first() || message.author;
        const embed = new EmbedBuilder()
        .setColor(0x800020)
        .setTitle(`Avatar de ${usuario.username}!`)
        .setImage(`${usuario.avatarURL({size: 2048})}`);
        message.reply({ embeds: [embed] });
    }
};