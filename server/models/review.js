const express = require('express');
const router = express.Router();

const auth =
require('../middleware/auth');

const {
    getReviews,
    addReview
} = require('../controllers/reviewsController');

router.get(
    '/:id',
    getReviews
);

router.post(
    '/',
    auth,
    addReview
);

module.exports = router;