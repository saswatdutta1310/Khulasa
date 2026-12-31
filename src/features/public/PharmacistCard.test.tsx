import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { PharmacistCard } from './PharmacistCard';

describe('PharmacistCard', () => {
  const branch = SAMPLE_BRANCHES[0]!;
  const pharmacist = branch.pharmacist;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders pharmacist name, photo, qualification, registration number, and duty hours', () => {
    render(
      <MemoryRouter>
        <PharmacistCard pharmacist={pharmacist} branchSlug={branch.slug} />
      </MemoryRouter>,
    );

    expect(screen.getByText(pharmacist.name)).toBeInTheDocument();
    expect(screen.getByText(pharmacist.qualification)).toBeInTheDocument();
    expect(screen.getByText(pharmacist.registrationNumber)).toBeInTheDocument();
    expect(screen.getByText(/on duty/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: pharmacist.name })).toHaveAttribute(
      'src',
      pharmacist.photoUrl,
    );
    expect(
      screen.getByRole('link', { name: /view pharmacist & duty hours/i }),
    ).toHaveAttribute('href', `/b/${branch.slug}/pharmacist`);
  });

  it('renders placeholder portrait when photoUrl is absent', () => {
    render(
      <MemoryRouter>
        <PharmacistCard pharmacist={{ ...pharmacist, photoUrl: undefined }} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('img', { name: /sample portrait placeholder/i }),
    ).toBeInTheDocument();
  });
});
