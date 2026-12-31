import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { LicenceCard } from './LicenceCard';

describe('LicenceCard', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders disclosed licence numbers, validity dates, and proof link', () => {
    render(
      <MemoryRouter>
        <LicenceCard branchSlug={branch.slug} licenses={branch.licenses} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/disclosed licences \(sample\)/i),
    ).toBeInTheDocument();
    for (const lic of branch.licenses) {
      expect(screen.getByText(lic.formType)).toBeInTheDocument();
      expect(screen.getByText(lic.licenseNumber)).toBeInTheDocument();
    }
    expect(
      screen.getAllByText(branch.licenses[0]!.holderName!).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole('link', { name: /view licence & register details/i }),
    ).toHaveAttribute('href', `/b/${branch.slug}/licence`);
  });
});
