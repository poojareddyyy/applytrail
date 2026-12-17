// Full API tests against a real MongoDB.
// By default an in-memory MongoDB is started (downloaded once on first run).
// To use your own instance instead, set TEST_MONGO_URI=mongodb://127.0.0.1:27017/applytrail_test
const request = require('supertest');
const mongoose = require('mongoose');
const { connectDb, disconnectDb } = require('../../src/config/db');
const app = require('../../src/app');

let memoryServer;

beforeAll(async () => {
  let uri = process.env.TEST_MONGO_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  await connectDb(uri);
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await disconnectDb();
  if (memoryServer) await memoryServer.stop();
});

const signUp = async (email = 'a@example.com') => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Test User', email, password: 'secret123' });
  return { token: res.body.token, res };
};
const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('auth', () => {
  test('register, reject duplicates, login, fetch profile', async () => {
    const { res, token } = await signUp('auth@example.com');
    expect(res.status).toBe(201);
    expect(res.body.user.passwordHash).toBeUndefined();

    const dup = await request(app).post('/api/auth/register').send({ name: 'Other', email: 'auth@example.com', password: 'secret123' });
    expect(dup.status).toBe(409);

    const bad = await request(app).post('/api/auth/login').send({ email: 'auth@example.com', password: 'wrong-pass1' });
    expect(bad.status).toBe(401);

    const login = await request(app).post('/api/auth/login').send({ email: 'AUTH@example.com', password: 'secret123' });
    expect(login.status).toBe(200);

    const me = await request(app).get('/api/auth/me').set(auth(token));
    expect(me.body.user.email).toBe('auth@example.com');
  });
});

describe('applications', () => {
  let token;
  beforeAll(async () => { ({ token } = await signUp('apps@example.com')); });

  test('create validates input and stores history', async () => {
    const bad = await request(app).post('/api/applications').set(auth(token)).send({ company: '' });
    expect(bad.status).toBe(400);

    const ok = await request(app).post('/api/applications').set(auth(token))
      .send({ company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'applied', deadline: '2026-12-30' });
    expect(ok.status).toBe(201);
    expect(ok.body.application.statusHistory).toHaveLength(1);
    expect(ok.body.application.jobType).toBe('internship'); // model default
  });

  test('list supports search, status filter and sorting', async () => {
    await request(app).post('/api/applications').set(auth(token)).send({ company: 'Zeta', role: 'SRE Intern', status: 'wishlist' });
    const all = await request(app).get('/api/applications').set(auth(token));
    expect(all.body.count).toBeGreaterThanOrEqual(2);

    const q = await request(app).get('/api/applications?q=zeta').set(auth(token));
    expect(q.body.applications.every((a) => /zeta/i.test(a.company))).toBe(true);

    const st = await request(app).get('/api/applications?status=applied').set(auth(token));
    expect(st.body.applications.every((a) => a.status === 'applied')).toBe(true);

    const badFilter = await request(app).get('/api/applications?status=ghosted').set(auth(token));
    expect(badFilter.status).toBe(400);

    const sorted = await request(app).get('/api/applications?sort=deadline').set(auth(token));
    expect(sorted.body.applications[0].deadline).toBeTruthy(); // dated ones first
  });

  test('regex characters in search are treated literally', async () => {
    const res = await request(app).get('/api/applications?q=' + encodeURIComponent('(.*')).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(0);
  });

  test('update, status change (history grows), clear a deadline, delete', async () => {
    const created = await request(app).post('/api/applications').set(auth(token)).send({ company: 'Nasdaq', role: 'Dev Intern', deadline: '2026-12-20' });
    const id = created.body.application._id;

    const upd = await request(app).put(`/api/applications/${id}`).set(auth(token)).send({ notes: 'Referral from a senior', deadline: null });
    expect(upd.status).toBe(200);
    expect(upd.body.application.deadline).toBeNull();

    const moved = await request(app).patch(`/api/applications/${id}/status`).set(auth(token)).send({ status: 'interview' });
    expect(moved.body.application.status).toBe('interview');
    expect(moved.body.application.statusHistory.map((h) => h.status)).toEqual(['wishlist', 'interview']);

    const badStatus = await request(app).patch(`/api/applications/${id}/status`).set(auth(token)).send({ status: 'ghosted' });
    expect(badStatus.status).toBe(400);

    expect((await request(app).delete(`/api/applications/${id}`).set(auth(token))).status).toBe(204);
    expect((await request(app).get(`/api/applications/${id}`).set(auth(token))).status).toBe(404);
  });

  test('invalid ids give 400, unknown ids give 404', async () => {
    expect((await request(app).get('/api/applications/123').set(auth(token))).status).toBe(400);
    expect((await request(app).get('/api/applications/64b7f0c2a1b2c3d4e5f60718').set(auth(token))).status).toBe(404);
  });

  test("users cannot see or change each other's applications", async () => {
    const other = await signUp('other@example.com');
    const mine = await request(app).post('/api/applications').set(auth(token)).send({ company: 'Private Co', role: 'Dev' });
    const id = mine.body.application._id;

    expect((await request(app).get(`/api/applications/${id}`).set(auth(other.token))).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set(auth(other.token)).send({ notes: 'x' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(auth(other.token))).status).toBe(404);
    const list = await request(app).get('/api/applications').set(auth(other.token));
    expect(list.body.count).toBe(0);
  });

  test('stats endpoint reflects the pipeline', async () => {
    const res = await request(app).get('/api/applications/stats?today=2026-12-17').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.stats.total).toBeGreaterThanOrEqual(3);
    expect(res.body.stats.byStatus).toHaveProperty('interview');
    expect(Array.isArray(res.body.stats.upcomingDeadlines)).toBe(true);
    expect((await request(app).get('/api/applications/stats?today=tomorrow').set(auth(token))).status).toBe(400);
  });
});
