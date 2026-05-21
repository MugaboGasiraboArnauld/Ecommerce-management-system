const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: { type: String, default: 'Admin' },
  action: {
    type: String,
    enum: ['create', 'update', 'delete', 'status_change', 'login', 'stock_update'],
    required: true,
  },
  resource: {
    type: String,
    enum: ['product', 'category', 'order', 'payment', 'user', 'inventory'],
    required: true,
  },
  resourceId: mongoose.Schema.Types.ObjectId,
  description: { type: String, required: true },
  details: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

activitySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
