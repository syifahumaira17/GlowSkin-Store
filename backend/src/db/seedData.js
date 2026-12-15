
const { getShard, shards } = require("./shardManager");
const { shard1, shard2, shard3 } = require("./connection");

const allShards = [shard1, shard2, shard3];

const customers = [
    [1, "Andi", "andi@gmail.com", "081234567801", "Bandung"],
    [2, "Bunga", "bunga@gmail.com", "081234567802", "Jakarta"],
    [3, "Citra", "citra@gmail.com", "081234567803", "Sukabumi"],
    [4, "Dinda", "dinda@gmail.com", "081234567804", "Bogor"],
    [5, "Eka", "eka@gmail.com", "081234567805", "Depok"],
    [6, "Farah", "farah@gmail.com", "081234567806", "Bekasi"],
    [7, "Gina", "gina@gmail.com", "081234567807", "Cianjur"],
    [8, "Hana", "hana@gmail.com", "081234567808", "Jakarta"],
    [9, "Intan", "intan@gmail.com", "081234567809", "Bandung"]
];

const products = [
    [1, "Glow Serum", "Serum", 85000, 30],
    [2, "Daily Moisturizer", "Moisturizer", 95000, 25],
    [3, "Gentle Facial Wash", "Facial Wash", 55000, 40],
    [4, "UV Shield Sunscreen", "Sunscreen", 75000, 35],
    [5, "Niacinamide Serum", "Serum", 90000, 20],
    [6, "Hydrating Cream", "Moisturizer", 88000, 28],
    [7, "Acne Facial Wash", "Facial Wash", 60000, 32],
    [8, "Daily Sunscreen", "Sunscreen", 70000, 45],
    [9, "Vitamin C Serum", "Serum", 100000, 18]
];

async function seedData() {
    try {
        // Bersihkan data lama pada semua database
        for (const db of allShards) {
            await db.query(
                "TRUNCATE TABLE orders, customers, products"
            );
        }

        // Masukkan pelanggan sesuai jumlah shard aktif
        for (const c of customers) {
            await getShard(c[0]).query(
                `INSERT INTO customers
                (customer_id, name, email, phone, address)
                VALUES ($1, $2, $3, $4, $5)`,
                c
            );
        }

        // Masukkan produk sesuai jumlah shard aktif
        for (const p of products) {
            await getShard(p[0]).query(
                `INSERT INTO products
                (product_id, name, category, price, stock)
                VALUES ($1, $2, $3, $4, $5)`,
                p
            );
        }

        console.log("Data lama berhasil dibersihkan.");
        console.log("Data pelanggan berhasil dimasukkan.");
        console.log("Data produk berhasil dimasukkan.");
        console.log(`Konfigurasi menggunakan ${shards.length} shard.`);
    } catch (error) {
        console.error("Gagal memasukkan data:", error.message);
    } finally {
        await Promise.all(allShards.map(shard => shard.end()));
    }
}

seedData();
