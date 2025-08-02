const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// CREATE order (admin or impersonation)
router.post('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { customer_id, items, shipping_info, billing_info } = req.body;
  if (!customer_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Missing order data' });
  }
  // Validate stock for each item
  for (const item of items) {
    const product = await req.db.get('SELECT stock_quantity FROM products WHERE id=?', [item.product_id]);
    if (!product || product.stock_quantity < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for product ${item.product_id}` });
    }
  }
  try {
    const result = await req.db.run(
      'INSERT INTO orders (customer_id, status, total_amount, shipping_info, billing_info, created_at) VALUES (?, "Pending", ?, ?, ?, CURRENT_TIMESTAMP)',
      [customer_id, req.body.total_amount, JSON.stringify(shipping_info), JSON.stringify(billing_info)]
    );
    const orderId = result.lastID;
    for (const item of items) {
      await req.db.run(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await req.db.run(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }
    res.status(201).json({ message: 'Order created', orderId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// READ orders (filters: status, date, customer, product)
router.get('/', [authenticateToken, requireAdmin], async (req, res) => {
  const { status, start, end, customer, product } = req.query;
  let query = `
    SELECT o.*, c.first_name || ' ' || c.last_name AS customer_name
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE 1=1
  `;
  let params = [];
  if (status) {
    query += ' AND o.status = ?';
    params.push(status);
  }
  if (start && end) {
    query += ' AND o.created_at BETWEEN ? AND ?';
    params.push(start, end);
  }
  if (customer) {
    query += ' AND o.customer_id = ?';
    params.push(customer);
  }
  if (product) {
    query += ' AND EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.product_id = ?)';
    params.push(product);
  }
  query += ' ORDER BY o.created_at DESC';
  try {
    const orders = await req.db.all(query, params);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// READ single order (details & items)
router.get('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const order = await req.db.get('SELECT * FROM orders WHERE id=?', [req.params.id]);
    const items = await req.db.all(
      'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id=?',
      [req.params.id]
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// UPDATE order (status, items, shipping/billing info)
router.put('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  const { status, shipping_info, billing_info, items } = req.body;
  try {
    await req.db.run(
      'UPDATE orders SET status=?, shipping_info=?, billing_info=? WHERE id=?',
      [status, JSON.stringify(shipping_info), JSON.stringify(billing_info), req.params.id]
    );
    // Optionally update items and validate stock here
    res.json({ message: 'Order updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// DELETE order
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    await req.db.run('DELETE FROM order_items WHERE order_id=?', [req.params.id]);
    await req.db.run('DELETE FROM orders WHERE id=?', [req.params.id]);
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

// AGGREGATE: totals by customer/product
router.get('/aggregate/totals', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const byCustomer = await req.db.all(
      'SELECT customer_id, SUM(total_amount) as total FROM orders GROUP BY customer_id'
    );
    const byProduct = await req.db.all(
      'SELECT product_id, SUM(quantity) as total_sold FROM order_items GROUP BY product_id'
    );
    res.json({ byCustomer, byProduct });
  } catch (error) {
    res.status(500).json({ error: 'Failed to aggregate totals' });
  }
});

module.exports = router;