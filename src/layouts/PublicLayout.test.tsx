import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { PublicLayout } from './PublicLayout';

describe('PublicLayout', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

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
      within(primaryNav).getByRole('link', { name: /^home$/i }),
    ).toHaveAttribute('href', '/');
    expect(
      within(primaryNav).getByRole('link', { name: /^medicines$/i }),
    ).toHaveAttribute('href', '/medicines');
    expect(
      within(primaryNav).getByRole('link', { name: /^about$/i }),
    ).toHaveAttribute('href', '/about');
    expect(
      within(primaryNav).getByRole('link', { name: /^contact$/i }),
    ).toHaveAttribute('href', '/contact');
    expect(screen.getByText('Register content')).toBeInTheDocument();
  });

  it('renders branch header with pharmacy name and language switch', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <PublicLayout
          branchSlug="gomti-hospital-pharmacy"
          branchName="Gomti Care Hospital Pharmacy (Sample)"
        >
          <p>Branch content</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    const banner = screen.getByRole('banner');
    expect(
      within(banner).getByText('Gomti Care Hospital Pharmacy (Sample)'),
    ).toBeInTheDocument();
    expect(
      within(banner).getByRole('group', { name: /language/i }),
    ).toBeInTheDocument();
  });

  it('renders header links in Hindi when language is hi', async () => {
    await i18n.changeLanguage('hi');
    render(
      <MemoryRouter initialEntries={['/']}>
        <PublicLayout branchSlug="gomti-hospital-pharmacy">
          <p>Branch content</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    const primaryNav = screen.getByRole('navigation', {
      name: /मुख्य नेविगेशन/,
    });
    expect(
      within(primaryNav).getByRole('link', { name: 'होम' }),
    ).toHaveAttribute('href', '/');
    expect(
      within(primaryNav).getByRole('link', { name: 'दवाइयाँ' }),
    ).toHaveAttribute('href', '/medicines');
    expect(
      within(primaryNav).getByRole('link', { name: 'परिचय' }),
    ).toHaveAttribute('href', '/about');
    expect(
      within(primaryNav).getByRole('link', { name: 'संपर्क' }),
    ).toHaveAttribute('href', '/contact');
  });
});
