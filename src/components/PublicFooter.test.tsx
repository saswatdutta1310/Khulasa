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
    expect(screen.getByText(/UP-LKO-20F-SAMPLE-103/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /pharmacist login \(demo\)/i }),
    ).toHaveAttribute('href', '/owner');
  });
});
