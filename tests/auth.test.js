const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should register user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@test.com',
      password: '123456'
    });

    expect(res.statusCode).toBe(201);
  });

  it('should login user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'john@test.com',
      password: '123456'
    });

    expect(res.body).toHaveProperty('token');
  });
});
