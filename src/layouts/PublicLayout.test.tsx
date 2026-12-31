import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import '@/i18n';
import { PublicLayout } from './PublicLayout';

describe('PublicLayout', () => {
  it('renders header navigation and children', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <PublicLayout>
          <p>Register content</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    const primaryNav = screen.getByRole('navigation', {
      name: /primary navigation/i,
    });
    expect(primaryNav).toBeInTheDocument();
    expect(
      within(primaryNav).getByRole('link', { name: /directory/i }),
    ).toHaveAttribute('href', '/');
    expect(
      within(primaryNav).getByRole('link', { name: /policies/i }),
    ).toHaveAttribute('href', '/policies');
    expect(screen.getByText('Register content')).toBeInTheDocument();
  });

  it('renders branch sub-navigation when branchSlug is provided', () => {
    render(
      <MemoryRouter initialEntries={['/b/gomti-nagar-main']}>
        <PublicLayout
          branchSlug="gomti-nagar-main"
          branchName="Gomti Nagar Main"
        >
          <p>Branch content</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    expect(screen.getByText('Gomti Nagar Main')).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: /branch register navigation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /stock/i })).toHaveAttribute(
      'href',
      '/b/gomti-nagar-main/stock',
    );
    expect(
      screen.getByRole('link', { name: /proof & licenses/i }),
    ).toHaveAttribute('href', '/b/gomti-nagar-main/proof');
    expect(
      screen.getByRole('link', { name: /prescription check/i }),
    ).toHaveAttribute('href', '/b/gomti-nagar-main/check');
  });
});
