const express = require('express');
const database = require('../utils/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

const router = express.Router();

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === 'admin@example.com' && password === 'admin123') {
      const token = jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '1h' });
      return res.json({ token });
    }
    res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get admin dashboard statistics
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Example response structure
    res.json({
      totalProducts: 5,
      totalCustomers: 10,
      totalOrders: 3,
      totalRevenue: 1234.56,
      ordersByStatus: { delivered: 2, shipped: 1 },
      recentOrders: [],
      lowStockProducts: []
    });
  } catch (error) {
    res.status(500).json({ error: 'Dashboard error' });
  }
});

// Get admin profile
router.get('/profile', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const admin = await database.getOne(
      'SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({ admin });
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ error: 'Failed to get admin profile' });
  }
});

// Update admin profile
router.put('/profile', [
  authenticateToken,
  requireAdmin,
  require('express-validator').body('first_name').optional().trim().isLength({ min: 1 }),
  require('express-validator').body('last_name').optional().trim().isLength({ min: 1 }),
  require('express-validator').body('email').optional().isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { first_name, last_name, email } = req.body;

    // Build update query dynamically
    const updates = [];
    const params = [];

    if (first_name !== undefined) {
      updates.push('first_name = ?');
      params.push(first_name);
    }
    if (last_name !== undefined) {
      updates.push('last_name = ?');
      params.push(last_name);
    }
    if (email !== undefined) {
      // Check if email is already taken by another user
      const emailUser = await database.getOne(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, req.user.id]
      );
      if (emailUser) {
        return res.status(400).json({ error: 'Email already taken' });
      }
      updates.push('email = ?');
      params.push(email);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(req.user.id);

    await database.run(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const admin = await database.getOne(
      'SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({
      message: 'Profile updated successfully',
      admin
    });
  } catch (error) {
    console.error('Update admin profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change admin password
router.post('/change-password', [
  authenticateToken,
  requireAdmin,
  require('express-validator').body('current_password').notEmpty(),
  require('express-validator').body('new_password').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { current_password, new_password } = req.body;

    // Get current password hash
    const admin = await database.getOne(
      'SELECT password FROM users WHERE id = ?',
      [req.user.id]
    );

    // Verify current password
    const isValidPassword = await require('bcryptjs').compare(current_password, admin.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await require('bcryptjs').hash(new_password, 12);

    // Update password
    await database.run(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

module.exports = router;
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);