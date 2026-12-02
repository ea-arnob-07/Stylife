const assert = require('node:assert/strict');
const { before, after, test } = require('node:test');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const testDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'stylife-test-'));
process.env.DB_PATH = path.join(testDirectory, 'test.db');
process.env.ADMIN_PASSWORD = randomBytes(24).toString('hex');
process.env.NODE_ENV = 'test';
process.env.DELIVERY_FEE_COXS_BAZAR = '70';
process.env.DELIVERY_FEE_OUTSIDE_COXS_BAZAR = '150';
process.env.HOTLINE_PHONE = '01711237482';
process.env.WHATSAPP_PHONE = '8801711237482';
process.env.MOBILE_PAYMENT_NUMBER = '01313602221';
process.env.SUPPORT_EMAIL = 'shafiulazam7482@gmail.com';

const { app } = require('../server/server');
const { db, initDatabase, queryGet, queryAll, queryRun } = require('../server/db');

let server;
let baseUrl;
let catalogue;

before(async () => {
  await initDatabase();
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  catalogue = await (await fetch(`${baseUrl}/api/products`)).json();
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await new Promise((resolve, reject) => db.close((error) => error ? reject(error) : resolve()));
  fs.rmSync(testDirectory, { recursive: true, force: true });
});

async function request(url, data, method = 'POST', token) {
  const response = await fetch(`${baseUrl}${url}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'x-admin-token': token } : {}),
    },
    body: JSON.stringify(data),
  });
  return { status: response.status, body: await response.json() };
}

function size(slug, label) {
  return catalogue.find((product) => product.slug === slug).variants.find((variant) => variant.size_label === label);
}

function checkout(items, fields = {}) {
  return request('/api/checkout', {
    customer_name: 'Test Shopper',
    customer_phone: '01700000001',
    delivery_address: 'Test address, Cox’s Bazar',
    delivery_zone: 'coxs_bazar',
    payment_method: 'cod',
    items,
    ...fields,
  });
}

test('Seven products in five categories include 27 sizes and valid images', async () => {
  assert.equal(catalogue.length, 7);
  assert.deepEqual([...new Set(catalogue.map((product) => product.category))],
    ['polo', 'tshirt', 'pants', 'shoes', 'accessories']);
  assert.equal(catalogue.flatMap((product) => product.variants).length, 27);
  assert.equal(size('classic-navy-polo', 'M').price, 650);
  assert.equal(size('classic-navy-polo', 'M').regular_price, 850);
  assert.equal(size('ivory-tipped-polo', 'L').price, 750);

  for (const product of catalogue) {
    assert.equal(product.variants.filter((variant) => variant.is_default).length, 1);
    const response = await fetch(`${baseUrl}${product.primary_image}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/webp');
  }
});

test('Storefront links and store settings use the supplied Stylife details', async () => {
  const html = await (await fetch(baseUrl)).text();
  assert.match(html, /<title>Stylife/);
  assert.match(html, /https:\/\/facebook\.com\/ea\.arnob\.07/);
  assert.match(html, /https:\/\/www\.instagram\.com\/estiuk_arnob_\?avpt=bGdqdDIxNmRnNzc1&amp;utm_source=qr/);
  const settings = await (await fetch(`${baseUrl}/api/settings`)).json();
  assert.equal(settings.contact_whatsapp, '8801711237482');
  assert.equal(settings.contact_email, 'shafiulazam7482@gmail.com');
  assert.equal(settings.mobile_payment_number, '01313602221');
  assert.match(settings.business_address, /এন্ডারসন রোড.*ইউজানা সেন্টার.*কক্সবাজার/);
});

test('Polo Duo checkout snapshots both sizes at their sale prices and supports tracking', async () => {
  const navy = size('classic-navy-polo', 'M');
  const ivory = size('ivory-tipped-polo', 'L');
  const result = await checkout([
    { variant_id: navy.id, quantity: 1, price: 999 },
    { variant_id: ivory.id, quantity: 1 },
  ]);
  assert.equal(result.status, 201);
  const order = result.body;
  assert.match(order.order_code, /^STY-\d{4}-[A-F0-9]{8}$/);
  assert.equal(order.subtotal, 1400);
  assert.equal(order.delivery_fee, 70);
  assert.equal(order.total_amount, 1470);
  assert.equal(order.payment_status, 'unpaid');
  const orderItems = await queryAll('SELECT * FROM order_items WHERE order_id = ? ORDER BY id;', [order.order_id]);
  assert.deepEqual(orderItems.map((item) => [item.size_label, item.unit_price]), [['M', 650], ['L', 750]]);
  const movement = await queryGet(
    'SELECT * FROM inventory_movements WHERE variant_id = ? ORDER BY id DESC LIMIT 1;',
    [navy.id]
  );
  assert.equal(movement.change_type, 'order_placed');
  assert.equal(movement.new_stock, navy.stock - 1);

  const tracking = await request('/api/orders/track', { order_code: order.order_code, phone: '01700000001' });
  assert.equal(tracking.status, 200);
  assert.equal(tracking.body.items.length, 2);
  const otherPhone = await request('/api/orders/track', { order_code: order.order_code, phone: '01700000002' });
  assert.equal(otherPhone.status, 404);
});

test('Three mobile payment methods show the configured number and await verification', async () => {
  const variant = size('navy-cotton-cap', 'One size');
  for (const method of ['bkash', 'nagad', 'rocket']) {
    const result = await checkout([{ variant_id: variant.id, quantity: 1 }], {
      delivery_zone: 'outside_coxs_bazar',
      payment_method: method,
    });
    assert.equal(result.status, 201);
    assert.equal(result.body.delivery_fee, 150);
    assert.equal(result.body.total_amount, 500);
    assert.equal(result.body.payment_method, method);
    assert.equal(result.body.payment_status, 'pending_verification');
    assert.equal(result.body.payment_number, '01313602221');
    assert.match(result.body.whatsapp_url, /^https:\/\/wa\.me\/8801711237482\?text=/);
  }
});

test('Checkout validates phone, quantity, and combined stock for repeated sizes', async () => {
  const variant = size('ivory-court-sneakers', 'EU 42');
  assert.equal((await checkout([{ variant_id: variant.id, quantity: 1 }], { customer_phone: '12345' })).status, 400);
  assert.equal((await checkout([{ variant_id: variant.id, quantity: -5 }])).status, 400);
  assert.equal((await checkout([
    { variant_id: variant.id, quantity: variant.stock },
    { variant_id: variant.id, quantity: 1 },
  ])).status, 400);
  const stored = await queryGet('SELECT stock FROM product_variants WHERE id = ?;', [variant.id]);
  assert.equal(stored.stock, variant.stock);
});

test('Concurrent orders for the last unit of one size reserve it once', async () => {
  const variant = size('sand-chinos', '36');
  await queryRun('UPDATE product_variants SET stock = 1 WHERE id = ?;', [variant.id]);
  const item = [{ variant_id: variant.id, quantity: 1 }];
  const orders = await Promise.all([
    checkout(item),
    checkout(item, { customer_phone: '01900000002' }),
  ]);
  assert.deepEqual(orders.map((order) => order.status).sort(), [201, 400]);
  assert.equal((await queryGet('SELECT stock FROM product_variants WHERE id = ?;', [variant.id])).stock, 0);
});

test('Admin login protects inventory and supports updating the size price and stock', async () => {
  const url = `${baseUrl}/api/admin/orders`;
  assert.equal((await fetch(url)).status, 401);
  assert.equal((await request('/api/admin/login', { username: 'admin', password: 'Invalid password' })).status, 401);
  const login = await request('/api/admin/login', { username: 'admin', password: process.env.ADMIN_PASSWORD });
  assert.equal(login.status, 200);
  assert.equal((await fetch(url, { headers: { 'x-admin-token': login.body.token } })).status, 200);

  const variant = size('brown-buckle-belt', '36–42');
  const updated = await request(`/api/admin/variants/${variant.id}`,
    { price: 400, regular_price: 500, stock: 9 }, 'PATCH', login.body.token);
  assert.equal(updated.status, 200);
  assert.deepEqual(await queryGet('SELECT price, regular_price, stock FROM product_variants WHERE id = ?;', [variant.id]),
    { price: 400, regular_price: 500, stock: 9 });
});
