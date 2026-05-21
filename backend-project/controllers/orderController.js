const Order = require('../models/Order');
const { logActivity } = require('./activityController');

const getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('items.product', 'name sku')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort('-createdAt');

    const total = await Order.countDocuments(filter);
    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'name sku price');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const order = await Order.create(req.body);
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'create',
      resource: 'order',
      resourceId: order._id,
      description: `Order #${order._id.toString().slice(-6)} created for ${order.customerName}`,
      details: { total: order.total, customer: order.customerName },
    });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.body.status) {
      logActivity({
        user: req.user?.name || 'Admin',
        action: 'status_change',
        resource: 'order',
        resourceId: order._id,
        description: `Order #${order._id.toString().slice(-6)} status changed to "${order.status}"`,
        details: { newStatus: order.status },
      });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'delete',
      resource: 'order',
      resourceId: order._id,
      description: `Order #${order._id.toString().slice(-6)} deleted`,
    });
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getOrders, getOrder, createOrder, updateOrder, deleteOrder };
