require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const crypto = require('crypto');
const {
  queryGet,
  queryAll,
  queryRun,
  verifyPassword,
  initDatabase,
  isMySql,
  withTransaction,
} = require('./db');
const { deliveryFees, deliveryZoneNames, runtimeSettings } = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Simple in-memory session store mapped to user
const activeSessions = new Map();

// Create a random session token
function createSession(userId, username, role) {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const sessionData = {
    userId,
    username,
    role,
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  activeSessions.set(sessionId, sessionData);
  return sessionId;
}

function authMiddleware(req, res, next) {
  const token = req.cookies?.stylife_admin_session || req.headers['x-admin-token'];
  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized: Admin session required' });
  }
  const session = activeSessions.get(token);
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return res.status(401).json({ error: 'Session expired' });
  }
  req.admin = session;
  next();
}

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve static assets
app.use('/assets', express.static(path.join(__dirname, '..', 'public', 'assets')));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Admin portal page route
app.get(['/admin', '/admin.html'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});

// ----------------------------------------------------
// Public Store API Endpoints
// ----------------------------------------------------

// 1. Get all products with variants
app.get('/api/products', async (req, res) => {
  try {
    const products = await queryAll(`
      SELECT p.* FROM products p
      WHERE p.is_active = 1
      ORDER BY p.is_featured DESC, p.id ASC;
    `);

    const variants = await queryAll(`
      SELECT * FROM product_variants
      WHERE is_active = 1
      ORDER BY sort_order ASC;
    `);

    // Group variants by product_id
    const variantsByProduct = {};
    for (const v of variants) {
      if (!variantsByProduct[v.product_id]) {
        variantsByProduct[v.product_id] = [];
      }
      variantsByProduct[v.product_id].push(v);
    }

    const fullProducts = products.map((p) => ({
      ...p,
      variants: variantsByProduct[p.id] || [],
    }));

    res.json(fullProducts);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

// 2. Get single product by slug
app.get('/api/products/:slug', async (req, res) => {
  try {
    const product = await queryGet('SELECT * FROM products WHERE slug = ? AND is_active = 1;', [req.params.slug]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const variants = await queryAll('SELECT * FROM product_variants WHERE product_id = ? AND is_active = 1 ORDER BY sort_order ASC;', [product.id]);
    res.json({ ...product, variants });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Failed to load product' });
  }
});

// 3. Store settings (fees, contact, addresses)
app.get('/api/settings', async (req, res) => {
  try {
    const rows = await queryAll('SELECT `key`, `value` FROM store_settings;');
    const settings = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    res.json({ ...settings, ...runtimeSettings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

// Checkout uses the current sale price and commits each size's stock with the order.
app.post('/api/checkout', async (req, res) => {
  const {
    customer_name,
    customer_phone,
    customer_email,
    delivery_address,
    delivery_zone,
    payment_method,
    order_notes,
    items,
  } = req.body || {};

  if (typeof customer_name !== 'string' || customer_name.trim().length < 2) {
    return res.status(400).json({ error: 'দয়া করে আপনার পূর্ণ নাম লিখুন।' });
  }

  const cleanPhone = typeof customer_phone === 'string' ? customer_phone.replace(/[\s\-\+]/g, '') : '';
  if (!/^(?:8801|01)[3-9]\d{8}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' });
  }
  const normalizedPhone = cleanPhone.startsWith('8801') ? cleanPhone.slice(2) : cleanPhone;

  if (typeof delivery_address !== 'string' || delivery_address.trim().length < 5) {
    return res.status(400).json({ error: 'সম্পূর্ণ ডেলিভারি ঠিকানা প্রদান করুন।' });
  }

  if (!Object.hasOwn(deliveryFees, delivery_zone)) {
    return res.status(400).json({ error: 'ডেলিভারি এলাকা নির্বাচন করুন।' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'আপনার ব্যাগ খালি।' });
  }

  const quantities = new Map();
  for (const item of items) {
    const variantId = Number(item?.variant_id);
    const quantity = Number(item?.quantity) + (quantities.get(variantId) || 0);
    if (!Number.isSafeInteger(variantId) || variantId <= 0 ||
        !Number.isSafeInteger(Number(item?.quantity)) || Number(item.quantity) <= 0 ||
        !Number.isSafeInteger(quantity)) {
      return res.status(400).json({ error: 'পণ্যের সাইজ বা পরিমাণ সঠিক নয়।' });
    }
    quantities.set(variantId, quantity);
  }

  const name = customer_name.trim();
  const address = delivery_address.trim();
  const email = typeof customer_email === 'string' ? customer_email.trim() : null;
  const notes = typeof order_notes === 'string' ? order_notes.trim() : null;
  const delivery_fee = deliveryFees[delivery_zone];
  const payment = ['cod', 'bkash', 'nagad', 'rocket'].includes(payment_method) ? payment_method : 'cod';
  const paymentStatus = payment === 'cod' ? 'unpaid' : 'pending_verification';

  try {
    const result = await withTransaction(async ({ queryGet, queryRun }) => {
      const orderItems = [];
      for (const [variantId, quantity] of quantities) {
        const variant = await queryGet(`
          SELECT v.*, p.name_bn, p.name_en
          FROM product_variants v
          JOIN products p ON v.product_id = p.id
          WHERE v.id = ? AND v.is_active = 1 AND p.is_active = 1
          ${isMySql ? 'FOR UPDATE' : ''};
        `, [variantId]);

        if (!variant) return { error: 'নির্বাচিত পণ্য বা সাইজটি এখন পাওয়া যাচ্ছে না।' };
        if (variant.stock < quantity) {
          return { error: `“${variant.name_bn} (${variant.size_label})” স্টকে আছে ${variant.stock}টি।` };
        }

        orderItems.push({ ...variant, quantity, lineTotal: variant.price * quantity });
      }

      const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const total = subtotal + delivery_fee;
      const code = `STY-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const { lastID: orderId } = await queryRun(`
        INSERT INTO orders (
          order_code, customer_name, customer_phone, customer_email,
          delivery_address, delivery_zone, delivery_fee, subtotal, total_amount,
          payment_method, payment_status, order_status, order_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?);
      `, [code, name, normalizedPhone, email, address, delivery_zone, delivery_fee,
        subtotal, total, payment, paymentStatus, notes]);

      for (const item of orderItems) {
        await queryRun(`
          INSERT INTO order_items (
            order_id, product_id, variant_id, product_name_bn, product_name_en,
            size_label, unit_price, quantity, total_price
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
        `, [orderId, item.product_id, item.id, item.name_bn, item.name_en,
          item.size_label, item.price, item.quantity, item.lineTotal]);

        const newStock = item.stock - item.quantity;
        await queryRun('UPDATE product_variants SET stock = ? WHERE id = ?;', [newStock, item.id]);
        await queryRun(`
          INSERT INTO inventory_movements (variant_id, change_type, quantity, previous_stock, new_stock, reason)
          VALUES (?, 'order_placed', ?, ?, ?, ?);
        `, [item.id, -item.quantity, item.stock, newStock, `Customer order ${code}`]);
      }

      const upsertCustomer = isMySql
        ? `
          INSERT INTO customers (name, phone, email, address, delivery_zone)
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            email = COALESCE(VALUES(email), customers.email),
            address = VALUES(address),
            delivery_zone = VALUES(delivery_zone);
        `
        : `
          INSERT INTO customers (name, phone, email, address, delivery_zone)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(phone) DO UPDATE SET
            name = excluded.name,
            email = coalesce(excluded.email, customers.email),
            address = excluded.address,
            delivery_zone = excluded.delivery_zone;
        `;
      await queryRun(upsertCustomer, [name, normalizedPhone, email, address, delivery_zone]);

      await queryRun(`
        INSERT INTO order_status_history (order_id, previous_status, new_status, comment, created_by)
        VALUES (?, NULL, 'pending', 'Order placed by customer via website', 'customer');
      `, [orderId]);

      const itemSummaries = orderItems
        .map((item) => `• ${item.name_bn} (${item.size_label}) × ${item.quantity} = ৳${item.lineTotal}`)
        .join('\n');

      const whatsappText = [
        '*Stylife — নতুন অর্ডার*',
        `অর্ডার কোড: *${code}*`,
        `ক্রেতার নাম: ${name}`,
        `মোবাইল: ${normalizedPhone}`,
        `ঠিকানা: ${address} (${deliveryZoneNames[delivery_zone]})`,
        '',
        itemSummaries,
        '',
        `পণ্যের মূল্য: ৳${subtotal}`,
        `ডেলিভারি চার্জ: ৳${delivery_fee}`,
        `*সর্বমোট: ৳${total}*`,
        `পেমেন্ট মাধ্যম: ${payment.toUpperCase()}`,
        ...(payment === 'cod' ? [] : ['ট্রানজেকশন আইডি: ']),
      ].join('\n');

      await queryRun(`
        INSERT INTO notifications (order_id, channel, status, recipient, payload)
        VALUES (?, 'whatsapp_manual', 'prepared', ?, ?);
      `, [orderId, runtimeSettings.contact_whatsapp, whatsappText]);

      const encodedMessage = encodeURIComponent(whatsappText);
      return {
        success: true,
        order_code: code,
        order_id: orderId,
        customer_name: name,
        customer_phone: normalizedPhone,
        subtotal,
        delivery_fee,
        delivery_zone,
        total_amount: total,
        payment_method: payment,
        payment_status: paymentStatus,
        order_status: 'pending',
        whatsapp_text: encodedMessage,
        whatsapp_url: `https://wa.me/${runtimeSettings.contact_whatsapp}?text=${encodedMessage}`,
        ...(payment === 'cod' ? {} : { payment_number: runtimeSettings.mobile_payment_number }),
      };
    });

    return res.status(result.error ? 400 : 201).json(result);
  } catch (err) {
    console.error('Checkout error:', err);
    return res.status(500).json({ error: 'অর্ডার সম্পন্ন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' });
  }
});

// 5. Protected Customer Order Tracking (requires Order Code + Phone)
app.post('/api/orders/track', async (req, res) => {
  try {
    const { order_code, phone } = req.body;
    if (!order_code || !phone) {
      return res.status(400).json({ error: 'অর্ডার কোড এবং মোবাইল নম্বর আবশ্যক (Order code & phone required).' });
    }

    const cleanPhone = (phone || '').replace(/[\s\-\+]/g, '');
    const normalizedPhone = cleanPhone.startsWith('8801') ? cleanPhone.slice(2) : cleanPhone;

    const order = await queryGet(`
      SELECT * FROM orders
      WHERE UPPER(order_code) = UPPER(?) AND customer_phone = ?;
    `, [order_code.trim(), normalizedPhone]);

    if (!order) {
      return res.status(404).json({ error: 'কোনো অর্ডার খুঁজে পাওয়া যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।' });
    }

    const items = await queryAll('SELECT * FROM order_items WHERE order_id = ?;', [order.id]);
    const history = await queryAll('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC;', [order.id]);

    res.json({
      order_code: order.order_code,
      customer_name: order.customer_name,
      delivery_address: order.delivery_address,
      delivery_zone: order.delivery_zone,
      delivery_fee: order.delivery_fee,
      subtotal: order.subtotal,
      total_amount: order.total_amount,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      created_at: order.created_at,
      items,
      history,
    });
  } catch (err) {
    console.error('Tracking error:', err);
    res.status(500).json({ error: 'Failed to retrieve order status' });
  }
});

// ----------------------------------------------------
// Admin Authentication & Endpoints (Protected)
// ----------------------------------------------------

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const admin = await queryGet('SELECT * FROM admin_users WHERE username = ?;', [username.trim()]);
    if (!admin || !verifyPassword(password, admin.password_hash, admin.salt)) {
      // Log failed attempt
      await queryRun(`
        INSERT INTO audit_logs (admin_username, action, details, ip_address)
        VALUES (?, 'login_failed', 'Invalid credentials attempt', ?);
      `, [username, req.ip]);
      return res.status(401).json({ error: 'Invalid admin username or password' });
    }

    const sessionToken = createSession(admin.id, admin.username, admin.role);

    // Set HTTP-only cookie
    res.cookie('stylife_admin_session', sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    await queryRun(`
      INSERT INTO audit_logs (admin_username, action, details, ip_address)
      VALUES (?, 'login_success', 'Admin session created', ?);
    `, [admin.username, req.ip]);

    res.json({
      success: true,
      token: sessionToken,
      user: {
        id: admin.id,
        username: admin.username,
        full_name: admin.full_name,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Login process error' });
  }
});

// Admin Logout
app.post('/api/admin/logout', (req, res) => {
  const token = req.cookies?.stylife_admin_session || req.headers['x-admin-token'];
  if (token) {
    activeSessions.delete(token);
  }
  res.clearCookie('stylife_admin_session');
  res.json({ success: true });
});

// Admin Session Check
app.get('/api/admin/me', authMiddleware, (req, res) => {
  res.json({
    user: {
      userId: req.admin.userId,
      username: req.admin.username,
      role: req.admin.role,
    },
  });
});

// Admin Dashboard Stats
app.get('/api/admin/stats', authMiddleware, async (req, res) => {
  try {
    const totalOrders = await queryGet('SELECT COUNT(*) as cnt FROM orders;');
    const pendingOrders = await queryGet("SELECT COUNT(*) as cnt FROM orders WHERE order_status = 'pending';");
    const totalRevenue = await queryGet("SELECT COALESCE(SUM(total_amount), 0) as rev FROM orders WHERE order_status NOT IN ('cancelled');");
    const lowStockItems = await queryAll('SELECT v.*, p.name_bn, p.name_en FROM product_variants v JOIN products p ON v.product_id = p.id WHERE v.stock < 15;');

    const statusCounts = await queryAll(`
      SELECT order_status, COUNT(*) as count
      FROM orders
      GROUP BY order_status;
    `);

    res.json({
      total_orders: totalOrders.cnt,
      pending_orders: pendingOrders.cnt,
      total_revenue: totalRevenue.rev,
      low_stock_count: lowStockItems.length,
      low_stock_items: lowStockItems,
      status_counts: statusCounts,
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch admin statistics' });
  }
});

// Admin Orders List & Filter
app.get('/api/admin/orders', authMiddleware, async (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      sql += ' AND order_status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (order_code LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY created_at DESC LIMIT 100;';

    const orders = await queryAll(sql, params);

    // Fetch items for each order
    for (const ord of orders) {
      ord.items = await queryAll('SELECT * FROM order_items WHERE order_id = ?;', [ord.id]);
    }

    res.json(orders);
  } catch (err) {
    console.error('Admin orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Admin Update Order Status
app.patch('/api/admin/orders/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, comment, payment_status } = req.body;
    const orderId = req.params.id;

    const currentOrder = await queryGet('SELECT * FROM orders WHERE id = ?;', [orderId]);
    if (!currentOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updates = [];
    const params = [];

    if (status) {
      updates.push('order_status = ?');
      params.push(status);
    }
    if (payment_status) {
      updates.push('payment_status = ?');
      params.push(payment_status);
    }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    params.push(orderId);

    await queryRun(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?;`, params);

    if (status && status !== currentOrder.order_status) {
      await queryRun(`
        INSERT INTO order_status_history (order_id, previous_status, new_status, comment, created_by)
        VALUES (?, ?, ?, ?, ?);
      `, [
        orderId,
        currentOrder.order_status,
        status,
        comment || `Status updated to ${status} by admin`,
        req.admin.username,
      ]);
    }

    await queryRun(`
      INSERT INTO audit_logs (admin_username, action, details, ip_address)
      VALUES (?, 'update_order_status', ?, ?);
    `, [
      req.admin.username,
      `Order ${currentOrder.order_code} updated to status: ${status || 'unchanged'}, payment: ${payment_status || 'unchanged'}`,
      req.ip,
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Admin Products & Stock Update
app.get('/api/admin/products', authMiddleware, async (req, res) => {
  try {
    const products = await queryAll('SELECT * FROM products ORDER BY id ASC;');
    const variants = await queryAll('SELECT * FROM product_variants ORDER BY product_id ASC, sort_order ASC;');

    const varsByProd = {};
    for (const v of variants) {
      if (!varsByProd[v.product_id]) varsByProd[v.product_id] = [];
      varsByProd[v.product_id].push(v);
    }

    const result = products.map((p) => ({
      ...p,
      variants: varsByProd[p.id] || [],
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Admin Update Variant Price and Stock
app.patch('/api/admin/variants/:id', authMiddleware, async (req, res) => {
  try {
    const variantId = req.params.id;
    const { price, regular_price, stock, is_active } = req.body;

    const current = await queryGet(`
      SELECT v.*, p.name_bn, p.name_en
      FROM product_variants v
      JOIN products p ON v.product_id = p.id
      WHERE v.id = ?;
    `, [variantId]);

    if (!current) {
      return res.status(404).json({ error: 'Variant not found' });
    }

    const updates = [];
    const params = [];

    if (price !== undefined) {
      const p = parseInt(price, 10);
      if (isNaN(p) || p <= 0) return res.status(400).json({ error: 'Invalid price' });
      updates.push('price = ?');
      params.push(p);
    }

    if (regular_price !== undefined) {
      const regular = regular_price === null || regular_price === '' ? null : Number(regular_price);
      if (regular !== null && (!Number.isSafeInteger(regular) || regular <= 0)) {
        return res.status(400).json({ error: 'Invalid regular price' });
      }
      updates.push('regular_price = ?');
      params.push(regular);
    }

    if (stock !== undefined) {
      const s = parseInt(stock, 10);
      if (isNaN(s) || s < 0) return res.status(400).json({ error: 'Invalid stock' });
      updates.push('stock = ?');
      params.push(s);

      // Record inventory movement
      const diff = s - current.stock;
      if (diff !== 0) {
        await queryRun(`
          INSERT INTO inventory_movements (variant_id, change_type, quantity, previous_stock, new_stock, reason)
          VALUES (?, 'admin_adjustment', ?, ?, ?, ?);
        `, [
          variantId,
          diff,
          current.stock,
          s,
          `Stock adjustment by admin ${req.admin.username}`,
        ]);
      }
    }

    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }

    if (updates.length > 0) {
      params.push(variantId);
      await queryRun(`UPDATE product_variants SET ${updates.join(', ')} WHERE id = ?;`, params);
    }

    await queryRun(`
      INSERT INTO audit_logs (admin_username, action, details, ip_address)
      VALUES (?, 'update_variant', ?, ?);
    `, [
      req.admin.username,
      `Variant ${current.sku} updated: price=${price || current.price}, stock=${stock ?? current.stock}`,
      req.ip,
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error('Variant update error:', err);
    res.status(500).json({ error: 'Failed to update variant' });
  }
});

// Admin Data Export (JSON Backup)
app.get('/api/admin/export', authMiddleware, async (req, res) => {
  try {
    const products = await queryAll('SELECT * FROM products;');
    const variants = await queryAll('SELECT * FROM product_variants;');
    const orders = await queryAll('SELECT * FROM orders;');
    const orderItems = await queryAll('SELECT * FROM order_items;');
    const customers = await queryAll('SELECT * FROM customers;');
    const movements = await queryAll('SELECT * FROM inventory_movements;');
    const history = await queryAll('SELECT * FROM order_status_history;');

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=stylife-backup-${Date.now()}.json`);
    res.json({
      exported_at: new Date().toISOString(),
      brand: 'Stylife',
      products,
      variants,
      orders,
      order_items: orderItems,
      customers,
      inventory_movements: movements,
      order_status_history: history,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to export database' });
  }
});

// Fallback to index.html for SPA frontend routing
app.use((req, res) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/assets/')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Start Server after DB Init
async function startServer() {
  await initDatabase();
  app.listen(PORT, HOST, () => {
    console.log(`Stylife Production Server running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
