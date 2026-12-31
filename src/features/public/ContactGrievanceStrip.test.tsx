import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { ContactGrievanceStrip } from './ContactGrievanceStrip';

describe('ContactGrievanceStrip', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders enquiry phone marked not for orders and grievance link', () => {
    render(
      <MemoryRouter>
        <ContactGrievanceStrip branchSlug={branch.slug} phone={branch.phone} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/not for orders/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: branch.phone })).toHaveAttribute(
      'href',
      `tel:${branch.phone}`,
    );
    expect(
      screen.getByRole('link', { name: /report side effect or grievance/i }),
    ).toHaveAttribute('href', `/b/${branch.slug}/report`);
  });
});
