
const { Pool } = require("pg");

const shard1 = new Pool({
    user: "glowskin",
    host: "localhost",
    database: "glowskin_db",
    password: "glow123",
    port: 5433
});

const shard2 = new Pool({
    user: "glowskin",
    host: "localhost",
    database: "glowskin_db",
    password: "glow123",
    port: 5434
});

const shard3 = new Pool({
    user: "glowskin",
    host: "localhost",
    database: "glowskin_db",
    password: "glow123",
    port: 5435
});

module.exports = {
    shard1,
    shard2,
    shard3
};
