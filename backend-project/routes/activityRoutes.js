const express = require('express');
const { getActivities, getRecentActivities } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', protect, getActivities);
router.get('/recent', protect, getRecentActivities);

module.exports = router;
