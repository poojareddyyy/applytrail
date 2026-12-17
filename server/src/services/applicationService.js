const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const { computeStats, startOfDayUTC } = require('./statsService');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, company: { company: 1 } };

// Every query is scoped by `user`, so one person can never read or change another's data.
async function findOwned(userId, id) {
  const app = await Application.findOne({ _id: id, user: userId });
  if (!app) throw new AppError('Application not found.', 404);
  return app;
}

async function list(userId, { status, jobType, q, sort }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (jobType) filter.jobType = jobType;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }
  const query = Application.find(filter).lean();
  if (sort === 'deadline') {
    const apps = await query;
    // Soonest first; applications without a deadline go last.
    return apps.sort((a, b) => (a.deadline ? +a.deadline : Infinity) - (b.deadline ? +b.deadline : Infinity));
  }
  if (sort === 'company') query.collation({ locale: 'en' });
  return query.sort(SORTS[sort]);
}

const create = (userId, data) =>
  Application.create({ ...data, user: userId, statusHistory: [{ status: data.status || 'wishlist' }] });

async function update(userId, id, changes) {
  const app = await findOwned(userId, id);
  if (changes.status && changes.status !== app.status) app.statusHistory.push({ status: changes.status });
  app.set(changes);
  return app.save();
}

const getOne = (userId, id) => findOwned(userId, id);

async function remove(userId, id) {
  const app = await findOwned(userId, id);
  await app.deleteOne();
}

async function stats(userId, todayStr) {
  const apps = await Application.find({ user: userId }).select('status deadline company role').lean();
  const today = todayStr ? new Date(`${todayStr}T00:00:00.000Z`) : startOfDayUTC();
  return computeStats(apps, today);
}

module.exports = { list, create, update, getOne, remove, stats };
