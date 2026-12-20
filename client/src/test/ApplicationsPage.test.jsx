import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApplicationsPage from '../pages/ApplicationsPage';
import { SettingsProvider } from '../context/SettingsContext';
import { ToastProvider } from '../context/ToastContext';
import { ApplicationProvider } from '../context/ApplicationContext';
import * as service from '../services/applicationService';

vi.mock('../services/applicationService', () => ({
  getApplications: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}));

const renderApplications = () =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SettingsProvider>
        <ToastProvider>
          <ApplicationProvider>
            <ApplicationsPage />
          </ApplicationProvider>
        </ToastProvider>
      </SettingsProvider>
    </MemoryRouter>
  );

describe('ApplicationsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders applications and triggers delete confirmation dialog', async () => {
    const user = userEvent.setup();
    service.getApplications.mockResolvedValue({
      applications: [
        {
          _id: 'abc123',
          companyName: 'Figma',
          jobTitle: 'SWE Intern',
          jobType: 'Internship',
          workMode: 'Hybrid',
          location: 'San Francisco',
          applicationDate: '2026-12-08T00:00:00.000Z',
          status: 'Applied',
        },
      ],
      pagination: { total: 1, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    });
    service.deleteApplication.mockResolvedValue({ id: 'abc123' });

    renderApplications();

    await waitFor(() => {
      expect(screen.getAllByText('Figma').length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: /delete figma application/i }));
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() => {
      expect(service.deleteApplication).toHaveBeenCalledWith('abc123');
    });
  });

  it('calls backend API with selected status filter', async () => {
    const user = userEvent.setup();
    service.getApplications.mockResolvedValue({
      applications: [],
      pagination: { total: 0, page: 1, limit: 10, totalPages: 0, hasNextPage: false, hasPrevPage: false },
    });

    renderApplications();

    await waitFor(() => {
      expect(service.getApplications).toHaveBeenCalledTimes(1);
    });

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'Offered');

    await waitFor(() => {
      expect(service.getApplications).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'Offered' })
      );
    });
  });
});
