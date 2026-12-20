import mongoose from 'mongoose';
import { body, param, query, validationResult } from 'express-validator';
import {
  ALLOWED_SORT_FIELDS,
  APPLICATION_STATUSES,
  JOB_TYPES,
  WORK_MODES,
} from '../utils/constants.js';
import { ApiError } from '../utils/ApiError.js';

const isValidHttpUrl = (value) => {
  if (value === '' || value === null || value === undefined) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidOptionalDate = (value) => {
  if (value === '' || value === null || value === undefined) return true;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const isValidOptionalEmail = (value) => {
  if (value === '' || value === null || value === undefined) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

export const handleValidationErrors = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
      field: err.path || err.param || 'request',
      message: err.msg,
    }));
    return next(new ApiError(400, 'Validation failed', formattedErrors));
  }
  return next();
};

export const validateObjectId = [
  param('id')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid application ID format'),
  handleValidationErrors,
];

const sharedOptionalFields = [
  body('location')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Location must be text')
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('workMode')
    .optional()
    .isIn(WORK_MODES)
    .withMessage(`Work mode must be one of: ${WORK_MODES.join(', ')}`),
  body('salary')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Salary must be text')
    .trim()
    .isLength({ max: 80 })
    .withMessage('Salary cannot exceed 80 characters'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('jobDescription')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Job description must be text')
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Job description cannot exceed 5000 characters'),
  body('jobUrl')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Job URL must be text')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job URL cannot exceed 500 characters')
    .custom(isValidHttpUrl)
    .withMessage('Job URL must be a valid http:// or https:// URL'),
  body('contactPerson')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Contact person must be text')
    .trim()
    .isLength({ max: 120 })
    .withMessage('Contact person cannot exceed 120 characters'),
  body('contactEmail')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Contact email must be text')
    .trim()
    .isLength({ max: 160 })
    .withMessage('Contact email cannot exceed 160 characters')
    .custom(isValidOptionalEmail)
    .withMessage('Contact email must be a valid email address'),
  body('notes')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Notes must be text')
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
  body('interviewDate')
    .optional({ values: 'null' })
    .custom(isValidOptionalDate)
    .withMessage('Interview date must be a valid date'),
];

export const createApplicationRules = [
  body('companyName')
    .isString()
    .withMessage('Company name is required')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .isString()
    .withMessage('Job title is required')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  body('applicationDate')
    .optional()
    .custom((value) => {
      const date = new Date(value);
      return !Number.isNaN(date.getTime());
    })
    .withMessage('Application date must be a valid date'),
  ...sharedOptionalFields,
  handleValidationErrors,
];

export const updateApplicationRules = [
  body('companyName')
    .optional()
    .isString()
    .withMessage('Company name must be text')
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .optional()
    .isString()
    .withMessage('Job title must be text')
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  body('applicationDate')
    .optional()
    .custom((value) => {
      const date = new Date(value);
      return !Number.isNaN(date.getTime());
    })
    .withMessage('Application date must be a valid date'),
  ...sharedOptionalFields,
  handleValidationErrors,
];

export const listApplicationsQueryRules = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 200 })
    .withMessage('Limit must be between 1 and 200'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status filter must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  query('jobType')
    .optional({ values: 'falsy' })
    .isIn(JOB_TYPES)
    .withMessage(`Job type filter must be one of: ${JOB_TYPES.join(', ')}`),
  query('workMode')
    .optional({ values: 'falsy' })
    .isIn(WORK_MODES)
    .withMessage(`Work mode filter must be one of: ${WORK_MODES.join(', ')}`),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isIn(ALLOWED_SORT_FIELDS)
    .withMessage(`sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}`),
  query('sortOrder')
    .optional({ values: 'falsy' })
    .isIn(['asc', 'desc'])
    .withMessage('sortOrder must be asc or desc'),
  query('hasInterview')
    .optional({ values: 'falsy' })
    .isIn(['true', 'false'])
    .withMessage('hasInterview must be true or false'),
  query('interviewMonth')
    .optional({ values: 'falsy' })
    .matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    .withMessage('interviewMonth must use YYYY-MM format'),
  handleValidationErrors,
];
