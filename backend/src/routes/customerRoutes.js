
const express = require("express");
const router = express.Router();

const {
    getShard,
    getShardName,
    shards
} = require("../db/shardManager");

// Mengambil satu pelanggan (Single-Shard Query)
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID pelanggan tidak valid"
            });
        }

        const db = getShard(id);

        const result = await db.query(
            "SELECT * FROM customers WHERE customer_id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Pelanggan tidak ditemukan"
            });
        }

        res.json({
            shard: getShardName(id),
            data: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Mengambil seluruh pelanggan (Scatter-Gather Query)
router.get("/", async (req, res) => {
    try {
        const results = await Promise.all(
            shards.map((db, index) =>
                db.query("SELECT * FROM customers")
                    .then(result => ({
                        shard: `Shard ${index + 1}`,
                        data: result.rows
                    }))
            )
        );

        const customers = results.flatMap(item => item.data);

        res.json({
            total: customers.length,
            data: customers
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
