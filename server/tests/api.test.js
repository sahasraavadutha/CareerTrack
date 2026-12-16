import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters';

const { createApp } = await import('../src/app.js');
const { connectDb } = await import('../src/config/db.js');
const { Application } = await import('../src/models/Application.js');
const { User } = await import('../src/models/User.js');

// A separate database: these tests delete everything in it.
const URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/careertrack_test';
const app = createApp({ clientOrigins: ['http://localhost:5173'] });

const valid = {
  company: 'Acme',
  role: 'Frontend Developer',
  location: 'Pune',
  applicationDate: '2026-03-10',
  jobType: 'Full-time',
  status: 'Applied',
};

async function signUp(email = 'asha@example.com') {
  const { body } = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Asha', email, password: 'password123' })
    .expect(201);
  const header = { Authorization: `Bearer ${body.token}` };
  return {
    body,
    get: (url) => request(app).get(url).set(header),
    post: (url) => request(app).post(url).set(header),
    put: (url) => request(app).put(url).set(header),
    delete: (url) => request(app).delete(url).set(header),
  };
}

const create = async (user, overrides) =>
  (await user.post('/api/applications').send({ ...valid, ...overrides }).expect(201)).body;

before(async () => {
  await connectDb(URI);
  await User.init(); // make sure the unique email index exists
});
beforeEach(() => Promise.all([User.deleteMany({}), Application.deleteMany({})]));
after(() => mongoose.disconnect());

describe('authentication', () => {
  it('registers and stores a hash instead of the password', async () => {
    const { body } = await signUp();
    assert.equal(body.user.passwordHash, undefined);
    const stored = await User.findOne().select('+passwordHash');
    assert.notEqual(stored.passwordHash, 'password123');
  });

  it('rejects duplicate emails, short passwords and bad input', async () => {
    await signUp();
    const post = (body) => request(app).post('/api/auth/register').send(body);
    await post({ name: 'B', email: 'ASHA@example.com', password: 'password123' }).expect(409);
    await post({ name: 'B', email: 'b@example.com', password: 'short' }).expect(400);
    await post({ name: 'B', email: 'not-an-email', password: 'password123' }).expect(400);
  });

  it('logs in only with the correct password', async () => {
    await signUp();
    const login = (body) => request(app).post('/api/auth/login').send(body);
    await login({ email: 'asha@example.com', password: 'password123' }).expect(200);
    await login({ email: 'asha@example.com', password: 'wrong-password' }).expect(401);
    await login({ email: { $ne: null }, password: 'password123' }).expect(400);
  });

  it('protects routes from missing, forged and expired tokens', async () => {
    const call = (token) =>
      request(app).get('/api/applications').set('Authorization', `Bearer ${token}`);
    await request(app).get('/api/applications').expect(401);
    await call('garbage').expect(401);
    const id = new mongoose.Types.ObjectId().toString();
    await call(jwt.sign({ sub: id }, 'some-other-secret')).expect(401);
    await call(jwt.sign({ sub: id, exp: 1 }, process.env.JWT_SECRET)).expect(401);
  });
});

describe('applications', () => {
  it('creates, reads, updates and deletes', async () => {
    const user = await signUp();
    const created = await create(user);

    await user.get(`/api/applications/${created._id}`).expect(200);
    const { body } = await user
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Interview Scheduled', interviewDate: '2026-04-01' })
      .expect(200);
    assert.equal(body.status, 'Interview Scheduled');
    assert.equal(body.company, 'Acme');

    await user.delete(`/api/applications/${created._id}`).expect(204);
    await user.get(`/api/applications/${created._id}`).expect(404);
  });

  it('reports missing and invalid fields', async () => {
    const user = await signUp();
    const missing = await user.post('/api/applications').send({}).expect(400);
    assert.deepEqual(
      Object.keys(missing.body.fields).sort(),
      ['applicationDate', 'company', 'jobType', 'location', 'role'],
    );
    const send = (overrides) => user.post('/api/applications').send({ ...valid, ...overrides });
    await send({ applicationDate: '2026-02-30' }).expect(400);
    await send({ applicationDate: '2999-01-01' }).expect(400);
    await send({ interviewDate: '2026-01-01' }).expect(400);
    await send({ jobType: 'Gig' }).expect(400);
    await send({ company: '   ' }).expect(400);
    await send({ company: { $gt: '' } }).expect(400);
    assert.equal(await Application.countDocuments(), 0);
  });

  it('rejects a missing company name', async () => {
    const user = await signUp();
    // Omit the 'company' field entirely to simulate a submission without it.
    await user.post('/api/applications').send({
      role: 'Developer',
      location: 'NY',
      applicationDate: '2026-03-10',
      jobType: 'Full-time',
      status: 'Applied',
    }).expect(400);
    assert.equal(await Application.countDocuments(), 0);
  });

  it('handles invalid ids, malformed JSON and unknown routes', async () => {
    const user = await signUp();
    await user.get('/api/applications/123').expect(400);
    await user.get(`/api/applications/${new mongoose.Types.ObjectId()}`).expect(404);
    await user.post('/api/applications').set('Content-Type', 'application/json').send('{bad').expect(400);
    await request(app).get('/api/nothing').expect(404);
  });

  it('searches, filters, sorts and paginates', async () => {
    const user = await signUp();
    await create(user);
    await create(user, { company: 'Globex', role: 'Data Analyst (Intern)', applicationDate: '2026-01-05' });
    await create(user, { company: 'Initech', role: 'QA', status: 'Rejected', applicationDate: '2026-05-20' });

    const list = async (query) => (await user.get('/api/applications').query(query).expect(200)).body;
    const names = async (query) => (await list(query)).items.map((item) => item.company);

    assert.deepEqual(await names({ search: 'glob' }), ['Globex']);
    assert.deepEqual(await names({ search: '(intern)' }), ['Globex']);
    assert.deepEqual(await names({ search: '.*' }), []);
    assert.deepEqual(await names({ status: 'Rejected' }), ['Initech']);
    assert.deepEqual(await names({}), ['Initech', 'Acme', 'Globex']);
    assert.deepEqual(await names({ sort: 'oldest' }), ['Globex', 'Acme', 'Initech']);
    assert.equal((await list({ limit: 2, page: 2 })).items.length, 1);
    await user.get('/api/applications?status=nope').expect(400);
  });

  it('keeps statistics in step with changes', async () => {
    const user = await signUp();
    const first = await create(user);
    await create(user, { status: 'Selected' });
    const stats = async () => (await user.get('/api/applications/stats').expect(200)).body;

    assert.equal((await stats()).total, 2);
    await user.put(`/api/applications/${first._id}`).send({ status: 'Rejected' }).expect(200);
    assert.deepEqual((await stats()).byStatus, {
      Applied: 0, 'Interview Scheduled': 0, Selected: 1, Rejected: 1,
    });
    await user.delete(`/api/applications/${first._id}`).expect(204);
    assert.equal((await stats()).total, 1);
  });

  it('never exposes one user’s applications to another', async () => {
    const asha = await signUp();
    const ravi = await signUp('ravi@example.com');
    const { _id } = await create(asha, { user: ravi.body.user.id });

    await ravi.get(`/api/applications/${_id}`).expect(404);
    await ravi.put(`/api/applications/${_id}`).send({ company: 'Hacked' }).expect(404);
    await ravi.delete(`/api/applications/${_id}`).expect(404);
    assert.equal((await ravi.get('/api/applications')).body.total, 0);
    assert.equal((await ravi.get('/api/applications/stats')).body.total, 0);
    assert.equal((await asha.get(`/api/applications/${_id}`)).body.company, 'Acme');
  });
});
