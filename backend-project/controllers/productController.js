const Product = require('../models/Product');
const { logActivity } = require('./activityController');

const getProducts = async (req, res) => {
  try {
    const { category, search, isActive, minStock, maxStock, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive;
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (minStock !== undefined || maxStock !== undefined) {
      filter.stock = {};
      if (minStock !== undefined) filter.stock.$gte = Number(minStock);
      if (maxStock !== undefined) filter.stock.$lte = Number(maxStock);
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort('-createdAt');

    const total = await Product.countDocuments(filter);
    res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'create',
      resource: 'product',
      resourceId: product._id,
      description: `Created product "${product.name}"`,
      details: { name: product.name, sku: product.sku, price: product.price },
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'update',
      resource: 'product',
      resourceId: product._id,
      description: `Updated product "${product.name}"`,
      details: { updates: Object.keys(req.body) },
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'delete',
      resource: 'product',
      resourceId: product._id,
      description: `Deleted product "${product.name}"`,
    });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
