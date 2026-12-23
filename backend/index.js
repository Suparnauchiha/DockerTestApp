const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const url = process.env.DB_URL || "mongodb://admin:pass123@localhost:27017";
const dbName = "user_db";
const PORT = process.env.PORT || 3001;

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173", // Vite local dev server
      "http://localhost:5174", 
      "http://localhost:3000", // Docker / Nginx frontend
      "http://192.168.50.153:5174",
      "http://192.168.50.153:3000",
      "http://192.168.50.153",
    ],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let db;

async function startServer() {
  try {
    const client = await MongoClient.connect(url);
    console.log("✅ Connected to MongoDB");
    db = client.db(dbName);

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  }
}

app.get("/api/users", async (req, res) => {
  try {
    const users = await db.collection("users").find().toArray();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/users", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    const newUser = { name };
    await db.collection("users").insertOne(newUser);

    res.status(201).json(newUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/users/:name", async (req, res) => {
  try {
    const result = await db
      .collection("users")
      .deleteOne({ name: req.params.name });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

startServer();
