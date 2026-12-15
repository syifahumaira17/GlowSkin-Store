
const express = require("express");
const router = express.Router();

const { getShard, shards } = require("../db/shardManager");

// ========================================
// GET: Mengambil semua pesanan dari 3 shard
// ========================================
router.get("/", async (req, res) => {
    try {
        const results = await Promise.all(
            shards.map(db => db.query("SELECT * FROM orders"))
        );

        const orders = results.flatMap(result => result.rows);

        const totalRevenue = orders.reduce(
            (total, order) => total + Number(order.total_price),
            0
        );

        res.json({
            total_orders: orders.length,
            total_revenue: totalRevenue,
            data: orders
        });

    } catch (error) {
        res.status(500).json({
            message: "Gagal mengambil data pesanan",
            detail: error.message
        });
    }
});

// ========================================
// POST: Membuat pesanan menggunakan Saga
// ========================================
router.post("/", async (req, res) => {
    const { customer_id, product_id, quantity } = req.body;

    if (
        !Number.isInteger(customer_id) || customer_id <= 0 ||
        !Number.isInteger(product_id) || product_id <= 0 ||
        !Number.isInteger(quantity) || quantity <= 0
    ) {
        return res.status(400).json({
            message: "Data pesanan tidak valid"
        });
    }

    const customerDb = getShard(customer_id);
    const productDb = getShard(product_id);

    let stockReduced = false;
    let orderSaved = false;
    let productPrice;

    try {
        // Langkah 1: Periksa produk dan stok
        const productResult = await productDb.query(
            "SELECT * FROM products WHERE product_id = $1",
            [product_id]
        );

        if (productResult.rows.length === 0) {
            return res.status(404).json({
                message: "Produk tidak ditemukan"
            });
        }

        const product = productResult.rows[0];
        productPrice = Number(product.price);

        // Langkah 2: Pastikan pelanggan tersedia
        const customerResult = await customerDb.query(
            "SELECT * FROM customers WHERE customer_id = $1",
            [customer_id]
        );

        if (customerResult.rows.length === 0) {
            return res.status(404).json({
                message: "Pelanggan tidak ditemukan"
            });
        }

        // Langkah 3: Kurangi stok secara aman
        const stockResult = await productDb.query(
            `UPDATE products
             SET stock = stock - $1
             WHERE product_id = $2 AND stock >= $1
             RETURNING stock`,
            [quantity, product_id]
        );

        if (stockResult.rows.length === 0) {
            return res.status(400).json({
                message: "Stok produk tidak mencukupi"
            });
        }

        stockReduced = true;

        // Langkah 4: Buat ID pesanan
        const idResult = await customerDb.query(
            "SELECT COALESCE(MAX(order_id), 0) + 1 AS next_id FROM orders"
        );

        const orderId = Number(idResult.rows[0].next_id);
        const totalPrice = productPrice * quantity;

        // Langkah 5: Simpan pesanan di shard pelanggan
        await customerDb.query(
            `INSERT INTO orders
             (order_id, customer_id, product_id, quantity, total_price, status)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [orderId, customer_id, product_id, quantity, totalPrice, "Diproses"]
        );

        orderSaved = true;

        res.status(201).json({
            message: "Pesanan berhasil dibuat",
            transaction: "Saga",
            order: {
                order_id: orderId,
                customer_id,
                product_id,
                quantity,
                total_price: totalPrice,
                status: "Diproses"
            }
        });

    } catch (error) {
        // Langkah 6: Compensation jika penyimpanan pesanan gagal
        if (stockReduced && !orderSaved) {
            try {
                await productDb.query(
                    `UPDATE products
                     SET stock = stock + $1
                     WHERE product_id = $2`,
                    [quantity, product_id]
                );

                console.log("Compensation berhasil: stok dikembalikan.");

            } catch (compensationError) {
                console.error(
                    "Compensation gagal:",
                    compensationError.message
                );
            }
        }

        res.status(500).json({
            message: "Transaksi pesanan gagal",
            detail: error.message
        });
    }
});

module.exports = router;
