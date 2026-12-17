const service = require('../services/applicationService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const applications = await service.list(req.user.id, req.query);
  res.json({ count: applications.length, applications });
});

exports.stats = asyncHandler(async (req, res) => {
  res.json({ stats: await service.stats(req.user.id, req.query.today) });
});

exports.get = asyncHandler(async (req, res) => {
  res.json({ application: await service.getOne(req.user.id, req.params.id) });
});

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ application: await service.create(req.user.id, req.body) });
});

exports.update = asyncHandler(async (req, res) => {
  res.json({ application: await service.update(req.user.id, req.params.id, req.body) });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  res.json({ application: await service.update(req.user.id, req.params.id, { status: req.body.status }) });
});

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user.id, req.params.id);
  res.status(204).end();
});
