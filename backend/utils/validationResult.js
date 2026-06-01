// utils/validationResult.js — Extracts express-validator errors
const { validationResult } = require('express-validator');

/**
 * Middleware that checks express-validator results and
 * returns 422 with structured errors if any failed.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = validate;
