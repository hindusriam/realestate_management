const express = require('express');

const router = express.Router();

const enquiryController = require('../controllers/enquiryController');

const authMiddleware = require('../middleware/authMiddleware');


// All enquiry routes require login
router.use(authMiddleware);


// Submit enquiry
router.post(
    '/',
    enquiryController.submitEnquiry
);


// Get enquiries for logged-in user/owner/admin
router.get(
    '/',
    enquiryController.getEnquiries
);


// Get enquiries specifically for owner dashboard
router.get(
    '/owner',
    enquiryController.getEnquiries
);


// Update enquiry status
router.put(
    '/:id/status',
    enquiryController.updateEnquiryStatus
);


module.exports = router;