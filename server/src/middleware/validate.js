const AppError = require('../utils/AppError');

/** Validates req[source] against a zod schema and replaces it with the parsed (cleaned) value. */
module.exports = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.') || source, message: i.message }));
    return next(new AppError(details[0].message, 400, details));
  }
  req[source] = result.data;
  next();
};
