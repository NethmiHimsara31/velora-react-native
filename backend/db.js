// Database layer - SQLite via sql.js (pure JavaScript/WebAssembly: nothing to compile, works on every OS).
// The database is kept in memory and saved to the file  velora.db  after every change.
// This small wrapper gives the same simple API as better-sqlite3 (prepare().get/all/run, exec, transaction).
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const FILE = path.join(__dirname, 'velora.db');
let raw = null;
let saveTimer = null;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price REAL NOT NULL CHECK (price >= 0),
  image TEXT DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  rating REAL DEFAULT 4.0,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
  shipping_name TEXT NOT NULL,
  shipping_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  image TEXT DEFAULT '',
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);
`;

const clean = (params) => params.map((p) => (p === undefined ? null : p));

function saveNow() {
  if (!raw) return;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  fs.writeFileSync(FILE, Buffer.from(raw.export()));
  raw.run('PRAGMA foreign_keys = ON'); // export() resets pragmas
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(saveNow, 150);
}

const db = {
  // Must be awaited once before the server starts
  async init() {
    if (raw) return;
    const SQL = await initSqlJs();
    raw = fs.existsSync(FILE) ? new SQL.Database(fs.readFileSync(FILE)) : new SQL.Database();
    raw.run('PRAGMA foreign_keys = ON');
    raw.exec(SCHEMA);
    saveNow();
  },

  exec(sql) {
    raw.exec(sql);
    scheduleSave();
  },

  prepare(sql) {
    return {
      get(...params) {
        const stmt = raw.prepare(sql);
        try {
          stmt.bind(clean(params));
          return stmt.step() ? stmt.getAsObject() : undefined;
        } finally { stmt.free(); }
      },
      all(...params) {
        const stmt = raw.prepare(sql);
        const rows = [];
        try {
          stmt.bind(clean(params));
          while (stmt.step()) rows.push(stmt.getAsObject());
        } finally { stmt.free(); }
        return rows;
      },
      run(...params) {
        raw.run(sql, clean(params));
        const changes = raw.getRowsModified();
        const lastInsertRowid = raw.exec('SELECT last_insert_rowid()')[0].values[0][0];
        scheduleSave();
        return { changes, lastInsertRowid };
      },
    };
  },

  // db.transaction(fn) returns a function that runs fn atomically (rolls back on error)
  transaction(fn) {
    return (...args) => {
      raw.run('BEGIN');
      try {
        const result = fn(...args);
        raw.run('COMMIT');
        scheduleSave();
        return result;
      } catch (e) {
        raw.run('ROLLBACK');
        throw e;
      }
    };
  },

  saveNow,
};

['SIGINT', 'SIGTERM'].forEach((sig) => process.on(sig, () => { saveNow(); process.exit(0); }));

module.exports = db;
