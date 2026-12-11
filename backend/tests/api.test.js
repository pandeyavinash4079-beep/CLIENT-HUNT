const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { initDb, queryOne, resetInstance } = require('../src/db/database');
const { seedDatabase } = require('../src/db/seed');
const { createApp } = require('../src/app');

let server;
let baseUrl;

async function request(path, { method = 'GET', body, token, guestId, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (guestId) headers['x-guest-id'] = guestId;
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, headers: res.headers, data };
}

describe('MODAVÉ E-Commerce Backend Integration Tests', () => {
  before(async () => {
    await initDb(':memory:');
    seedDatabase({ reset: true });
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    resetInstance();
  });

  it('Module 2 & 3: returns dynamic Snitch catalog categories, 16 products, filters & variants', async () => {
    const catRes = await request('/api/products/categories');
    assert.equal(catRes.status, 200);
    assert.deepEqual(
      catRes.data.categories.map((c) => c.name),
      ['Shirts & Overshirts', 'Jackets & Polos', 'Jeans & Bottomwear', 'Footwear & Accessories']
    );

    const allRes = await request('/api/products');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.data.count, 16);
    assert.ok(allRes.data.filters.sizes.length > 0);

    const shirtsRes = await request('/api/products?category=Shirts%20%26%20Overshirts');
    assert.equal(shirtsRes.status, 200);
    assert.equal(shirtsRes.data.count, 4);

    const searchRes = await request('/api/products?search=overshirt');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.count >= 2);

    const detailRes = await request('/api/products/box-fit-100-cotton-textured-shirt');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.data.product.variants.length, 11);

    const missingRes = await request('/api/products/nonexistent-item');
    assert.equal(missingRes.status, 404);
  });

  it('Module 1 & Dynamic Catalog CRUD: registers, logs in, creates/edits/deletes dynamic products & stock', async () => {
    const badReg = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'bad-email', password: '123' },
    });
    assert.equal(badReg.status, 400);

    const regRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Rohan Mehta',
        email: 'rohan@example.com',
        password: 'Password@123',
        phone: '9811223344',
      },
    });
    assert.equal(regRes.status, 201);
    const token = regRes.data.token;

    const dupRes = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Rohan', email: 'rohan@example.com', password: 'Password@123' },
    });
    assert.equal(dupRes.status, 409);

    const profileRes = await request('/api/auth/profile', {
      method: 'PUT',
      token,
      body: {
        name: 'Rohan Mehta',
        phone: '9811223344',
        address_line1: '18 Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      },
    });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.data.user.city, 'Mumbai');

    // Dynamic Product Creation
    const createProd = await request('/api/products', {
      method: 'POST',
      token,
      body: {
        name: 'Olive Utility Shacket',
        category: 'Shirts & Overshirts',
        price: 2199,
        compare_at_price: 2699,
        short_description: 'Structured olive cotton twill shacket.',
        image_url: '/images/snitch/magnetic-ambition-overshirt.jpg',
        is_featured: true,
        variants: [{ size: 'M', color_name: 'Olive', color_hex: '#556B2F', stock: 5 }],
      },
    });
    assert.equal(createProd.status, 201);
    const createdId = createProd.data.product.id;
    const variantId = createProd.data.product.variants[0].id;

    // Live Stock Update
    const stockRes = await request(`/api/products/variants/${variantId}/stock`, {
      method: 'PATCH',
      token,
      body: { stock: 12 },
    });
    assert.equal(stockRes.status, 200);
    assert.equal(stockRes.data.variant.stock, 12);

    // Delete dynamic product cleanly
    const delRes = await request(`/api/products/${createdId}`, {
      method: 'DELETE',
      token,
    });
    assert.equal(delRes.status, 200);
  });

  it('Module 4: enforces stock bounds, merges guest cart on login, and applies MODAVE20 promo accurately', async () => {
    const guestId = 'guest_test_session_001';
    const detail = await request('/api/products/box-fit-100-cotton-textured-shirt');
    const outOfStockVariant = detail.data.product.variants.find((v) => v.stock === 0);
    const availableVariant = detail.data.product.variants.find((v) => v.sku === '4MSS4567-01-CRM-XS'); // stock 5

    const oosRes = await request('/api/cart/items', {
      method: 'POST',
      guestId,
      body: { productId: detail.data.product.id, variantId: outOfStockVariant.id, quantity: 1 },
    });
    assert.equal(oosRes.status, 409);

    const overStockRes = await request('/api/cart/items', {
      method: 'POST',
      guestId,
      body: { productId: detail.data.product.id, variantId: availableVariant.id, quantity: 6 },
    });
    assert.equal(overStockRes.status, 409);

    const addRes = await request('/api/cart/items', {
      method: 'POST',
      guestId,
      body: { productId: detail.data.product.id, variantId: availableVariant.id, quantity: 2 },
    });
    assert.equal(addRes.status, 201);
    assert.equal(addRes.data.cart.subtotal, 1199 * 2);
    assert.equal(addRes.data.cart.shipping_fee, 0);

    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      guestId,
      body: { email: 'rohan@example.com', password: 'Password@123' },
    });
    assert.equal(loginRes.status, 200);
    const token = loginRes.data.token;

    const userCart = await request('/api/cart', { token });
    assert.equal(userCart.data.cart.item_count, 2);

    const promoRes = await request('/api/cart/promo', {
      method: 'POST',
      token,
      body: { code: 'MODAVE20' },
    });
    assert.equal(promoRes.status, 200);
    assert.equal(promoRes.data.cart.discount_amount, 480); // 20% of 2398 = 479.6 -> 480
    assert.equal(promoRes.data.cart.shipping_fee, 99); // net 1918 < 1999 free shipping threshold
    assert.equal(promoRes.data.cart.total_amount, 2017);
  });

  it('Module 5: places order transactionally, decrements stock, clears cart, and stores order history', async () => {
    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'rohan@example.com', password: 'Password@123' },
    });
    const token = loginRes.data.token;

    const guestOrderAttempt = await request('/api/orders', { method: 'POST', body: {} });
    assert.equal(guestOrderAttempt.status, 401);

    const orderRes = await request('/api/orders', {
      method: 'POST',
      token,
      body: {
        shipping_name: 'Rohan Mehta',
        shipping_email: 'rohan@example.com',
        shipping_phone: '9811223344',
        address_line1: '18 Linking Road, Bandra West',
        address_line2: 'Floor 3',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        payment_method: 'UPI',
        save_address: true,
      },
    });
    assert.equal(orderRes.status, 201);
    assert.match(orderRes.data.order.order_number, /^MDV-\d{8}-[A-F0-9]{4}$/);
    assert.equal(orderRes.data.order.total_amount, 2017);
    assert.equal(orderRes.data.order.items.length, 1);

    // Verify stock decremented from 5 to 3
    const updatedVariant = queryOne('SELECT stock FROM product_variants WHERE sku = ?', [
      '4MSS4567-01-CRM-XS',
    ]);
    assert.equal(updatedVariant.stock, 3);

    const cartAfter = await request('/api/cart', { token });
    assert.equal(cartAfter.data.cart.items.length, 0);

    const historyRes = await request('/api/orders', { token });
    assert.equal(historyRes.status, 200);
    assert.equal(historyRes.data.orders.length, 1);
  });
});
