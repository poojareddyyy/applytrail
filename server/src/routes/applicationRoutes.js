const router = require('express').Router();
const controller = require('../controllers/applicationController');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const AppError = require('../utils/AppError');
const {
  createApplicationSchema, updateApplicationSchema, statusSchema, listQuerySchema, statsQuerySchema,
} = require('../validators/schemas');

router.use(requireAuth);

// Reject malformed ids with a clear 400 before they reach MongoDB.
router.param('id', (_req, _res, next, id) =>
  /^[a-f\d]{24}$/i.test(id) ? next() : next(new AppError('Invalid application id.', 400))
);

router.get('/', validate(listQuerySchema, 'query'), controller.list);
router.post('/', validate(createApplicationSchema), controller.create);
router.get('/stats', validate(statsQuerySchema, 'query'), controller.stats); // must stay above /:id
router.get('/:id', controller.get);
router.put('/:id', validate(updateApplicationSchema), controller.update);
router.patch('/:id/status', validate(statusSchema), controller.updateStatus);
router.delete('/:id', controller.remove);

module.exports = router;
