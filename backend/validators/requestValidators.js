// validators/requestValidators.js
const { body } = require('express-validator');

const CATEGORIES = ['Hardware', 'Software', 'HR', 'Finance', 'Operations', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const createRequestValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required.')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 characters.'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required.')
    .isLength({ min: 10 }).withMessage('Description must be at least 10 characters.'),
  body('category')
    .notEmpty().withMessage('Category is required.')
    .isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}.`),
  body('priority')
    .notEmpty().withMessage('Priority is required.')
    .isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}.`),
];

const updateStatusValidator = [
  body('status')
    .notEmpty().withMessage('Status is required.')
    .isIn(['Submitted', 'Approved', 'Rejected', 'Needs Clarification', 'Closed', 'Reopened'])
    .withMessage('Invalid status value.'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Comment must be under 500 characters.'),
];

module.exports = { createRequestValidator, updateStatusValidator };
