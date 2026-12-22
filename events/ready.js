const { startBirthdayJob } = require("../jobs/birthdayJob");
module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    startBirthdayJob(client);
    console.log(`🤖 Bot conectado como ${client.user.tag}`);
  }
};