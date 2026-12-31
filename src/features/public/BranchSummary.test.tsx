import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { BranchSummary } from './BranchSummary';

describe('BranchSummary', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders branch name, address, pincode, and date stamp', () => {
    render(<BranchSummary branch={branch} />);

    expect(
      screen.getByRole('heading', { name: branch.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(/plot 14, sample medical enclave/i)).toBeVisible();
    expect(screen.getByText(branch.pincode)).toBeInTheDocument();
    expect(screen.getByText(/in-patient and outpatient/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /last updated/i })).toBeVisible();
  });

  it('renders Hindi branch name when language is hi', async () => {
    await i18n.changeLanguage('hi');
    render(<BranchSummary branch={branch} />);

    expect(
      screen.getByRole('heading', { name: branch.nameHi }),
    ).toBeInTheDocument();
  });
});
