import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import ContactPage from './ContactPage';

describe('ContactPage', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderContactPage(slug: string) {
    render(
      <MemoryRouter initialEntries={[`/b/${slug}/contact`]}>
        <Routes>
          <Route path="/b/:slug/contact" element={<ContactPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders enquiry phone marked not for orders, grievance officer, and no message form', () => {
    renderContactPage(branch.slug);

    expect(
      screen.getByRole('heading', { name: /premises & enquiry contact/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(branch.phone).length).toBeGreaterThan(0);
    expect(screen.getByText(/not for orders/i)).toBeInTheDocument();
    expect(screen.getByText(branch.grievanceOfficer!.name)).toBeInTheDocument();
    expect(
      screen.getByText(branch.grievanceOfficer!.email),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no online message or order form/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(document.querySelector('form')).toBeNull();
  });

  it('renders Hindi labels when language is Hindi', async () => {
    await i18n.changeLanguage('hi');
    renderContactPage(branch.slug);

    expect(
      screen.getByRole('heading', { name: /परिसर एवं पूछताछ संपर्क/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/कोई ऑनलाइन संदेश या ऑर्डर फ़ॉर्म नहीं है/i),
    ).toBeInTheDocument();
    expect(screen.getByText(branch.grievanceOfficer!.name)).toBeInTheDocument();
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    renderContactPage('unknown-branch');

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
