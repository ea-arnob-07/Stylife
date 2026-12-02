const sqlite3 = require('sqlite3').verbose();
const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const catalog = require('./catalog');
const { settings, runtimeSettings } = require('./store');

const DB_DIALECT = (process.env.DB_DIALECT || 'sqlite').toLowerCase();
if (!['mysql', 'sqlite'].includes(DB_DIALECT)) {
  throw new Error(`Unsupported DB_DIALECT: ${DB_DIALECT}`);
}
const isMySql = DB_DIALECT === 'mysql';
if (isMySql) {
  for (const name of ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DATABASE']) {
    if (!process.env[name]) throw new Error(`${name} is required when DB_DIALECT=mysql`);
  }
}

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'stylife.db');
if (!isMySql) {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

const mysqlOptions = {
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
};
if (isMySql && process.env.MYSQL_SSL_CA) {
  mysqlOptions.ssl = { ca: fs.readFileSync(process.env.MYSQL_SSL_CA, 'utf8') };
} else if (isMySql && process.env.MYSQL_SSL !== 'false') {
  mysqlOptions.ssl = {};
}

const db = isMySql ? mysql.createPool(mysqlOptions) : new sqlite3.Database(DB_PATH);

function databaseQueries(connection, mysqlConnection = isMySql) {
  return {
    async queryGet(sql, params = []) {
      if (mysqlConnection) {
        const [rows] = await connection.query(sql, params);
        return rows[0];
      }
      return new Promise((resolve, reject) => {
        connection.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
      });
    },
    async queryAll(sql, params = []) {
      if (mysqlConnection) {
        const [rows] = await connection.query(sql, params);
        return rows;
      }
      return new Promise((resolve, reject) => {
        connection.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
      });
    },
    async queryRun(sql, params = []) {
      if (mysqlConnection) {
        const [result] = await connection.query(sql, params);
        return { lastID: result.insertId, changes: result.affectedRows };
      }
      return new Promise((resolve, reject) => {
        connection.run(sql, params, function (err) {
          if (err) reject(err);
          else resolve({ lastID: this.lastID, changes: this.changes });
        });
      });
    },
  };
}

if (!isMySql) db.configure('busyTimeout', 5000);
const { queryGet, queryAll, queryRun } = databaseQueries(db);

async function withTransaction(work) {
  if (isMySql) {
    const connection = await db.getConnection();
    const queries = databaseQueries(connection);
    try {
      await connection.beginTransaction();
      const result = await work(queries);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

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

async function closeDatabase() {
  if (isMySql) {
    await db.end();
    return;
  }
  await new Promise((resolve, reject) => db.close((error) => error ? reject(error) : resolve()));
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
  if (!isMySql) {
    await queryRun('PRAGMA journal_mode = WAL;');
    await queryRun('PRAGMA foreign_keys = ON;');
  }
  const idType = isMySql ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
  const dateType = 'DATETIME';
  const tableOptions = isMySql ? ' ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4' : '';

  // 1. Products table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS products (
      id ${idType},
      slug VARCHAR(191) UNIQUE NOT NULL,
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
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 2. Product Variants table (Price, Stock & Size)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id ${idType},
      product_id INTEGER NOT NULL,
      size_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      price INTEGER NOT NULL, -- in BDT (৳)
      regular_price INTEGER,
      stock INTEGER NOT NULL DEFAULT 0,
      sku VARCHAR(191) UNIQUE NOT NULL,
      is_default INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )${tableOptions};
  `);

  // 3. Customers table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS customers (
      id ${idType},
      name TEXT NOT NULL,
      phone VARCHAR(191) UNIQUE NOT NULL,
      email TEXT,
      address TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 4. Orders table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS orders (
      id ${idType},
      order_code VARCHAR(191) UNIQUE NOT NULL,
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
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP,
      updated_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 5. Order Items table (Price snapshots preserved forever)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS order_items (
      id ${idType},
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
    )${tableOptions};
  `);

  // 6. Order Status History (Audit trail of fulfillment)
  await queryRun(`
    CREATE TABLE IF NOT EXISTS order_status_history (
      id ${idType},
      order_id INTEGER NOT NULL,
      previous_status TEXT,
      new_status TEXT NOT NULL,
      comment TEXT,
      created_by TEXT DEFAULT 'system',
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )${tableOptions};
  `);

  // 7. Inventory Movements table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS inventory_movements (
      id ${idType},
      variant_id INTEGER NOT NULL,
      change_type TEXT NOT NULL, -- 'order_placed', 'order_cancelled', 'admin_adjustment', 'restock'
      quantity INTEGER NOT NULL,
      previous_stock INTEGER NOT NULL,
      new_stock INTEGER NOT NULL,
      reason TEXT,
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    )${tableOptions};
  `);

  // 8. Admin Users table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id ${idType},
      username VARCHAR(191) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin', -- 'superadmin', 'admin', 'manager'
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 9. Admin Audit Logs table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id ${idType},
      admin_username TEXT,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 10. Store Settings table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS store_settings (
      \`key\` VARCHAR(191) PRIMARY KEY,
      \`value\` TEXT NOT NULL,
      updated_at ${dateType} DEFAULT CURRENT_TIMESTAMP
    )${tableOptions};
  `);

  // 11. Notifications table
  await queryRun(`
    CREATE TABLE IF NOT EXISTS notifications (
      id ${idType},
      order_id INTEGER NOT NULL,
      channel TEXT NOT NULL, -- 'whatsapp_manual', 'whatsapp_api', 'email'
      status TEXT NOT NULL, -- 'prepared', 'sent', 'failed'
      recipient TEXT NOT NULL,
      payload TEXT,
      created_at ${dateType} DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )${tableOptions};
  `);

  for (const [key, value] of Object.entries({ ...settings, ...runtimeSettings })) {
    const insertSetting = isMySql
      ? 'INSERT IGNORE INTO store_settings (`key`, `value`) VALUES (?, ?);'
      : 'INSERT INTO store_settings (`key`, `value`) VALUES (?, ?) ON CONFLICT (`key`) DO NOTHING;';
    await queryRun(insertSetting, [key, value]);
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
  isMySql,
  queryGet,
  queryAll,
  queryRun,
  closeDatabase,
  hashPassword,
  verifyPassword,
  initDatabase,
  withTransaction,
};
