import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ApplicationFormModal from '../components/ApplicationFormModal';

describe('ApplicationFormModal', () => {
  it('shows validation messages when required fields are empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ApplicationFormModal isOpen={true} onClose={vi.fn()} onSubmit={onSubmit} />
    );

    await user.click(screen.getByRole('button', { name: /create application/i }));

    expect(screen.getByText('Company name is required.')).toBeInTheDocument();
    expect(screen.getByText('Job title is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed valid payload and closes modal', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});
    const onClose = vi.fn();

    render(
      <ApplicationFormModal isOpen={true} onClose={onClose} onSubmit={onSubmit} />
    );

    await user.type(screen.getByLabelText(/company name/i), '  Shopify  ');
    await user.type(screen.getByLabelText(/job title/i), 'Backend Intern');
    await user.selectOptions(screen.getByLabelText(/application status/i), 'Interview');
    await user.click(screen.getByRole('button', { name: /create application/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Shopify',
          jobTitle: 'Backend Intern',
          status: 'Interview',
        })
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
