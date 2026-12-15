
const { shard1, shard2, shard3 } = require("./connection");

async function testConnection() {
    const shards = [
        { name: "Shard 1", db: shard1 },
        { name: "Shard 2", db: shard2 },
        { name: "Shard 3", db: shard3 }
    ];

    for (const shard of shards) {
        try {
            const result = await shard.db.query(
                "SELECT current_database() AS database"
            );

            console.log(
                `${shard.name} berhasil terhubung:`,
                result.rows[0].database
            );
        } catch (error) {
            console.log(`${shard.name} gagal:`, error.message);
        }
    }

    await Promise.all(shards.map(shard => shard.db.end()));
}

testConnection();
