// Runs without a database: only exercises routes that respond before any DB call.
const request = require('supertest');
const app = require('../../src/app');

describe('app (no database needed)', () => {
  test('GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('protected routes return 401 without a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/sign in/i);
  });

  test('protected routes return 401 for a garbage token', async () => {
    const res = await request(app).get('/api/applications').set('Authorization', 'Bearer not.a.token');
    expect(res.status).toBe(401);
  });

  test('register validates input with field-level details', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'P', email: 'bad', password: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  test('malformed JSON gives a 400, not a crash', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/valid JSON/);
  });

  test('unknown routes give a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
  });
});
