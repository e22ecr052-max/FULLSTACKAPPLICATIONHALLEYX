const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../utils/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all settings (public - no auth required)
router.get('/', async (req, res) => {
  try {
    const settings = await database.getAll('SELECT key, value FROM settings');
    
    // Convert to object format
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    res.json({ settings: settingsObj });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

// Get single setting (public)
router.get('/:key', async (req, res) => {
  try {
    const setting = await database.getOne(
      'SELECT key, value FROM settings WHERE key = ?',
      [req.params.key]
    );

    if (!setting) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    res.json({ setting });
  } catch (error) {
    console.error('Get setting error:', error);
    res.status(500).json({ error: 'Failed to get setting' });
  }
});

// Update settings (admin only)
router.put('/', [
  authenticateToken,
  requireAdmin,
  body('portal_logo').optional().trim(),
  body('primary_color').optional().matches(/^#[0-9A-F]{6}$/i),
  body('secondary_color').optional().matches(/^#[0-9A-F]{6}$/i),
  body('font_family').optional().trim().isLength({ min: 1 }),
  body('dashboard_html').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { portal_logo, primary_color, secondary_color, font_family, dashboard_html } = req.body;

    const updates = [];
    const params = [];

    if (portal_logo !== undefined) {
      updates.push('portal_logo = ?');
      params.push(portal_logo);
    }
    if (primary_color !== undefined) {
      updates.push('primary_color = ?');
      params.push(primary_color);
    }
    if (secondary_color !== undefined) {
      updates.push('secondary_color = ?');
      params.push(secondary_color);
    }
    if (font_family !== undefined) {
      updates.push('font_family = ?');
      params.push(font_family);
    }
    if (dashboard_html !== undefined) {
      updates.push('dashboard_html = ?');
      params.push(dashboard_html);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No settings to update' });
    }

    // Update each setting individually
    for (let i = 0; i < updates.length; i++) {
      const key = updates[i].split(' = ')[0];
      const value = params[i];
      
      await database.run(
        'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
        [key, value]
      );
    }

    // Get updated settings
    const settings = await database.getAll('SELECT key, value FROM settings');
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    res.json({
      message: 'Settings updated successfully',
      settings: settingsObj
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Update single setting (admin only)
router.put('/:key', [
  authenticateToken,
  requireAdmin,
  body('value').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { key } = req.params;
    const { value } = req.body;

    // Validate specific settings
    if (key === 'primary_color' || key === 'secondary_color') {
      if (!/^#[0-9A-F]{6}$/i.test(value)) {
        return res.status(400).json({ error: 'Invalid color format. Use hex format (e.g., #FF5733)' });
      }
    }

    await database.run(
      'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [key, value]
    );

    const setting = await database.getOne(
      'SELECT key, value FROM settings WHERE key = ?',
      [key]
    );

    res.json({
      message: 'Setting updated successfully',
      setting
    });
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Delete setting (admin only)
router.delete('/:key', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { key } = req.params;

    // Check if setting exists
    const setting = await database.getOne(
      'SELECT key FROM settings WHERE key = ?',
      [key]
    );

    if (!setting) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    await database.run('DELETE FROM settings WHERE key = ?', [key]);

    res.json({ message: 'Setting deleted successfully' });
  } catch (error) {
    console.error('Delete setting error:', error);
    res.status(500).json({ error: 'Failed to delete setting' });
  }
});

// Reset settings to defaults (admin only)
router.post('/reset', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const defaultSettings = [
      { key: 'portal_logo', value: '' },
      { key: 'primary_color', value: '#3B82F6' },
      { key: 'secondary_color', value: '#10B981' },
      { key: 'font_family', value: 'Inter' },
      { key: 'dashboard_html', value: '<h2>Welcome to our store!</h2><p>Browse our products and place your orders.</p>' }
    ];

    // Reset all settings to defaults
    for (const setting of defaultSettings) {
      await database.run(
        'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
        [setting.key, setting.value]
      );
    }

    const settings = await database.getAll('SELECT key, value FROM settings');
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    res.json({
      message: 'Settings reset to defaults successfully',
      settings: settingsObj
    });
  } catch (error) {
    console.error('Reset settings error:', error);
    res.status(500).json({ error: 'Failed to reset settings' });
  }
});

module.exports = router; 