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
      within(primaryNav).getByRole('link', { name: /directory/i }),
    ).toHaveAttribute('href', '/');
    expect(
      within(primaryNav).getByRole('link', { name: /policies/i }),
    ).toHaveAttribute('href', '/policies');
    expect(screen.getByText('Register content')).toBeInTheDocument();
  });

  it('renders branch header with pharmacy name, 6 links, and language switch', () => {
    render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy']}>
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

    const branchNav = within(banner).getByRole('navigation', {
      name: /branch register navigation/i,
    });
    expect(
      within(branchNav).getByRole('link', { name: /^home$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy');
    expect(
      within(branchNav).getByRole('link', { name: /^medicines$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/stock');
    expect(
      within(branchNav).getByRole('link', { name: /^licence$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/licence');
    expect(
      within(branchNav).getByRole('link', { name: /^pharmacist$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/pharmacist');
    expect(
      within(branchNav).getByRole('link', { name: /^about$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/about');
    expect(
      within(branchNav).getByRole('link', { name: /^contact$/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/contact');

    expect(
      within(banner).getByRole('group', { name: /language/i }),
    ).toBeInTheDocument();
  });

  it('renders branch header links in Hindi when language is hi', async () => {
    await i18n.changeLanguage('hi');
    render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy']}>
        <PublicLayout branchSlug="gomti-hospital-pharmacy">
          <p>Branch content</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    const branchNav = screen.getByRole('navigation', {
      name: /शाखा रजिस्टर नेविगेशन/,
    });
    expect(
      within(branchNav).getByRole('link', { name: 'होम' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy');
    expect(
      within(branchNav).getByRole('link', { name: 'दवाइयाँ' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/stock');
    expect(
      within(branchNav).getByRole('link', { name: 'लाइसेंस' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/licence');
    expect(
      within(branchNav).getByRole('link', { name: 'फ़ार्मासिस्ट' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/pharmacist');
    expect(
      within(branchNav).getByRole('link', { name: 'परिचय' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/about');
    expect(
      within(branchNav).getByRole('link', { name: 'संपर्क' }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy/contact');
  });
});
