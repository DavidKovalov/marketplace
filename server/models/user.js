const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');

const {
    register,
    login,
    profile,
    updateProfile,
    getUserById
} = require('../controllers/usersController');

router.post(
    '/register',
    register
);

router.post(
    '/login',
    login
);

router.get(
    '/profile',
    auth,
    profile
);

router.put(
    '/profile',
    auth,
    updateProfile
);

router.get(
    '/:id',
    getUserById
);

module.exports = router;