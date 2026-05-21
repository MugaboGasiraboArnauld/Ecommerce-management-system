const Category = require('../models/Category');
const { logActivity } = require('./activityController');

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('name');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort('name');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'create',
      resource: 'category',
      resourceId: category._id,
      description: `Created category "${category.name}"`,
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'update',
      resource: 'category',
      resourceId: category._id,
      description: `Updated category "${category.name}"`,
    });
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    logActivity({
      user: req.user?.name || 'Admin',
      action: 'delete',
      resource: 'category',
      resourceId: category._id,
      description: `Deleted category "${category.name}"`,
    });
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCategories, getAllCategories, getCategory, createCategory, updateCategory, deleteCategory };
