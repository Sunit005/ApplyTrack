import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from '../pages/DashboardPage';
import { SettingsProvider } from '../context/SettingsContext';
import { ToastProvider } from '../context/ToastContext';
import { ApplicationProvider } from '../context/ApplicationContext';
import * as service from '../services/applicationService';

vi.mock('../services/applicationService', () => ({
  getDashboardStats: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
  checkHealth: vi.fn(),
}));

const renderDashboard = () =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SettingsProvider>
        <ToastProvider>
          <ApplicationProvider>
            <DashboardPage />
          </ApplicationProvider>
        </ToastProvider>
      </SettingsProvider>
    </MemoryRouter>
  );

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when there are zero applications in MongoDB', async () => {
    service.getDashboardStats.mockResolvedValue({
      summary: { total: 0, applied: 0, interview: 0, offered: 0, rejected: 0 },
      statusDistribution: [],
      applicationsOverTime: [],
      recentApplications: [],
      upcomingInterviews: [],
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText(/no applications tracked yet/i)).toBeInTheDocument();
    });
  });

  it('renders statistics and recent applications from the API', async () => {
    service.getDashboardStats.mockResolvedValue({
      summary: { total: 4, applied: 2, interview: 1, offered: 1, rejected: 0 },
      statusDistribution: [
        { status: 'Applied', count: 2 },
        { status: 'Interview', count: 1 },
        { status: 'Offered', count: 1 },
        { status: 'Rejected', count: 0 },
      ],
      applicationsOverTime: [{ month: '2026-12', label: 'Dec 2026', count: 4 }],
      recentApplications: [
        {
          _id: '1',
          companyName: 'Linear',
          jobTitle: 'Product Engineer Intern',
          jobType: 'Internship',
          applicationDate: '2026-12-10T00:00:00.000Z',
          status: 'Interview',
        },
      ],
      upcomingInterviews: [],
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Linear')).toBeInTheDocument();
      expect(screen.getByText('Product Engineer Intern · Internship')).toBeInTheDocument();
      expect(screen.getByText('Status Distribution')).toBeInTheDocument();
      expect(screen.getByText('Applications Over Time')).toBeInTheDocument();
    });
  });

  it('renders error banner when backend API fails', async () => {
    service.getDashboardStats.mockRejectedValue({
      request: {},
      message: 'Network Error',
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/unable to reach the applytrack server/i);
    });
  });
});
