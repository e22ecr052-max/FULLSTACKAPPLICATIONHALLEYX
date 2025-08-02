const express = require('express');
const { body, validationResult, query } = require('express-validator');
const database = require('../utils/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// CREATE product
router.post('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { name, description, price, stock_quantity } = req.body;
  if (!name || price <= 0 || stock_quantity < 0) {
    return res.status(400).json({ error: 'Invalid product data' });
  }
  try {
    await req.db.run(
      'INSERT INTO products (name, description, price, stock_quantity, created_at, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [name, description, price, stock_quantity]
    );
    res.status(201).json({ message: 'Product created' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// READ products (paginated, sorted, filtered)
router.get('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { page = 1, sort = 'name', order = 'ASC', search = '' } = req.query;
  const limit = 20;
  const offset = (page - 1) * limit;
  try {
    const products = await req.db.all(
      `SELECT * FROM products WHERE name LIKE ? ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`,
      [`%${search}%`, limit, offset]
    );
    const total = await req.db.get('SELECT COUNT(*) as count FROM products WHERE name LIKE ?', [`%${search}%`]);
    res.json({ products, total: total.count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// READ single product
router.get('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const product = await req.db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// UPDATE product
router.put('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  const { name, description, price, stock_quantity } = req.body;
  if (!name || price <= 0 || stock_quantity < 0) {
    return res.status(400).json({ error: 'Invalid product data' });
  }
  try {
    await req.db.run(
      'UPDATE products SET name=?, description=?, price=?, stock_quantity=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
      [name, description, price, stock_quantity, req.params.id]
    );
    res.json({ message: 'Product updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE product (prevent if exists in orders)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const orderItem = await req.db.get('SELECT 1 FROM order_items WHERE product_id = ?', [req.params.id]);
    if (orderItem) {
      return res.status(400).json({ error: 'Cannot delete: Product exists in orders' });
    }
    await req.db.run('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;