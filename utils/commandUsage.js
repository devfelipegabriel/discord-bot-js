const { EmbedBuilder } = require("discord.js");

function commandUsage(message, command) {

    const embed = new EmbedBuilder()
        .setColor(0x5B2D8B)
        .setTitle(`📖 Comando: 666${command.name}`)
        .setDescription(command.description || "Sem descrição")
        .addFields(
            {
                name: "Categoria",
                value: command.category || "Outros"
            },
            {
                name: "Como utilizar",
                value: `\`${command.usage || `666${command.name}`}\``
            }
        )
        .setFooter({
            text: "<> Obrigatório | [] Opcional"
        })
        .setTimestamp();

    return message.reply({ embeds: [embed] });
}

module.exports = { commandUsage };