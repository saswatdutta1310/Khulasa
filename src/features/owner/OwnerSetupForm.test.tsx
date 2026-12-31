import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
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

  it('reports completion when the loaded pharmacy details are valid', () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: /check details/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      /all required details look complete/i,
    );
  });
});
