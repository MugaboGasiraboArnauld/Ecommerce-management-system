const Order = require('../models/Order');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const Activity = require('../models/Activity');

const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    const customersCount = await Order.aggregate([
      { $group: { _id: '$customerEmail' } },
      { $count: 'count' },
    ]);
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const lowStockProducts = await Product.countDocuments({ stock: { $lte: 10 }, isActive: true });

    const recentOrders = await Order.find()
      .sort('-createdAt')
      .limit(5)
      .select('customerName total status createdAt');

    const revenueByMonth = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 6 },
    ]);

    const recentActivities = await Activity.find().limit(8).sort('-createdAt');

    res.json({
      stats: {
        totalOrders,
        totalProducts,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalCustomers: customersCount[0]?.count || 0,
        pendingOrders,
        lowStockProducts,
      },
      recentOrders,
      revenueByMonth,
      recentActivities,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
