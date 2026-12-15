
const express = require("express");
const cors = require("cors");

const customerRoutes = require("./src/routes/customerRoutes");
const productRoutes = require("./src/routes/productRoutes");
const orderRoutes = require("./src/routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "GlowSkin Store API berjalan",
        status: "Online"
    });
});

app.use("/customers", customerRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`GlowSkin Store berjalan di http://localhost:${PORT}`);
});
