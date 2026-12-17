module.exports = {
  name: 'messageCreate',
  execute(message, client) {
    if (message.author.bot) return;
    if (!message.content.startsWith('666')) return;

    const args = message.content.slice(3).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);
    if (!command) return;

    command.execute(message, args, client);
  }
};