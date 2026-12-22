const cron = require("node-cron");

const {
    celebrateBirthdays
} = require("../services/birthdayService");

function startBirthdayJob(client) {
    let running = false;

    async function run() {
        if (running) return;

        running = true;

        try {
            await celebrateBirthdays(client);
        } catch (error) {
            console.error("Erro no Birthday Job:", error);
        } finally {
            running = false;
        }
    }

    cron.schedule("0 0 * * *", run, {
        timezone: "America/Sao_Paulo"
    });

    run();

    console.log("Birthday Job iniciado!");
}

module.exports = {
    startBirthdayJob
};