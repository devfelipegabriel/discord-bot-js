const pool = require("../database/connection");

async function saveChannel(birthdayId, channelId, year) {
    const result = await pool.query(`
        INSERT INTO birthday_channels (
            birthday_id,
            channel_id,
            celebration_year
        )
        VALUES ($1, $2, $3)
        RETURNING *;
    `, [birthdayId, channelId, year]);

    return result.rows[0];
}

async function getExpiredChannels() {
    const result = await pool.query(`
        SELECT *
        FROM birthday_channels
        WHERE expires_at <= NOW()
        AND deleted_at IS NULL;
    `);

    return result.rows;
}

async function markChannelAsDeleted(channelId) {
    await pool.query(`
        UPDATE birthday_channels
        SET deleted_at = NOW()
        WHERE channel_id = $1;
    `, [channelId]);
}

module.exports = {
    saveChannel,
    getExpiredChannels,
    markChannelAsDeleted
};