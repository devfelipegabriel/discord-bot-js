const pool = require("../database/connection");

async function saveBirthday(userId, guildId, day, month) {
    const query = `
        INSERT INTO birthdays (
            user_id,
            guild_id,
            birth_day,
            birth_month
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, guild_id)
        DO UPDATE SET
            birth_day = EXCLUDED.birth_day,
            birth_month = EXCLUDED.birth_month,
            updated_at = NOW()
        RETURNING *;
    `;

    const result = await pool.query(query, [
        userId,
        guildId,
        day,
        month
    ]);

    return result.rows[0];
}

module.exports = {
    saveBirthday
};