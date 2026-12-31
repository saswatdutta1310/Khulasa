import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { AppRoutes } from '@/App';
import { getBranchBySlug } from '@/data/branches';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import { OwnerSetupForm } from './OwnerSetupForm';

function renderForm() {
  return render(
    <MemoryRouter>
      <OwnerSetupForm />
    </MemoryRouter>,
  );
}

describe('OwnerSetupForm', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('renders the demo panel notice, A, B and C sections without login', () => {
    renderForm();

    expect(
      screen.getByText(/demo panel, saved only on this device/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/section a — required by the order/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/section b — hospital/i)).toBeInTheDocument();
    expect(screen.getByText(/section c — good practice/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
  });

  it('validates the PIN code and pharmacy name on check', () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/pin code/i), {
      target: { value: '123' },
    });
    fireEvent.change(screen.getByLabelText(/pharmacy name \(english\)/i), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: /check details/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/pin code must be 6 digits/i)).toBeInTheDocument();
    expect(
      screen.getByText(/pharmacy name \(english\) is required/i),
    ).toBeInTheDocument();
  });

  it('uploads a pharmacist photo and shows its preview', async () => {
    const { container } = renderForm();
    const input = container.querySelector('input[type="file"]');
    expect(input).not.toBeNull();

    const pngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const file = new File(
      [Uint8Array.from(atob(pngBase64), (c) => c.charCodeAt(0))],
      'pharmacist.png',
      {
        type: 'image/png',
      },
    );

    fireEvent.change(input as HTMLInputElement, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByAltText('Pharmacist photo preview')).toHaveAttribute(
        'src',
        expect.stringContaining('data:image/png'),
      );
    });
  });

  it('rejects a non-image photo', () => {
    const { container } = renderForm();
    const input = container.querySelector('input[type="file"]');
    const file = new File(['not an image'], 'notes.txt', {
      type: 'text/plain',
    });

    fireEvent.change(input as HTMLInputElement, { target: { files: [file] } });

    expect(
      screen.getByText(/choose a jpg, png or webp image/i),
    ).toBeInTheDocument();
  });

  it('previews the current details before saving', () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/pharmacy name \(english\)/i), {
      target: { value: 'Test Pharmacy' },
    });

    expect(
      screen.getByText('Test Pharmacy', { selector: 'p' }),
    ).toBeInTheDocument();
  });

  it('saves details, stamps the last update and adds a history entry', async () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/pharmacy name \(english\)/i), {
      target: { value: 'Test Pharmacy' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        /saved on this device/i,
      ),
    );

    const stored = window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY);
    expect(stored).toBeTruthy();
    const edits = JSON.parse(stored as string)['gomti-hospital-pharmacy'];

    expect(edits.name).toBe('Test Pharmacy');
    expect(edits.lastUpdatedDaysAgo).toBe(0);
    expect(edits.history[0].summary).toContain('Updated pharmacy details');
    expect(edits.pharmacist.name).toBe(
      getBranchBySlug('gomti-hospital-pharmacy')!.pharmacist.name,
    );
  });

  it('publishes saved details to the public page', async () => {
    const { unmount } = renderForm();

    fireEvent.change(screen.getByLabelText(/pharmacy name \(english\)/i), {
      target: { value: 'Test Pharmacy' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        /saved on this device/i,
      ),
    );
    unmount();

    render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findAllByText('Test Pharmacy', {}, { timeout: 5000 }),
    ).not.toHaveLength(0);
  });

  it('restores the sample data when the demo is reset', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderForm();

    fireEvent.change(screen.getByLabelText(/pharmacy name \(english\)/i), {
      target: { value: 'Test Pharmacy' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        /saved on this device/i,
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: /reset demo/i }));

    await waitFor(() =>
      expect(window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY)).toBeNull(),
    );
    expect(screen.getByLabelText(/pharmacy name \(english\)/i)).toHaveValue(
      getBranchBySlug('gomti-hospital-pharmacy')!.name,
    );
    confirm.mockRestore();
  });

  it('reports completion when the loaded pharmacy details are valid', () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: /check details/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      /all required details look complete/i,
    );
  });
});
