function parseDuration(duration) {

    if (!duration) return null;

    const match = duration.toLowerCase().match(/^(\d+)(s|min|m|h|d|w)$/);

    if (!match) return null;

    const value = Number(match[1]);
    const unit = match[2];

    const units = {
        s: 1000,
        m: 60 * 1000,
        min: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
        w: 7 * 24 * 60 * 60 * 1000
    };

    return value * units[unit];
}

module.exports = { parseDuration };