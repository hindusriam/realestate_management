const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');

router.get('/property/:propertyId', recommendationController.getRecommendationsForProperty);

module.exports = router;
