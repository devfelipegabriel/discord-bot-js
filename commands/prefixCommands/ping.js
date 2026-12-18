module.exports = {
    name: "ping",
    description: "Responde com pong",
    category: "Informações",
    execute(message, args){
        message.reply(`🏓 Pong!\n🌐 Latência: ${message.client.ws.ping}ms`);
    }
};