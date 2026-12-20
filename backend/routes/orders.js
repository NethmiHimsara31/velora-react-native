const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireAdmin } = require('../auth');

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENTS = ['Cash on Delivery', 'Bank Transfer'];

const withItems = (order) => ({
  ...order,
  items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id),
});

const restoreStock = (orderId) => {
  const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
  const up = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
  items.forEach((i) => i.product_id && up.run(i.quantity, i.product_id));
};

// CREATE - place order (total is calculated on the server from DB prices)
router.post('/', requireAuth, (req, res) => {
  const { items, shipping_name, shipping_phone, shipping_address, payment_method } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Your cart is empty' });
  if (!shipping_name || !shipping_phone || !shipping_address) {
    return res.status(400).json({ message: 'Please fill in all shipping details' });
  }
  const payment = PAYMENTS.includes(payment_method) ? payment_method : PAYMENTS[0];

  try {
    const create = db.transaction(() => {
      let total = 0;
      const lines = items.map((it) => {
        const p = db.prepare('SELECT * FROM products WHERE id = ?').get(it.product_id);
        const qty = Number(it.quantity);
        if (!p) throw new Error('A product in your cart no longer exists');
        if (!Number.isInteger(qty) || qty < 1) throw new Error('Invalid quantity');
        if (p.stock < qty) throw new Error(`Only ${p.stock} left in stock for "${p.name}"`);
        total += p.price * qty;
        return { p, qty };
      });
      const info = db.prepare(
        `INSERT INTO orders (user_id, total, payment_method, shipping_name, shipping_phone, shipping_address)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(req.user.id, total, payment, shipping_name, shipping_phone, shipping_address);
      const insItem = db.prepare(
        'INSERT INTO order_items (order_id, product_id, name, price, image, quantity) VALUES (?, ?, ?, ?, ?, ?)'
      );
      const dec = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
      lines.forEach(({ p, qty }) => {
        insItem.run(info.lastInsertRowid, p.id, p.name, p.price, p.image, qty);
        dec.run(qty, p.id);
      });
      return info.lastInsertRowid;
    });
    const id = create();
    res.status(201).json(withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// READ - my orders (admin can pass ?all=1 to see every order)
router.get('/', requireAuth, (req, res) => {
  const all = req.user.role === 'admin' && req.query.all === '1';
  const rows = all
    ? db.prepare(`SELECT o.*, u.name AS customer FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC`).all()
    : db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows.map(withItems));
});

router.get('/:id', requireAuth, (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!o || (o.user_id !== req.user.id && req.user.role !== 'admin')) {
    return res.status(404).json({ message: 'Order not found' });
  }
  res.json(withItems(o));
});

// UPDATE - status (admin)
router.put('/:id/status', requireAuth, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!o) return res.status(404).json({ message: 'Order not found' });
  if (status === 'Cancelled' && o.status !== 'Cancelled') restoreStock(o.id);
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, o.id);
  res.json(withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id)));
});

// UPDATE - customer cancels own pending order
router.put('/:id/cancel', requireAuth, (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!o) return res.status(404).json({ message: 'Order not found' });
  if (o.status !== 'Pending') return res.status(400).json({ message: 'Only pending orders can be cancelled' });
  restoreStock(o.id);
  db.prepare("UPDATE orders SET status = 'Cancelled' WHERE id = ?").run(o.id);
  res.json(withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id)));
});

// DELETE - remove a cancelled order (owner) or any order (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  const isAdmin = req.user.role === 'admin';
  if (!o || (o.user_id !== req.user.id && !isAdmin)) return res.status(404).json({ message: 'Order not found' });
  if (!isAdmin && o.status !== 'Cancelled') return res.status(400).json({ message: 'Only cancelled orders can be deleted' });
  db.prepare('DELETE FROM orders WHERE id = ?').run(o.id);
  res.json({ message: 'Order deleted' });
});

module.exports = router;
