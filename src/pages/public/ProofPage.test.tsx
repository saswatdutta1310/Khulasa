import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import ProofPage from './ProofPage';

describe('ProofPage', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderProofPage(slug: string) {
    render(
      <MemoryRouter initialEntries={[`/b/${slug}/proof`]}>
        <Routes>
          <Route path="/b/:slug/proof" element={<ProofPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders licence table and pharmacist details without verified seals', () => {
    renderProofPage(hospitalBranch.slug);

    expect(
      screen.getByRole('heading', { name: /licence & pharmacist disclosure/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/last confirmed by owner on/i)).toBeInTheDocument();

    for (const license of hospitalBranch.licenses) {
      expect(screen.getByText(license.formType)).toBeInTheDocument();
      // Licence number appears in both the table and footer; check the first occurrence
      expect(screen.getAllByText(license.licenseNumber)[0]).toBeInTheDocument();
    }

    expect(
      screen.getByText(hospitalBranch.pharmacist.name),
    ).toBeInTheDocument();
    expect(
      screen.getByText(hospitalBranch.pharmacist.registrationNumber),
    ).toBeInTheDocument();

    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    renderProofPage('unknown-branch');

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
