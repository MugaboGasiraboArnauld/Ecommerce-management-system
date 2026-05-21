const express = require('express');
const { getCustomers, getCustomerOrders } = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', protect, getCustomers);
router.get('/:email/orders', protect, getCustomerOrders);

module.exports = router;
