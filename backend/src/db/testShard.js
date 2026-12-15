
const { getShardName } = require("./shardManager");

console.log("=== PENGUJIAN PEMBAGIAN SHARD ===");

for (let id = 1; id <= 9; id++) {
    console.log(
        `ID ${id} masuk ke ${getShardName(id)}`
    );
}
