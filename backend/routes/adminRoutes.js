const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Protect all admin routes
router.use(authMiddleware, roleMiddleware.authorizeRoles('ADMIN'));

// Dashboard Stats
router.get('/dashboard', adminController.getDashboardStats);

// Verifications
router.get('/verifications/pending', adminController.getPendingVerifications);
router.put('/verifications/:id/status', adminController.updateVerificationStatus);

// Properties
router.get('/properties/pending', adminController.getPendingProperties);
router.put('/properties/:id/status', adminController.updatePropertyStatus);

module.exports = router;
