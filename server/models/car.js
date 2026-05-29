const express = require('express');
const router = express.Router();

const auth =
require('../middleware/auth');

const {
    getAllCars,
    getCarById,
    createCar,
    updateCar,
    deleteCar
} = require('../controllers/carsController');

router.get('/', getAllCars);

router.get('/:id', getCarById);

router.post(
    '/',
    auth,
    createCar
);

router.put(
    '/:id',
    auth,
    updateCar
);

router.delete(
    '/:id',
    auth,
    deleteCar
);

module.exports = router;