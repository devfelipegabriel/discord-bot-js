const pool = require("../database/connection");

async function saveSettings(guildId, categoryId, roleId) {
    const result = await pool.query(
        `
        INSERT INTO birthday_settings (
            guild_id,
            category_id,
            role_id
        )
        VALUES ($1, $2, $3)
        ON CONFLICT (guild_id)
        DO UPDATE SET
            category_id = EXCLUDED.category_id,
            role_id = EXCLUDED.role_id
        RETURNING *;
        `,
        [guildId, categoryId, roleId]
    );

    return result.rows[0];
}

async function getSettings(guildId) {
    const result = await pool.query(
        `SELECT * FROM birthday_settings
         WHERE guild_id = $1`,
        [guildId]
    );

    return result.rows[0] || null;
}

module.exports = {
    saveSettings,
    getSettings
};