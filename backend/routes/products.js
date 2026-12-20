const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireAdmin } = require('../auth');

const BASE = `SELECT p.*, c.name AS category FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

// READ - categories
router.get('/categories', (req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY name').all());
});

// READ - list with search / category filter / sort
router.get('/', (req, res) => {
  const { search, category, sort } = req.query;
  const where = [];
  const params = [];
  if (search) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  if (category) { where.push('p.category_id = ?'); params.push(Number(category)); }
  const orderBy = { price_asc: 'p.price ASC', price_desc: 'p.price DESC', rating: 'p.rating DESC' }[sort] || 'p.id DESC';
  const sql = `${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
  res.json(db.prepare(sql).all(...params));
});

// READ - single
router.get('/:id', (req, res) => {
  const p = db.prepare(`${BASE} WHERE p.id = ?`).get(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

const validate = (b) => {
  if (!b.name || !String(b.name).trim()) return 'Product name is required';
  if (b.price === undefined || isNaN(Number(b.price)) || Number(b.price) < 0) return 'Enter a valid price';
  if (b.stock === undefined || !Number.isInteger(Number(b.stock)) || Number(b.stock) < 0) return 'Enter a valid stock quantity';
  return null;
};

// CREATE (admin)
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err });
  const b = req.body;
  const info = db.prepare(
    'INSERT INTO products (name, description, price, image, stock, category_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(b.name.trim(), b.description || '', Number(b.price), b.image || '', Number(b.stock), b.category_id || null);
  res.status(201).json(db.prepare(`${BASE} WHERE p.id = ?`).get(info.lastInsertRowid));
});

// UPDATE (admin)
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err });
  const b = req.body;
  const info = db.prepare(
    'UPDATE products SET name = ?, description = ?, price = ?, image = ?, stock = ?, category_id = ? WHERE id = ?'
  ).run(b.name.trim(), b.description || '', Number(b.price), b.image || '', Number(b.stock), b.category_id || null, req.params.id);
  if (!info.changes) return res.status(404).json({ message: 'Product not found' });
  res.json(db.prepare(`${BASE} WHERE p.id = ?`).get(req.params.id));
});

// DELETE (admin)
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

module.exports = router;
