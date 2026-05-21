const Payment = require('../models/Payment');
const { logActivity } = require('./activityController');

const getPayments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const payments = await Payment.find(filter)
      .populate('order', 'customerName total')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort('-createdAt');

    const total = await Payment.countDocuments(filter);
    res.json({ payments, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('order', 'customerName total status');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPayment = async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'create',
      resource: 'payment',
      resourceId: payment._id,
      description: `Payment of $${payment.amount} created`,
      details: { amount: payment.amount, method: payment.method },
    });
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (req.body.status) {
      logActivity({
        user: req.user?.name || 'Admin',
        action: 'status_change',
        resource: 'payment',
        resourceId: payment._id,
        description: `Payment status changed to "${payment.status}"`,
        details: { newStatus: payment.status },
      });
    }
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'delete',
      resource: 'payment',
      resourceId: payment._id,
      description: 'Payment record deleted',
    });
    res.json({ message: 'Payment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPayments, getPayment, createPayment, updatePayment, deletePayment };
