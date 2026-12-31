import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import AboutPage from './AboutPage';

describe('AboutPage', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderAboutPage(slug: string) {
    render(
      <MemoryRouter initialEntries={[`/b/${slug}/about`]}>
        <Routes>
          <Route path="/b/:slug/about" element={<AboutPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders store introduction, services, and 24-hour timings in English', () => {
    renderAboutPage(hospitalBranch.slug);

    expect(
      screen.getByRole('heading', { name: hospitalBranch.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(/about this pharmacy/i)).toBeInTheDocument();
    expect(screen.getByText(hospitalBranch.about!)).toBeInTheDocument();
    expect(screen.getByText(/pharmacy services/i)).toBeInTheDocument();
    for (const service of hospitalBranch.services!) {
      expect(screen.getByText(service)).toBeInTheDocument();
    }
    expect(screen.getByText(/open 24 hours \(IST\)/i)).toBeInTheDocument();
    expect(
      screen.getAllByText(hospitalBranch.licenses[0]!.licenseNumber).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(hospitalBranch.pharmacist.name),
    ).toBeInTheDocument();
    expect(
      screen.getByText(hospitalBranch.pharmacist.registrationNumber),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('renders weekly timings and Hindi copy when language is Hindi', async () => {
    await i18n.changeLanguage('hi');
    renderAboutPage(retailBranch.slug);

    expect(
      screen.getByRole('heading', { name: retailBranch.nameHi }),
    ).toBeInTheDocument();
    expect(screen.getByText('इस फ़ार्मेसी के बारे में')).toBeInTheDocument();
    expect(screen.getByText(retailBranch.aboutHi!)).toBeInTheDocument();
    expect(screen.getByText('फ़ार्मेसी सेवाएँ')).toBeInTheDocument();
    expect(screen.getByText('रवि')).toBeInTheDocument();
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    renderAboutPage('unknown-branch');

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
