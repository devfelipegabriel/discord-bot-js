const {
    startBirthdayJob
} = require("../jobs/birthdayJob");

const {
    startBirthdayCleanupJob
} = require("../jobs/birthdayCleanupJob");

const { startBirthdayJob } = require("../jobs/birthdayJob");
module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    console.log(`🤖 Bot conectado como ${client.user.tag}`);
    startBirthdayCleanupJob(client);
    startBirthdayJob(client);
  }
};