import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { PharmacistCard } from './PharmacistCard';

describe('PharmacistCard', () => {
  const pharmacist = SAMPLE_BRANCHES[0]!.pharmacist;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders pharmacist name, qualification, registration number, and placeholder portrait', () => {
    render(<PharmacistCard pharmacist={pharmacist} />);

    expect(screen.getByText(pharmacist.name)).toBeInTheDocument();
    expect(screen.getByText(pharmacist.qualification)).toBeInTheDocument();
    expect(screen.getByText(pharmacist.registrationNumber)).toBeInTheDocument();
    expect(screen.getByText(/on duty/i)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /sample portrait placeholder/i }),
    ).toBeInTheDocument();
  });
});
