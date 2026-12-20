import { describe, expect, it } from 'vitest';
import { validateApplicationForm } from '../utils/validators';

describe('validateApplicationForm', () => {
  it('returns errors for missing required fields', () => {
    const errors = validateApplicationForm({
      companyName: '   ',
      jobTitle: '',
      applicationDate: '',
    });

    expect(errors.companyName).toBeDefined();
    expect(errors.jobTitle).toBeDefined();
    expect(errors.applicationDate).toBeDefined();
  });

  it('rejects invalid URLs and email addresses', () => {
    const errors = validateApplicationForm({
      companyName: 'Stripe',
      jobTitle: 'SWE Intern',
      applicationDate: '2026-12-10',
      jobUrl: 'ftp://invalid-scheme.com',
      contactEmail: 'not-valid-email',
    });

    expect(errors.jobUrl).toBeDefined();
    expect(errors.contactEmail).toBeDefined();
  });

  it('passes for valid complete input', () => {
    const errors = validateApplicationForm({
      companyName: 'Stripe',
      jobTitle: 'Software Engineer Intern',
      applicationDate: '2026-12-10',
      jobType: 'Internship',
      workMode: 'Hybrid',
      status: 'Applied',
      jobUrl: 'https://stripe.com/jobs/123',
      contactEmail: 'recruiter@stripe.com',
    });

    expect(errors).toEqual({});
  });
});
