const db = require("../config/db");

exports.getAllCars = async (req, res) => {
  try {
    const [cars] = await db.query(`
      SELECT
        c.*,
        u.name AS seller_name,
        u.phone
      FROM cars c
      JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);

    res.json(cars);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCarById = async (req, res) => {

  try {

    const [cars] = await db.query(`
      SELECT
        c.*,
        u.name AS seller_name,
        u.phone
      FROM cars c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [req.params.id]);

    if (cars.length === 0) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json(cars[0]);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCar = async (req, res) => {

  try {

    const {
      brand, model, year, mileage,
      fuel_type, transmission,
      engine_volume, price, description
    } = req.body;

    const [result] = await db.query(`
      INSERT INTO cars (
        user_id, brand, model, year,
        mileage, fuel_type, transmission,
        engine_volume, price, description
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.user.id,
      brand, model, year, mileage,
      fuel_type, transmission,
      engine_volume, price, description
    ]);

    res.json({ message: "Car created", id: result.insertId });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCar = async (req, res) => {

  try {

    await db.query(`
      UPDATE cars SET
        brand=?,
        model=?,
        year=?,
        mileage=?,
        fuel_type=?,
        transmission=?,
        engine_volume=?,
        price=?,
        description=?
      WHERE id=?
    `, [
      req.body.brand,
      req.body.model,
      req.body.year,
      req.body.mileage,
      req.body.fuel_type,
      req.body.transmission,
      req.body.engine_volume,
      req.body.price,
      req.body.description,
      req.params.id
    ]);

    res.json({ message: "Car updated" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCar = async (req, res) => {

  try {

    // 🔥 перевірка власника
    const [cars] = await db.query(
      "SELECT user_id FROM cars WHERE id=?",
      [req.params.id]
    );

    if (cars.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    if (cars[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await db.query(
      "DELETE FROM cars WHERE id=?",
      [req.params.id]
    );

    res.json({ message: "Deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};