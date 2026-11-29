import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_cartverse';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Product } from '../src/models/Product.js';
import { Order } from '../src/models/Order.js';
import { Review } from '../src/models/Review.js';

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

beforeEach(async () => {
  await Promise.all([
    Review.deleteMany({}),
    Order.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({}),
  ]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

async function createActorTokens() {
  const admin = await User.create({
    name: 'Platform Admin',
    email: 'admin@test.com',
    password: 'Password@123',
    role: 'admin',
  });

  const customerRes = await request(app).post('/api/users/register').send({
    name: 'Test Customer',
    email: 'customer@test.com',
    password: 'Password@123',
    role: 'customer',
  });

  const sellerRes = await request(app).post('/api/users/register').send({
    name: 'Test Seller',
    email: 'seller@test.com',
    password: 'Password@123',
    role: 'seller',
    storeName: 'Test Tech Store',
  });

  const adminLoginRes = await request(app).post('/api/users/login').send({
    email: 'admin@test.com',
    password: 'Password@123',
  });

  return {
    adminId: admin._id.toString(),
    adminToken: adminLoginRes.body.data.token,
    customerId: customerRes.body.data.user.id,
    customerToken: customerRes.body.data.token,
    sellerId: sellerRes.body.data.user.id,
    sellerToken: sellerRes.body.data.token,
  };
}

describe('CartVerse Multi-Vendor Marketplace API', () => {
  it('GET /api/health returns UP and connected database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'UP');
    assert.equal(res.body.data.database, 'connected');
  });

  it('registers, logs in, views and updates user profile', async () => {
    const reg = await request(app).post('/api/users/register').send({
      name: 'Aryan Customer',
      email: 'aryan@test.com',
      password: 'Password@123',
      role: 'customer',
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.data.token);

    // Duplicate registration should fail with 409
    const dup = await request(app).post('/api/users/register').send({
      name: 'Aryan Customer',
      email: 'aryan@test.com',
      password: 'Password@123',
      role: 'customer',
    });
    assert.equal(dup.status, 409);

    const token = reg.body.data.token;
    const profileRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.data.email, 'aryan@test.com');

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        phone: '+91 9876543210',
        address: { city: 'Delhi', country: 'India' },
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.address.city, 'Delhi');
  });

  it('enforces RBAC: unapproved sellers cannot create products until approved by Admin', async () => {
    const { adminToken, sellerId, sellerToken, customerToken } = await createActorTokens();

    // Unapproved seller tries to create product -> 403
    const blockedRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        name: 'Wireless Mouse',
        description: 'Ergonomic silent wireless mouse',
        price: 1299,
        category: 'Electronics',
        stock: 10,
      });
    assert.equal(blockedRes.status, 403);

    // Customer tries to access admin stats -> 403
    const custAdminRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(custAdminRes.status, 403);

    // Admin approves seller
    const approveRes = await request(app)
      .patch(`/api/admin/sellers/${sellerId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApproved: true });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.sellerProfile.isApproved, true);

    // Approved seller creates product -> 201
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        name: 'Wireless Mouse',
        description: 'Ergonomic silent wireless mouse',
        price: 1299,
        category: 'Electronics',
        stock: 10,
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.name, 'Wireless Mouse');
  });

  it('supports end-to-end order lifecycle: order placement, stock deduction, seller fulfillment, and reviews', async () => {
    const { adminToken, sellerId, sellerToken, customerToken } = await createActorTokens();

    await request(app)
      .patch(`/api/admin/sellers/${sellerId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApproved: true });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        name: 'Studio Headphones',
        description: 'Over-ear wireless headphones with deep bass',
        price: 2999,
        category: 'Electronics',
        stock: 5,
      });
    const productId = prodRes.body.data._id;

    // Customer places order for qty 2
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId, quantity: 2 }],
        shippingAddress: {
          fullName: 'Test Customer',
          street: '221B MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
          phone: '9876543210',
        },
        paymentMethod: 'UPI',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.data.totalAmount, 5998); // Free shipping >= 999
    const orderId = orderRes.body.data._id;
    const itemId = orderRes.body.data.items[0]._id;

    // Stock should drop from 5 to 3
    const afterOrderProd = await request(app).get(`/api/products/${productId}`);
    assert.equal(afterOrderProd.body.data.product.stock, 3);

    // Seller views orders and marks item as Shipped
    const sellerOrdersRes = await request(app)
      .get('/api/seller/orders')
      .set('Authorization', `Bearer ${sellerToken}`);
    assert.equal(sellerOrdersRes.status, 200);
    assert.equal(sellerOrdersRes.body.data.length, 1);

    const shipRes = await request(app)
      .patch(`/api/seller/orders/${orderId}/items/${itemId}`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ itemStatus: 'Shipped' });
    assert.equal(shipRes.status, 200);
    assert.equal(shipRes.body.data.status, 'Shipped');

    // Customer adds a review
    const reviewRes = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ rating: 5, comment: 'Amazing build quality!' });
    assert.equal(reviewRes.status, 201);

    const updatedProdRes = await request(app).get(`/api/products/${productId}`);
    assert.equal(updatedProdRes.body.data.product.ratingsAverage, 5);
    assert.equal(updatedProdRes.body.data.product.ratingsCount, 1);
  });

  it('restores stock when customer cancels a pending order and blocks suspended users', async () => {
    const { adminToken, sellerId, sellerToken, customerId, customerToken } =
      await createActorTokens();

    await request(app)
      .patch(`/api/admin/sellers/${sellerId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApproved: true });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        name: 'Desk Lamp',
        description: 'Minimalist LED desk lamp',
        price: 800,
        category: 'Home & Living',
        stock: 4,
      });
    const productId = prodRes.body.data._id;

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId, quantity: 1 }],
        shippingAddress: {
          fullName: 'Test Customer',
          street: '10 Park Street',
          city: 'Kolkata',
          state: 'WB',
          postalCode: '700016',
          country: 'India',
          phone: '9876543210',
        },
        paymentMethod: 'COD',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.data.shippingFee, 79);

    const cancelRes = await request(app)
      .patch(`/api/orders/${orderRes.body.data._id}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'Cancelled');

    const prodAfterCancel = await request(app).get(`/api/products/${productId}`);
    assert.equal(prodAfterCancel.body.data.product.stock, 4);

    // Verify seller dashboard & admin stats
    const [sellerDash, adminStats] = await Promise.all([
      request(app).get('/api/seller/dashboard').set('Authorization', `Bearer ${sellerToken}`),
      request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`),
    ]);
    assert.equal(sellerDash.status, 200);
    assert.equal(sellerDash.body.data.stats.totalProducts, 1);
    assert.equal(adminStats.status, 200);
    assert.equal(adminStats.body.data.totalOrders, 1);

    // Admin suspends customer -> customer token rejected
    const suspendRes = await request(app)
      .patch(`/api/admin/users/${customerId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(suspendRes.status, 200);

    const blockedProfile = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(blockedProfile.status, 403);
  });
});
