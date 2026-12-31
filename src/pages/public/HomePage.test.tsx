import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import HomePage from './HomePage';

function renderHomePage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the plain headline and all three sample branches', () => {
    renderHomePage();

    expect(
      screen.getByRole('heading', {
        name: /Public pharmacy disclosures in one clear page/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /Gomti Care Hospital Pharmacy/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /Civil Lines Retail Chemist/i }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('button', { name: /Kashi Gate Medical Store/i }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches the selected branch when another sample branch is clicked', () => {
    renderHomePage();

    const secondBranch = screen.getByRole('button', {
      name: /Civil Lines Retail Chemist/i,
    });
    fireEvent.click(secondBranch);

    expect(secondBranch).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('link', { name: /Open branch page/i }),
    ).toHaveAttribute('href', '/b/civil-lines-chemist');
  });

  it('links to owner console and counter poster for the selected branch', () => {
    renderHomePage();

    expect(
      screen.getByRole('link', { name: /Owner console/i }),
    ).toHaveAttribute('href', '/owner');
    expect(
      screen.getByRole('link', { name: /Counter QR poster/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/poster');

    fireEvent.click(
      screen.getByRole('button', { name: /Kashi Gate Medical Store/i }),
    );

    expect(
      screen.getByRole('link', { name: /Counter QR poster/i }),
    ).toHaveAttribute('href', '/b/kashi-medical-store/poster');
  });
});
