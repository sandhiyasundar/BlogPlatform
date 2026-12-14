
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const db = require("../db");

router.post("/", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [username, email, hashedPassword],
            (err, result) => {
                if (err) {
                    return res.status(400).json({
                        message: "Registration failed. Email may already exist."
                    });
                }

                res.status(201).json({
                    message: "Registration successful!"
                });
            }
        );
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
