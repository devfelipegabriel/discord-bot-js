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
            updated_at = NOW(),
            deleted_at = NULL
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

async function getBirthday(userId, guildId) {
    const result = await pool.query(
        `SELECT * FROM birthdays
         WHERE user_id = $1 AND guild_id = $2 AND deleted_at IS NULL`,
        [userId, guildId]
    );

    return result.rows[0] || null;
}

async function deleteBirthday(userId, guildId) {
    const result = await pool.query(
        `UPDATE birthdays
         SET deleted_at = NOW(),
             updated_at = NOW()
         WHERE user_id = $1
         AND guild_id = $2
         AND deleted_at IS NULL`,
        [userId, guildId]
    );

    return result.rowCount > 0;
}

async function getUpcomingBirthdays(guildId, limit = 10) {
    const query = `
        WITH current_date_br AS (
            SELECT
                (NOW() AT TIME ZONE 'America/Sao_Paulo')::DATE AS today
        ),
        birthday_dates AS (
            SELECT
                b.*,
                c.today,
                MAKE_DATE(
                    EXTRACT(YEAR FROM c.today)::INT,
                    birth_month,
                    1
                ) + (birth_day - 1) AS birthday_this_year
            FROM birthdays b
            CROSS JOIN current_date_br c
            WHERE guild_id = $1
            AND deleted_at IS NULL
        ),
        upcoming AS (
            SELECT *,
                CASE
                    WHEN birthday_this_year >= today
                    THEN birthday_this_year
                    ELSE MAKE_DATE(
                        EXTRACT(YEAR FROM today)::INT + 1,
                        birth_month,
                        1
                    ) + (birth_day - 1)
                END AS next_birthday
            FROM birthday_dates
        )
        SELECT *,
            next_birthday - today AS days_remaining
        FROM upcoming
        ORDER BY days_remaining ASC, user_id ASC
        LIMIT $2;
    `;

    const result = await pool.query(query, [guildId, limit]);

    return result.rows;
}

async function getTodayBirthdays() {
    const result = await pool.query(`
        WITH current_day AS (
            SELECT
                (NOW() AT TIME ZONE 'America/Sao_Paulo')::DATE AS today
        )
        SELECT
            b.*,
            s.category_id,
            s.role_id,
            EXTRACT(YEAR FROM c.today)::INT AS celebration_year
        FROM birthdays b
        INNER JOIN birthday_settings s
            ON s.guild_id = b.guild_id
        CROSS JOIN current_day c
        WHERE b.deleted_at IS NULL
        AND s.enabled = TRUE
        AND MAKE_DATE(
            EXTRACT(YEAR FROM c.today)::INT,
            b.birth_month,
            1
        ) + (b.birth_day - 1) = c.today
        AND NOT EXISTS (
            SELECT 1
            FROM birthday_channels bc
            WHERE bc.birthday_id = b.id
            AND bc.celebration_year =
                EXTRACT(YEAR FROM c.today)::INT
        );
    `);

    return result.rows;
}

module.exports = {
    saveBirthday,
    getBirthday,
    deleteBirthday,
    getUpcomingBirthdays,
    getTodayBirthdays
};