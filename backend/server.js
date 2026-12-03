
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});


// Test API
app.get("/", (req, res) => {
    res.send("Smart Marketing Backend Running!");
});

// Get Coffee and Pepper Rates
app.get("/api/products", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM products"
        );

        res.json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Products fetch failed"
        });
    }
});


// ADD NEW PRODUCT API
app.post("/api/products", async (req, res) => {
    try {
        const { product_name, price, quantity_kg } = req.body;

        if (!product_name || price < 0 || quantity_kg < 0 ||
            !Number.isFinite(Number(price)) ||
            !Number.isFinite(Number(quantity_kg))) {
            return res.status(400).json({
                message: "Please enter valid product details"
            });
        }

        const [result] = await db.query(
            `INSERT INTO products
            (product_name, price, quantity_kg)
            VALUES (?, ?, ?)`,
            [product_name, Number(price), Number(quantity_kg)]
        );

        res.status(201).json({
            message: "Product added successfully",
            product_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Product adding failed"
        });
    }
});



 // DELETE PRODUCT API
app.delete("/api/products/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM products WHERE product_id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Product delete failed"
        });
    }
});



// Update Product Rate and Quantity
app.put("/api/products/:id", async (req, res) => {
    try {
        const { price, quantity_kg } = req.body;

        if (price < 0 || quantity_kg < 0) {
            return res.status(400).json({
                message: "Price and quantity cannot be negative"
            });
        }

        const [result] = await db.query(
            `UPDATE products
             SET price = ?, quantity_kg = ?
             WHERE product_id = ?`,
            [price, quantity_kg, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Update failed"
        });
    }
});


// ADD MARKET RATE API
app.post("/api/market-rates", async (req, res) => {
    try {
        const {
            product_id,
            location,
            min_price,
            max_price,
            market_price,
            source,
            rate_date
        } = req.body;

        if (
            !Number.isInteger(Number(product_id)) ||
            !location ||
            !Number.isFinite(Number(min_price)) ||
            !Number.isFinite(Number(max_price)) ||
            !Number.isFinite(Number(market_price)) ||
            Number(min_price) < 0 ||
            Number(max_price) < Number(min_price) ||
            Number(market_price) < 0 ||
            !source ||
            !rate_date
        ) {
            return res.status(400).json({
                message: "Please enter valid market rate details"
            });
        }

        const [result] = await db.query(
            `INSERT INTO market_rates
            (product_id, location, min_price, max_price,
             market_price, source, rate_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                Number(product_id),
                location,
                Number(min_price),
                Number(max_price),
                Number(market_price),
                source,
                rate_date
            ]
        );

        res.status(201).json({
            message: "Market rate added successfully",
            rate_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Market rate adding failed"
        });
    }
});


// GET MARKET RATES API
app.get("/api/market-rates", async (req, res) => {
    try {
        const { product_id, location, rate_date } = req.query;

        let sql = "SELECT * FROM market_rates WHERE 1=1";
        let values = [];

        if (product_id) {
            sql += " AND product_id = ?";
            values.push(Number(product_id));
        }

        if (location) {
            sql += " AND location LIKE ?";
            values.push(`%${location}%`);
        }

        if (rate_date) {
            sql += " AND rate_date = ?";
            values.push(rate_date);
        }

        sql += " ORDER BY rate_date DESC";

        const [rates] = await db.query(sql, values);

        res.json({
            message: "Market rates fetched successfully",
            total: rates.length,
            data: rates
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Market rates fetching failed"
        });
    }
});





// Start Server
async function startServer() {
    try {
        const connection = await db.getConnection();
        console.log("MySQL Connected Successfully!");
        connection.release();

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on http://localhost:5000");
        });

    } catch (error) {
        console.error("Database Connection Failed:", error.message);
    }
}

startServer();
