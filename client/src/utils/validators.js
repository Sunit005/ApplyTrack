import { APPLICATION_STATUSES, JOB_TYPES, WORK_MODES } from './constants';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateApplicationForm = (values) => {
  const errors = {};

  if (!values.companyName?.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (values.companyName.trim().length > 120) {
    errors.companyName = 'Company name cannot exceed 120 characters.';
  }

  if (!values.jobTitle?.trim()) {
    errors.jobTitle = 'Job title is required.';
  } else if (values.jobTitle.trim().length > 120) {
    errors.jobTitle = 'Job title cannot exceed 120 characters.';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required.';
  } else if (Number.isNaN(new Date(values.applicationDate).getTime())) {
    errors.applicationDate = 'Please enter a valid application date.';
  }

  if (values.jobType && !JOB_TYPES.includes(values.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (values.workMode && !WORK_MODES.includes(values.workMode)) {
    errors.workMode = 'Please select a valid work mode.';
  }

  if (values.status && !APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  if (values.jobUrl?.trim() && !isValidHttpUrl(values.jobUrl.trim())) {
    errors.jobUrl = 'Please enter a valid URL starting with http:// or https://.';
  }

  if (values.contactEmail?.trim() && !EMAIL_PATTERN.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid email address.';
  }

  if (values.interviewDate && Number.isNaN(new Date(values.interviewDate).getTime())) {
    errors.interviewDate = 'Please enter a valid interview date.';
  }

  if (values.location?.length > 120) {
    errors.location = 'Location cannot exceed 120 characters.';
  }

  if (values.salary?.length > 80) {
    errors.salary = 'Salary cannot exceed 80 characters.';
  }

  if (values.contactPerson?.length > 120) {
    errors.contactPerson = 'Contact person cannot exceed 120 characters.';
  }

  if (values.jobDescription?.length > 5000) {
    errors.jobDescription = 'Job description cannot exceed 5000 characters.';
  }

  if (values.notes?.length > 3000) {
    errors.notes = 'Notes cannot exceed 3000 characters.';
  }

  return errors;
};
