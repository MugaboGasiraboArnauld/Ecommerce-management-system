const Activity = require('../models/Activity');

const logActivity = async ({ user, action, resource, resourceId, description, details }) => {
  try {
    await Activity.create({ user, action, resource, resourceId, description, details });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
};

const getActivities = async (req, res) => {
  try {
    const { resource, action, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (resource) filter.resource = resource;
    if (action) filter.action = action;

    const activities = await Activity.find(filter)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort('-createdAt');

    const total = await Activity.countDocuments(filter);
    res.json({ activities, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find().limit(10).sort('-createdAt');
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { logActivity, getActivities, getRecentActivities };
