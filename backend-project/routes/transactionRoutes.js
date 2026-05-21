const express = require('express');
const {
  getTransactions, recordTransaction, deleteTransaction,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, getTransactions)
  .post(protect, recordTransaction);

router.route('/:id')
  .delete(protect, deleteTransaction);

module.exports = router;
