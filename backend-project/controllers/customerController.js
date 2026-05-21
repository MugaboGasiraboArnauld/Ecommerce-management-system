const Order = require('../models/Order');

const getCustomers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const match = {};
    if (search) {
      match.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
      ];
    }

    const customers = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$customerEmail',
          name: { $first: '$customerName' },
          email: { $first: '$customerEmail' },
          phone: { $first: '$customerPhone' },
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' },
          lastOrder: { $max: '$createdAt' },
        },
      },
      { $sort: { lastOrder: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
    ]);

    const countResult = await Order.aggregate([
      { $match: match },
      { $group: { _id: '$customerEmail' } },
      { $count: 'total' },
    ]);
    const total = countResult[0]?.total || 0;

    res.json({ customers, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerEmail: req.params.email }).sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCustomers, getCustomerOrders };
