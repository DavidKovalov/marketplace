const express = require("express");
const router  = express.Router();
const db      = require("../config/db");
const jwt     = require("jsonwebtoken");
const { getUserById } = require("../controllers/usersController");

// Реєстрація
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const [exist] = await db.query("SELECT * FROM users WHERE email=?", [email]);
    if (exist.length > 0) return res.status(400).json({ message: "Користувач вже існує" });
    await db.query("INSERT INTO users (name, email, password, phone) VALUES (?,?,?,?)", [name, email, password, phone]);
    res.json({ message: "Користувач успішно зареєстрований" });
  } catch (error) {
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// Вхід
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await db.query("SELECT * FROM users WHERE email=? AND password=?", [email, password]);
    if (users.length === 0) return res.status(400).json({ message: "Невірний email або пароль" });
    const user  = users[0];
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || "secret", { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } });
  } catch (error) {
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// Пошук по email
router.get("/find-by-email", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: "Email обов'язковий" });
    const [users] = await db.query("SELECT id, name, email FROM users WHERE email = ?", [email]);
    if (users.length === 0) return res.status(404).json({ message: "Користувача не знайдено" });
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// Профіль продавця по ID
router.get("/:id", getUserById);

module.exports = router;