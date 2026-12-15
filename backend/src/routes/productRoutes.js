
const express = require("express");
const router = express.Router();

const {
    getShard,
    getShardName,
    shards
} = require("../db/shardManager");

// Mengambil satu produk dari shard berdasarkan product_id
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID produk tidak valid"
            });
        }

        const db = getShard(id);

        const result = await db.query(
            "SELECT * FROM products WHERE product_id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Produk tidak ditemukan"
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

// Mengambil seluruh produk (Scatter-Gather Query)
router.get("/", async (req, res) => {
    try {
        const results = await Promise.all(
            shards.map(db => db.query("SELECT * FROM products"))
        );

        const products = results.flatMap(result => result.rows);

        res.json({
            total: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
