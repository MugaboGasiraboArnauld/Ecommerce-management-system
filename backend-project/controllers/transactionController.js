const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const { logActivity } = require('./activityController');

const getTransactions = async (req, res) => {
  try {
    const { type, product, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (product) filter.product = product;

    const transactions = await Transaction.find(filter)
      .populate('product', 'name sku')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort('-createdAt');

    const total = await Transaction.countDocuments(filter);
    res.json({ transactions, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const recordTransaction = async (req, res) => {
  try {
    const { type, product, quantity, unitPrice, customerName, customerEmail, notes, paymentMethod, paymentStatus } = req.body;

    if (!product || !quantity || !unitPrice) {
      return res.status(400).json({ message: 'Product, quantity, and unitPrice are required' });
    }

    const productDoc = await Product.findById(product);
    if (!productDoc) return res.status(404).json({ message: 'Product not found' });

    const total = quantity * unitPrice;

    if (type === 'sale' && productDoc.stock < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${productDoc.stock}, requested: ${quantity}` });
    }

    const stockChange = type === 'purchase' ? quantity : -quantity;
    productDoc.stock = Math.max(0, productDoc.stock + stockChange);
    await productDoc.save();

    const transaction = await Transaction.create({
      type, product, quantity, unitPrice, total,
      customerName, customerEmail, notes, paymentMethod, paymentStatus,
    });

    logActivity({
      user: req.user?.name || 'Admin',
      action: type === 'purchase' ? 'purchase' : 'sale',
      resource: 'transaction',
      resourceId: transaction._id,
      description: `${type === 'purchase' ? 'Purchased' : 'Sold'} ${quantity} x ${productDoc.name} for $${total.toFixed(2)}`,
      details: { type, product: productDoc.name, quantity, total },
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTransactions, recordTransaction, deleteTransaction };
