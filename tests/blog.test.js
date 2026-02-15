const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');

let token;
let blogId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Register + Login
  await request(app).post('/api/auth/register').send({
    first_name: 'Jane',
    last_name: 'Doe',
    email: 'jane@test.com',
    password: '123456'
  });

  const res = await request(app).post('/api/auth/login').send({
    email: 'jane@test.com',
    password: '123456'
  });

  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.close();
});

test('Create blog (draft)', async () => {
  const res = await request(app)
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'My First Blog',
      description: 'Test blog',
      body: 'This is a simple test blog body with enough words.',
      tags: ['test']
    });

  blogId = res.body._id;
  expect(res.statusCode).toBe(201);
});

test('Publish blog', async () => {
  const res = await request(app)
    .patch(`/api/blogs/${blogId}/publish`)
    .set('Authorization', `Bearer ${token}`);

  expect(res.body.state).toBe('published');
});

test('Get published blogs (public)', async () => {
  const res = await request(app).get('/api/blogs');
  expect(res.statusCode).toBe(200);
});
