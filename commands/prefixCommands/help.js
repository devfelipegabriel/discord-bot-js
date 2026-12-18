const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "help",
    description: "Exibe uma lista com todos os comandos",
    category: "Informações",
    usage: "666help",

    execute(message, args) {

        const categorias = {};

        message.client.commands.forEach(cmd => {

            const categoria = cmd.category || "Outros";

            if (
                cmd.ownerOnly &&
                message.author.id !== process.env.OWNER_ID
            ) return;

            if (!categorias[categoria]) {
                categorias[categoria] = [];
            }

            categorias[categoria].push(
                `**666${cmd.name}**\n` +
                `${cmd.description || "Sem descrição"}\n` +
                `**Como utilizar:** \`${cmd.usage || `666${cmd.name}`}\``
            );
        });

        let descricao = "Confira abaixo todos os comandos disponíveis e como utilizá-los.\n\n";

        for (const categoria in categorias) {
            descricao += `## ${categoria}\n`;
            descricao += categorias[categoria].join("\n\n");
            descricao += "\n\n";
        }

        const embed = new EmbedBuilder()
            .setColor(0x5B2D8B)
            .setTitle("📖 Lista de Comandos")
            .setDescription(descricao)
            .setFooter({
                text: "<> Obrigatório | [] Opcional"
            })
            .setTimestamp();

        return message.reply({ embeds: [embed] });
    }
};