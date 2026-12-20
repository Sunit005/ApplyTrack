import JobApplication from '../models/JobApplication.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALLOWED_APPLICATION_FIELDS } from '../utils/constants.js';
import { escapeRegex, pickAllowedFields } from '../utils/sanitize.js';

const normalizeApplicationPayload = (rawBody) => {
  const payload = pickAllowedFields(rawBody, ALLOWED_APPLICATION_FIELDS);

  if (payload.interviewDate === '' || payload.interviewDate === null) {
    payload.interviewDate = null;
  } else if (payload.interviewDate !== undefined) {
    payload.interviewDate = new Date(payload.interviewDate);
  }

  if (payload.applicationDate !== undefined) {
    payload.applicationDate = new Date(payload.applicationDate);
  }

  // Normalize nullable optional text fields to empty strings
  const textFields = ['location', 'salary', 'jobDescription', 'jobUrl', 'contactPerson', 'contactEmail', 'notes'];
  for (const field of textFields) {
    if (payload[field] === null) {
      payload[field] = '';
    }
  }

  return payload;
};

/**
 * GET /api/applications
 * Supports search, filtering, sorting, calendar month filtering, and pagination.
 */
export const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    jobType = '',
    workMode = '',
    sortBy = 'applicationDate',
    sortOrder = 'desc',
    hasInterview = '',
    interviewMonth = '',
  } = req.query;

  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 200);
  const skip = (page - 1) * limit;

  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ companyName: safeRegex }, { jobTitle: safeRegex }];
  }

  if (status) filter.status = status;
  if (jobType) filter.jobType = jobType;
  if (workMode) filter.workMode = workMode;

  if (hasInterview === 'true') {
    filter.interviewDate = { $ne: null };
  } else if (hasInterview === 'false') {
    filter.interviewDate = null;
  }

  if (interviewMonth) {
    const [yearStr, monthStr] = interviewMonth.split('-');
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const startOfMonth = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0));
    filter.interviewDate = { $gte: startOfMonth, $lt: endOfMonth };
  }

  const direction = sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: direction };
  if (sortBy !== 'createdAt') {
    sort.createdAt = -1;
  }

  const [applications, total] = await Promise.all([
    JobApplication.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    JobApplication.countDocuments(filter),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  res.status(200).json({
    success: true,
    data: applications,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

/**
 * GET /api/applications/:id
 */
export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await JobApplication.findById(req.params.id).lean();
  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

/**
 * POST /api/applications
 */
export const createApplication = asyncHandler(async (req, res) => {
  const payload = normalizeApplicationPayload(req.body);
  const application = await JobApplication.create(payload);

  res.status(201).json({
    success: true,
    message: 'Job application created successfully',
    data: application,
  });
});

/**
 * PUT /api/applications/:id
 */
export const updateApplication = asyncHandler(async (req, res) => {
  const payload = normalizeApplicationPayload(req.body);

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, 'Provide at least one valid field to update');
  }

  const application = await JobApplication.findByIdAndUpdate(
    req.params.id,
    { $set: payload },
    { new: true, runValidators: true }
  ).lean();

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({
    success: true,
    message: 'Job application updated successfully',
    data: application,
  });
});

/**
 * DELETE /api/applications/:id
 */
export const deleteApplication = asyncHandler(async (req, res) => {
  const deleted = await JobApplication.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({
    success: true,
    message: 'Job application deleted successfully',
    data: { id: deleted._id },
  });
});
