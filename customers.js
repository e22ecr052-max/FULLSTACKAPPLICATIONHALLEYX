const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// CREATE customer (admin only)
router.post('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { first_name, last_name, email, password } = req.body;
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  // Hash password before storing!
  const hashed = await require('../utils/hash').hashPassword(password);
  try {
    await req.db.run(
      'INSERT INTO customers (first_name, last_name, email, password, status, created_at) VALUES (?, ?, ?, ?, "active", CURRENT_TIMESTAMP)',
      [first_name, last_name, email, hashed]
    );
    res.status(201).json({ message: 'Customer created' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create customer' });
  }
});

// READ customers (search & filter)
router.get('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { search = '', status = 'all' } = req.query;
  let query = 'SELECT * FROM customers WHERE (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
  let params = [`%${search}%`, `%${search}%`, `%${search}%`];
  if (status !== 'all') {
    query += ' AND status = ?';
    params.push(status);
  }
  try {
    const customers = await req.db.all(query, params);
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// READ single customer + order history
router.get('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const customer = await req.db.get('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    const orders = await req.db.all('SELECT * FROM orders WHERE customer_id = ?', [req.params.id]);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json({ ...customer, orders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// UPDATE customer
router.put('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  const { first_name, last_name, email, status } = req.body;
  try {
    await req.db.run(
      'UPDATE customers SET first_name=?, last_name=?, email=?, status=? WHERE id=?',
      [first_name, last_name, email, status, req.params.id]
    );
    res.json({ message: 'Customer updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

// RESET password (admin only)
router.post('/:id/reset-password', [authenticateToken, requireAdmin], async (req, res) => {
  const tempPassword = Math.random().toString(36).slice(-8);
  const hashed = await require('../utils/hash').hashPassword(tempPassword);
  try {
    await req.db.run('UPDATE customers SET password=? WHERE id=?', [hashed, req.params.id]);
    res.json({ tempPassword });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// DELETE customer
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    await req.db.run('DELETE FROM customers WHERE id=?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

// IMPERSONATE customer (set session)
router.post('/:id/impersonate', [authenticateToken, requireAdmin], async (req, res) => {
  // Set a session or JWT for impersonation
  const customer = await req.db.get('SELECT * FROM customers WHERE id=?', [req.params.id]);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  const token = require('jsonwebtoken').sign(
    { role: 'customer', id: customer.id, impersonated: true },
    require('../config').JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ token });
});

module.exports = router;