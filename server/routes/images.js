const express = require("express");
const router = express.Router();
const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "../upload");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `car_${Date.now()}${ext}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Нормалізуємо url з БД: витягуємо тільки ім'я файлу і робимо /upload/filename
function normalizeUrl(url) {
  if (!url) return null;
  // Якщо вже нормальний відносний шлях — повертаємо як є
  if (url.startsWith("/upload/") || url.startsWith("/uploads/")) return url;
  // Якщо Windows-шлях (C:\... або містить \) — витягуємо ім'я файлу
  const filename = url.split(/[\\/]/).pop();
  return `/upload/${filename}`;
}

// Отримати всі зображення для авто
router.get("/car/:car_id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM images WHERE car_id = ? ORDER BY id ASC",
      [req.params.car_id]
    );
    // Нормалізуємо url перед відправкою
    const normalized = rows.map(r => ({ ...r, url: normalizeUrl(r.url) }));
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Завантажити зображення для авто
router.post("/car/:car_id", upload.array("images", 20), async (req, res) => {
  try {
    const carId = req.params.car_id;
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "Файли не завантажено" });
    }
    for (const file of req.files) {
      const url = `/upload/${file.filename}`;
      await db.query(
        "INSERT INTO images (car_id, url) VALUES (?, ?)",
        [carId, url]
      );
    }
    res.json({ message: "Зображення завантажено", count: req.files.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Видалити зображення
router.delete("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT url FROM images WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Не знайдено" });

    const filename = rows[0].url.split(/[\\/]/).pop();
    const filePath = path.join(__dirname, "../upload", filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await db.query("DELETE FROM images WHERE id = ?", [req.params.id]);
    res.json({ message: "Видалено" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
