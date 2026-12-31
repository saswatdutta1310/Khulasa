import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { HOSPITAL_SAMPLE_SLUG, setActiveSampleSlug } from '@/hooks/useBranch';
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
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    setActiveSampleSlug(HOSPITAL_SAMPLE_SLUG);
    await i18n.changeLanguage('en');
  });

  it('renders the pharmacy home page at root with retail/hospital sample switch', () => {
    renderHomePage();

    expect(
      screen.getByRole('heading', { name: hospitalBranch.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /hospital pharmacy/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /retail medical store/i }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('searchbox', { name: /search medicines/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /search medicines/i }),
    ).toHaveAttribute('href', '/medicines');
    expect(
      screen.getAllByText(hospitalBranch.licenses[0]!.licenseNumber).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(hospitalBranch.pharmacist.name),
    ).toBeInTheDocument();
    expect(
      screen.getByText(hospitalBranch.pharmacist.registrationNumber),
    ).toBeInTheDocument();
  });

  it('switches between hospital and retail pharmacy samples', () => {
    renderHomePage();

    const retailBtn = screen.getByRole('button', {
      name: /retail medical store/i,
    });
    fireEvent.click(retailBtn);

    expect(retailBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', { name: retailBranch.name }),
    ).toBeInTheDocument();
  });
});
