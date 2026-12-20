import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import JobApplication from '../models/JobApplication.js';
import { connectDB } from '../config/db.js';
import { clearTestDB, startTestDB, stopTestDB } from './testDb.js';

const app = createApp();

const buildSampleApp = (overrides = {}) => ({
  companyName: 'Acme Corp',
  jobTitle: 'Software Developer Intern',
  location: 'Remote',
  jobType: 'Internship',
  workMode: 'Remote',
  salary: '$35/hr',
  applicationDate: '2026-12-10',
  status: 'Applied',
  jobDescription: 'Work on MERN stack applications and REST APIs.',
  jobUrl: 'https://acme.example.com/careers/intern',
  contactPerson: 'Taylor Brooks',
  contactEmail: 'taylor@acme.example.com',
  notes: 'Applied with employee referral.',
  interviewDate: null,
  ...overrides,
});

describe('ApplyTrack Backend API', () => {
  beforeAll(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await stopTestDB();
  });

  describe('Health Check & Routing', () => {
    it('GET /api/health returns 200 with connected database status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('ok');
      expect(res.body.database).toBe('connected');
    });

    it('GET /api/unknown-route returns 404 JSON', async () => {
      const res = await request(app).get('/api/unknown-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/applications', () => {
    it('creates a valid job application and persists it to MongoDB', async () => {
      const payload = buildSampleApp({ unexpectedField: 'should-be-ignored' });
      const res = await request(app).post('/api/applications').send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBeDefined();
      expect(res.body.data.companyName).toBe('Acme Corp');
      expect(res.body.data.unexpectedField).toBeUndefined();

      const stored = await JobApplication.findById(res.body.data._id).lean();
      expect(stored).not.toBeNull();
      expect(stored.jobTitle).toBe('Software Developer Intern');
    });

    it('rejects invalid submission missing required fields', async () => {
      const res = await request(app).post('/api/applications').send({
        location: 'New York',
        status: 'InvalidStatus',
        jobUrl: 'javascript:alert(1)',
        contactEmail: 'not-an-email',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      const fields = res.body.errors.map((e) => e.field);
      expect(fields).toContain('companyName');
      expect(fields).toContain('jobTitle');
      expect(fields).toContain('status');
      expect(fields).toContain('jobUrl');
      expect(fields).toContain('contactEmail');
    });

    it('rejects malformed JSON payloads with 400', async () => {
      const res = await request(app)
        .post('/api/applications')
        .set('Content-Type', 'application/json')
        .send('{bad-json');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid JSON payload');
    });
  });

  describe('GET /api/applications', () => {
    it('returns empty array and zero pagination when database is empty', async () => {
      const res = await request(app).get('/api/applications');
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.pagination.total).toBe(0);
      expect(res.body.pagination.totalPages).toBe(0);
    });

    it('supports search, status filter, jobType filter, sorting, and pagination', async () => {
      await JobApplication.insertMany([
        buildSampleApp({
          companyName: 'Google',
          jobTitle: 'SWE Intern',
          status: 'Interview',
          jobType: 'Internship',
          applicationDate: '2026-12-01',
          interviewDate: '2026-12-22',
        }),
        buildSampleApp({
          companyName: 'Stripe',
          jobTitle: 'Backend Engineer',
          status: 'Applied',
          jobType: 'Full-time',
          applicationDate: '2026-12-12',
        }),
        buildSampleApp({
          companyName: 'Vercel',
          jobTitle: 'Frontend Developer Intern',
          status: 'Offered',
          jobType: 'Internship',
          applicationDate: '2026-12-05',
        }),
        buildSampleApp({
          companyName: 'C++ Systems (Ltd)',
          jobTitle: 'Systems Intern',
          status: 'Rejected',
          jobType: 'Internship',
          applicationDate: '2026-11-28',
        }),
      ]);

      // Search handles regex special characters safely
      const searchRes = await request(app).get('/api/applications').query({ search: 'Systems (Ltd)' });
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].companyName).toBe('C++ Systems (Ltd)');

      const plusSearchRes = await request(app).get('/api/applications').query({ search: 'C++' });
      expect(plusSearchRes.status).toBe(200);
      expect(plusSearchRes.body.data).toHaveLength(1);
      expect(plusSearchRes.body.data[0].companyName).toBe('C++ Systems (Ltd)');

      // Filter by status & jobType
      const filterRes = await request(app)
        .get('/api/applications')
        .query({ status: 'Offered', jobType: 'Internship' });
      expect(filterRes.status).toBe(200);
      expect(filterRes.body.data).toHaveLength(1);
      expect(filterRes.body.data[0].companyName).toBe('Vercel');

      // Filter by interview month
      const monthRes = await request(app)
        .get('/api/applications')
        .query({ interviewMonth: '2026-12' });
      expect(monthRes.status).toBe(200);
      expect(monthRes.body.data).toHaveLength(1);
      expect(monthRes.body.data[0].companyName).toBe('Google');

      // Pagination & sort
      const pageRes = await request(app)
        .get('/api/applications')
        .query({ sortBy: 'applicationDate', sortOrder: 'desc', page: 1, limit: 2 });
      expect(pageRes.status).toBe(200);
      expect(pageRes.body.data).toHaveLength(2);
      expect(pageRes.body.data[0].companyName).toBe('Stripe');
      expect(pageRes.body.pagination).toEqual({
        total: 4,
        page: 1,
        limit: 2,
        totalPages: 2,
        hasNextPage: true,
        hasPrevPage: false,
      });
    });
  });

  describe('Single Record CRUD & Error Handling', () => {
    it('retrieves, updates, and deletes an application by ID', async () => {
      const created = await request(app).post('/api/applications').send(buildSampleApp());
      const id = created.body.data._id;

      // GET by ID
      const getRes = await request(app).get(`/api/applications/${id}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.companyName).toBe('Acme Corp');

      // PUT update
      const updateRes = await request(app)
        .put(`/api/applications/${id}`)
        .send({ status: 'Interview', interviewDate: '2026-12-25' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.status).toBe('Interview');
      expect(updateRes.body.data.interviewDate).toContain('2026-12-25');

      // PUT empty body returns 400
      const emptyUpdate = await request(app).put(`/api/applications/${id}`).send({});
      expect(emptyUpdate.status).toBe(400);

      // DELETE
      const deleteRes = await request(app).delete(`/api/applications/${id}`);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data.id).toBe(id);

      // Confirm deleted -> 404
      const missingAfterDelete = await request(app).get(`/api/applications/${id}`);
      expect(missingAfterDelete.status).toBe(404);
    });

    it('returns 400 for invalid MongoDB ObjectId formats', async () => {
      const resGet = await request(app).get('/api/applications/not-a-valid-id');
      const resPut = await request(app).put('/api/applications/123').send({ status: 'Applied' });
      const resDel = await request(app).delete('/api/applications/xyz');

      expect(resGet.status).toBe(400);
      expect(resPut.status).toBe(400);
      expect(resDel.status).toBe(400);
    });

    it('returns 404 for valid ObjectId that does not exist', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const resGet = await request(app).get(`/api/applications/${fakeId}`);
      const resPut = await request(app).put(`/api/applications/${fakeId}`).send({ status: 'Offered' });
      const resDel = await request(app).delete(`/api/applications/${fakeId}`);

      expect(resGet.status).toBe(404);
      expect(resPut.status).toBe(404);
      expect(resDel.status).toBe(404);
    });
  });

  describe('GET /api/dashboard/stats', () => {
    it('returns dynamic aggregated stats from MongoDB', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);

      await JobApplication.insertMany([
        buildSampleApp({ status: 'Applied', applicationDate: '2026-12-01' }),
        buildSampleApp({ status: 'Applied', applicationDate: '2026-12-02' }),
        buildSampleApp({ status: 'Interview', applicationDate: '2026-12-03', interviewDate: futureDate }),
        buildSampleApp({ status: 'Offered', applicationDate: '2026-12-04' }),
        buildSampleApp({ status: 'Rejected', applicationDate: '2026-11-15' }),
      ]);

      const res = await request(app).get('/api/dashboard/stats');
      expect(res.status).toBe(200);
      expect(res.body.data.summary).toEqual({
        total: 5,
        applied: 2,
        interview: 1,
        offered: 1,
        rejected: 1,
      });
      expect(res.body.data.statusDistribution).toHaveLength(4);
      expect(res.body.data.recentApplications).toHaveLength(5);
      expect(res.body.data.upcomingInterviews).toHaveLength(1);
      expect(res.body.data.applicationsOverTime.length).toBeGreaterThanOrEqual(6);
    });
  });

  describe('Database Error Handling', () => {
    it('throws a clear error when connectDB is called without a URI', async () => {
      await expect(connectDB('')).rejects.toThrow(/MONGODB_URI is not defined/i);
    });

    it('returns 503 when a database connectivity error occurs', async () => {
      const dbError = new Error('Connection refused');
      dbError.name = 'MongooseServerSelectionError';
      const spy = vi.spyOn(JobApplication, 'find').mockImplementationOnce(() => {
        throw dbError;
      });

      const res = await request(app).get('/api/applications');
      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/temporarily unavailable/i);

      spy.mockRestore();
    });
  });
});
