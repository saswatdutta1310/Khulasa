import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import '@/i18n';
import { PublicFooter } from './PublicFooter';

describe('PublicFooter', () => {
  it('renders the ADR helpline and disclaimer', () => {
    render(
      <MemoryRouter>
        <PublicFooter />
      </MemoryRouter>,
    );

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText(/adr helpline/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '1800-180-3024' })).toHaveAttribute(
      'href',
      'tel:18001803024',
    );
    expect(screen.getByText(/not government-approved/i)).toBeInTheDocument();
  });

  it('links to the branch ADR report page when branchSlug is set', () => {
    render(
      <MemoryRouter>
        <PublicFooter branchSlug="gomti-nagar-main" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: /submit branch adr report/i }),
    ).toHaveAttribute('href', '/b/gomti-nagar-main/report');
  });
});
