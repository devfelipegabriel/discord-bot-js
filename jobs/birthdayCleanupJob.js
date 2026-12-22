const cron = require("node-cron");

const {
    cleanupExpiredChannels
} = require("../services/birthdayService");

function startBirthdayCleanupJob(client) {
    let running = false;

    async function run() {
        if (running) return;

        running = true;

        try {
            await cleanupExpiredChannels(client);
        } catch (error) {
            console.error("Erro no Birthday Cleanup Job:", error);
        } finally {
            running = false;
        }
    }

    cron.schedule("0 * * * *", run, {
        timezone: "America/Sao_Paulo"
    });

    run();

    console.log("Birthday Cleanup Job iniciado!");
}

module.exports = {
    startBirthdayCleanupJob
};