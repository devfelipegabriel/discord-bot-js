function getUserId(argumento) {
    if (!argumento) return null;

    const id = argumento.replace(/[<@!>]/g, "");

    if (!/^\d{17,20}$/.test(id)) {
        return null;
    }

    return id;
}

module.exports = { getUserId };