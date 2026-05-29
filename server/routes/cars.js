const express = require("express");
const router = express.Router();
const db = require("../config/db");
const auth = require("../middleware/auth");

// Отримати всі авто
router.get("/", async (req, res) => {
  try {
    const [cars] = await db.query(`
      SELECT
        c.*,
        u.name AS seller_name,
        u.phone
      FROM cars c
      LEFT JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);

    res.json(cars);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Помилка отримання авто"
    });
  }
});

// Отримати одне авто по ID
router.get("/:id", async (req, res) => {
  try {

    const [cars] = await db.query(`
      SELECT
        c.*,
        u.name AS seller_name,
        u.phone
      FROM cars c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [req.params.id]);

    if (cars.length === 0) {
      return res.status(404).json({
        message: "Авто не знайдено"
      });
    }

    res.json(cars[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Помилка отримання авто"
    });
  }
});

// Створити авто (потребує авторизації)
router.post("/", auth, async (req, res) => {
  try {

    const {
      brand,
      model,
      year,
      mileage,
      fuel_type,
      transmission,
      engine_volume,
      price,
      description
    } = req.body;

    const [result] = await db.query(`
      INSERT INTO cars (
        user_id,
        brand,
        model,
        year,
        mileage,
        fuel_type,
        transmission,
        engine_volume,
        price,
        description
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.user.id,  // ← береться з JWT токена
      brand,
      model,
      year,
      mileage,
      fuel_type,
      transmission,
      engine_volume,
      price,
      description
    ]);

    res.json({
      message: "Авто додано",
      id: result.insertId  // ← виправлено: було carId, стало id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Помилка додавання авто"
    });
  }
});

// Оновити авто
router.put("/:id", async (req, res) => {
  try {

    const {
      brand,
      model,
      year,
      mileage,
      fuel_type,
      transmission,
      engine_volume,
      price,
      description
    } = req.body;

    await db.query(`
      UPDATE cars
      SET
        brand = ?,
        model = ?,
        year = ?,
        mileage = ?,
        fuel_type = ?,
        transmission = ?,
        engine_volume = ?,
        price = ?,
        description = ?
      WHERE id = ?
    `, [
      brand,
      model,
      year,
      mileage,
      fuel_type,
      transmission,
      engine_volume,
      price,
      description,
      req.params.id
    ]);

    res.json({
      message: "Авто оновлено"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Помилка оновлення авто"
    });
  }
});

// Видалити авто
router.delete("/:id", async (req, res) => {
  try {

    await db.query(
      "DELETE FROM cars WHERE id = ?",
      [req.params.id]
    );

    res.json({
      message: "Авто видалено"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Помилка видалення авто"
    });
  }
});

module.exports = router;