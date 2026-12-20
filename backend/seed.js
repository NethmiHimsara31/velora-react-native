// Seeds categories, products (real data + images from dummyjson.com) and demo users.
// Run:  npm run seed      (resets and re-seeds the database)
const bcrypt = require('bcryptjs');
const db = require('./db');

const USD_TO_LKR = 300;
const SOURCES = {
  "Men's Shirts": 'mens-shirts',
  'Dresses': 'womens-dresses',
  "Women's Shoes": 'womens-shoes',
  "Men's Shoes": 'mens-shoes',
  'Bags': 'womens-bags',
  'Sunglasses': 'sunglasses',
};

// Offline fallback (used only if dummyjson.com cannot be reached)
const FALLBACK = {
  "Men's Shirts": ['Classic White Shirt', 'Blue Oxford Shirt', 'Checked Casual Shirt'],
  'Dresses': ['Floral Summer Dress', 'Black Evening Dress', 'Casual Cotton Dress'],
  "Women's Shoes": ['White Sneakers', 'Block Heel Sandals', 'Ballet Flats'],
  "Men's Shoes": ['Leather Loafers', 'Running Shoes', 'Canvas Sneakers'],
  'Bags': ['Leather Tote Bag', 'Mini Crossbody Bag', 'Everyday Backpack'],
  'Sunglasses': ['Aviator Sunglasses', 'Round Frame Sunglasses', 'Wayfarer Sunglasses'],
};

const roundPrice = (usd) => Math.round((usd * USD_TO_LKR) / 100) * 100;

async function fetchCategory(slug) {
  const res = await fetch(`https://dummyjson.com/products/category/${slug}?limit=8`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { products } = await res.json();
  return products.map((p) => ({
    name: p.title,
    description: p.description,
    price: roundPrice(p.price),
    image: p.thumbnail || (p.images && p.images[0]) || '',
    stock: Math.max(5, p.stock || 20),
    rating: p.rating || 4,
  }));
}

function fallbackCategory(name) {
  return FALLBACK[name].map((title, i) => ({
    name: title,
    description: `${title} - quality fashion item from the Velora collection.`,
    price: 3000 + i * 1500 + Math.floor(Math.random() * 10) * 100,
    image: `https://picsum.photos/seed/${encodeURIComponent(title)}/600/600`,
    stock: 20,
    rating: 4 + Math.random(),
  }));
}

async function seed({ reset = false } = {}) {
  if (reset) {
    db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM products; DELETE FROM categories; DELETE FROM users;');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('order_items','orders','products','categories','users');");
  }
  if (db.prepare('SELECT COUNT(*) AS c FROM products').get().c > 0) return;

  const insCat = db.prepare('INSERT INTO categories (name) VALUES (?)');
  const insProd = db.prepare(
    'INSERT INTO products (name, description, price, image, stock, rating, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  for (const [catName, slug] of Object.entries(SOURCES)) {
    const catId = insCat.run(catName).lastInsertRowid;
    let items;
    try {
      items = await fetchCategory(slug);
    } catch (e) {
      console.warn(`Could not fetch "${catName}" (${e.message}) - using fallback data`);
      items = fallbackCategory(catName);
    }
    items.forEach((p) => insProd.run(p.name, p.description, p.price, p.image, p.stock, Math.round(p.rating * 10) / 10, catId));
  }

  const insUser = db.prepare('INSERT OR IGNORE INTO users (name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)');
  insUser.run('Velora Admin', 'admin@velora.com', bcrypt.hashSync('Admin@123', 10), '0771234567', 'Colombo 03', 'admin');
  insUser.run('Demo Customer', 'demo@velora.com', bcrypt.hashSync('Demo@123', 10), '0711234567', '12 Galle Road, Colombo 04', 'customer');

  console.log('Seeded:', db.prepare('SELECT COUNT(*) AS c FROM products').get().c, 'products');
}

module.exports = seed;

if (require.main === module) {
  db.init()
    .then(() => seed({ reset: process.argv.includes('--reset') }))
    .then(() => { db.saveNow(); console.log('Seeding complete'); });
}
