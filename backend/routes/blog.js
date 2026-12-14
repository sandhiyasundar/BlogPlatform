
const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all blogs
router.get("/", (req, res) => {
    db.query("SELECT * FROM blogs", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Create a blog
router.post("/", (req, res) => {
    const { user_id, title, content } = req.body;

    db.query(
        "INSERT INTO blogs (user_id, title, content) VALUES (?, ?, ?)",
        [user_id, title, content],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({
                message: "Blog created successfully!",
                id: result.insertId
            });
        }
    );
});

// Delete a blog
router.delete("/:id", (req, res) => {
    db.query(
        "DELETE FROM blogs WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: "Blog deleted successfully!" });
        }
    );
});

module.exports = router;
