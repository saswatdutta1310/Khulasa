import { fireEvent, render, screen } from '@testing-library/react';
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

  it('reports completion when the loaded pharmacy details are valid', () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: /check details/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      /all required details look complete/i,
    );
  });
});
