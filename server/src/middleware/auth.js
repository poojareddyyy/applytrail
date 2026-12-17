const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/** Requires "Authorization: Bearer <token>" and attaches the user to req.user. */
module.exports = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError('Please sign in to continue.', 401);

  const payload = jwt.verify(token, env.jwtSecret); // throws -> handled as 401 in errorHandler
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('This account no longer exists.', 401);

  req.user = user;
  next();
});
