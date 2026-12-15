
const { shard1, shard2, shard3 } = require("./connection");

// Semua koneksi database
const allShards = [shard1, shard2, shard3];

// Jumlah shard dapat diatur melalui environment variable
const requestedCount = Number.parseInt(
    process.env.SHARD_COUNT || "3",
    10
);

// Validasi jumlah shard: hanya 1 sampai 3
const shardCount =
    Number.isInteger(requestedCount) &&
    requestedCount >= 1 &&
    requestedCount <= 3
        ? requestedCount
        : 3;

// Gunakan shard sesuai jumlah konfigurasi
const shards = allShards.slice(0, shardCount);

// Menentukan shard berdasarkan ID
function getShard(id) {
    const shardIndex = id % shardCount;
    return shards[shardIndex];
}

// Mendapatkan nama shard
function getShardName(id) {
    const shardIndex = id % shardCount;
    return `Shard ${shardIndex + 1}`;
}

module.exports = {
    shards,
    getShard,
    getShardName,
    shardCount
};
