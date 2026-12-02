const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const catalog = require('./catalog');
const { settings, runtimeSettings } = require('./store');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'stylife.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(DB_PATH);

function databaseQueries(connection) {
  return {
    queryGet(sql, params = []) {
      return new Promise((resolve, reject) => {
        connection.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
      });
    },
    queryAll(sql, params = []) {
      return new Promise((resolve, reject) => {
        connection.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
      });
    },
    queryRun(sql, params = []) {
      return new Promise((resolve, reject) => {
        connection.run(sql, params, function (err) {
          if (err) reject(err);
          else resolve({ lastID: this.lastID, changes: this.changes });
        });
      });
    },
  };
}

db.configure('busyTimeout', 5000);
const { queryGet, queryAll, queryRun } = databaseQueries(db);

async function withTransaction(work) {
  const connection = new sqlite3.Database(DB_PATH);
  connection.configure('busyTimeout', 5000);
  const queries = databaseQueries(connection);

  try {
    await queries.queryRun('PRAGMA foreign_keys = ON;');
    await queries.queryRun('BEGIN IMMEDIATE;');
    try {
      const result = await work(queries);
      await queries.queryRun('COMMIT;');
      return result;
    } catch (error) {
      await queries.queryRun('ROLLBACK;');
      throw error;
    }
  } finally {
    await new Promise((resolve) => connection.close(resolve));
  }
}

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
};

const verifyPassword = (password, hash, salt) => {
  const testHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return testHash === hash;
};

// Initialize schema and seed data
async function initDatabase() {
  await queryRun('PRAGMA journal_mode = WAL;');
  await queryRun('PRAGMA foreign_keys = ON;');

  // 1. Products table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name_bn TEXT NOT NULL,
      name_en TEXT NOT NULL,
      category TEXT NOT NULL,
      short_desc_bn TEXT NOT NULL,
      short_desc_en TEXT NOT NULL,
      full_desc_bn TEXT NOT NULL,
      full_desc_en TEXT NOT NULL,
      primary_image TEXT NOT NULL,
      lifestyle_image TEXT,
      badge TEXT,
      is_featured INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Product Variants table (Price, Stock & Size)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      size_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      price INTEGER NOT NULL, -- in BDT (৳)
      regular_price INTEGER,
      stock INTEGER NOT NULL DEFAULT 0,
      sku TEXT UNIQUE NOT NULL,
      is_default INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  // 3. Customers table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      email TEXT,
      address TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Orders table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      delivery_address TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      delivery_fee INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      total_amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL, -- cod, bkash, nagad, rocket
      payment_status TEXT NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'pending_verification', 'paid'
      order_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
      order_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Order Items table (Price snapshots preserved forever)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      variant_id INTEGER NOT NULL,
      product_name_bn TEXT NOT NULL,
      product_name_en TEXT NOT NULL,
      size_label TEXT NOT NULL,
      unit_price INTEGER NOT NULL, -- Snapshot price at time of purchase
      quantity INTEGER NOT NULL,
      total_price INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    );
  `);

  // 6. Order Status History (Audit trail of fulfillment)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS order_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      previous_status TEXT,
      new_status TEXT NOT NULL,
      comment TEXT,
      created_by TEXT DEFAULT 'system',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  // 7. Inventory Movements table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL,
      change_type TEXT NOT NULL, -- 'order_placed', 'order_cancelled', 'admin_adjustment', 'restock'
      quantity INTEGER NOT NULL,
      previous_stock INTEGER NOT NULL,
      new_stock INTEGER NOT NULL,
      reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    );
  `);

  // 8. Admin Users table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin', -- 'superadmin', 'admin', 'manager'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 9. Admin Audit Logs table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_username TEXT,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 10. Store Settings table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 11. Notifications table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      channel TEXT NOT NULL, -- 'whatsapp_manual', 'whatsapp_api', 'email'
      status TEXT NOT NULL, -- 'prepared', 'sent', 'failed'
      recipient TEXT NOT NULL,
      payload TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  for (const [key, value] of Object.entries({ ...settings, ...runtimeSettings })) {
    await queryRun('INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?);', [key, value]);
  }

  const existingAdmin = await queryGet('SELECT id FROM admin_users WHERE username = ?;', ['admin']);
  if (!existingAdmin && process.env.ADMIN_PASSWORD) {
    const { hash, salt } = hashPassword(process.env.ADMIN_PASSWORD);
    await queryRun(
      `INSERT INTO admin_users (username, password_hash, salt, full_name, role)
       VALUES (?, ?, ?, ?, ?);`,
      ['admin', hash, salt, 'Stylife Administrator', 'superadmin']
    );
    console.log('[DB] Created initial admin account. Username: admin');
  }

  await withTransaction(async ({ queryGet, queryRun }) => {
    const existing = await queryGet('SELECT id FROM products LIMIT 1;');
    if (existing) return;

    for (const product of catalog) {
      const image = `/assets/products/${product.slug}.webp`;
      const { lastID } = await queryRun(
        `INSERT INTO products (slug, name_bn, name_en, category, short_desc_bn, short_desc_en, full_desc_bn, full_desc_en, primary_image, badge, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          product.slug, product.name_bn, product.name_en, product.category,
          product.short_desc_bn, product.short_desc_en, product.full_desc_bn, product.full_desc_en,
          image, product.badge || null, Number(product.category === 'polo'),
        ]
      );

      for (const [index, size] of product.sizes.entries()) {
        const sku = `STY-${product.sku}-${size.replace(/[^A-Z0-9]/gi, '').toUpperCase()}`;
        await queryRun(
          `INSERT INTO product_variants (product_id, size_label, sort_order, price, regular_price, stock, sku, is_default)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
          [lastID, size, index, product.price, product.regularPrice, 18, sku, Number(size === product.defaultSize)]
        );
      }
    }
  });
}

module.exports = {
  db,
  queryGet,
  queryAll,
  queryRun,
  hashPassword,
  verifyPassword,
  initDatabase,
  withTransaction,
};
