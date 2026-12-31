import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/App';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';

describe('Licence and Pharmacist disclosure pages (e2e)', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderRoute(path: string) {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>,
    );
  }

  it('renders all required licence disclosure fields (A2-A5, owner, GSTIN) without verified wording', async () => {
    renderRoute(`/b/${hospitalBranch.slug}/licence`);

    await screen.findAllByText(
      /disclosed licences \(sample\)/i,
      {},
      { timeout: 5000 },
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /disclosed licences \(sample\)/i,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
    expect(screen.getAllByText(hospitalBranch.name).length).toBeGreaterThan(0);

    for (const license of hospitalBranch.licenses) {
      expect(screen.getByText(license.formType)).toBeInTheDocument();
      expect(screen.getAllByText(license.licenseNumber).length).toBeGreaterThan(
        0,
      );
      expect(screen.getAllByText(license.holderName!).length).toBeGreaterThan(
        0,
      );
      expect(
        screen.getAllByText(license.premisesAddress!).length,
      ).toBeGreaterThan(0);
      expect(screen.getAllByText(license.issueDate!).length).toBeGreaterThan(0);
      expect(screen.getAllByText(license.validUntil).length).toBeGreaterThan(0);
    }

    expect(screen.getByText(hospitalBranch.ownerName!)).toBeInTheDocument();
    expect(screen.getByText(hospitalBranch.gstin!)).toBeInTheDocument();
    expect(screen.getByText(/UP FSDA/i)).toBeInTheDocument();
    expect(screen.getByText(/UPSPC/i)).toBeInTheDocument();
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('renders licence page in Hindi with translated column and owner labels', async () => {
    await i18n.changeLanguage('hi');
    renderRoute(`/b/${retailBranch.slug}/licence`);

    await screen.findAllByText(/प्रकट लाइसेंस \(नमूना\)/i, {}, { timeout: 5000 });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /प्रकट लाइसेंस \(नमूना\)/i,
    );

    expect(screen.getAllByText(retailBranch.nameHi).length).toBeGreaterThan(0);
    expect(screen.getByText('लाइसेंस धारक')).toBeInTheDocument();
    expect(screen.getAllByText('लाइसेंस प्राप्त परिसर').length).toBeGreaterThan(0);
    expect(screen.getByText('जारी करने की तिथि')).toBeInTheDocument();
    expect(screen.getByText('स्वामी का नाम')).toBeInTheDocument();
    expect(screen.getByText(retailBranch.gstin!)).toBeInTheDocument();
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('renders all required pharmacist disclosure fields (A6-A8, qualification, duty hours) without verified wording', async () => {
    renderRoute(`/b/${hospitalBranch.slug}/pharmacist`);

    expect(
      await screen.findByRole(
        'heading',
        { name: /registered pharmacist & duty hours/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
    expect(screen.getAllByText(hospitalBranch.name).length).toBeGreaterThan(0);

    const pharmacist = hospitalBranch.pharmacist;
    expect(screen.getAllByText(pharmacist.name).length).toBeGreaterThan(0);
    expect(screen.getByText(pharmacist.registrationNumber)).toBeInTheDocument();
    expect(
      screen.getAllByText(pharmacist.qualification).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(pharmacist.dutyHours!)).toBeInTheDocument();

    const photo = screen.getByRole('img', { name: pharmacist.name });
    expect(photo).toHaveAttribute('src', pharmacist.photoUrl);

    expect(screen.getByText(/UPSPC/i)).toBeInTheDocument();
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('renders pharmacist page in Hindi with translated field labels', async () => {
    await i18n.changeLanguage('hi');
    renderRoute(`/b/${retailBranch.slug}/pharmacist`);

    expect(
      await screen.findByRole(
        'heading',
        { name: /पंजीकृत फ़ार्मासिस्ट एवं ड्यूटी समय/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    expect(screen.getAllByText(retailBranch.nameHi).length).toBeGreaterThan(0);
    expect(screen.getByText('योग्यता')).toBeInTheDocument();
    expect(screen.getByText('ड्यूटी समय')).toBeInTheDocument();
    expect(
      screen.getByText(retailBranch.pharmacist.registrationNumber),
    ).toBeInTheDocument();
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('renders not-found notices for unknown branch slugs on licence and pharmacist routes', async () => {
    renderRoute('/b/unknown-branch/licence');
    expect(
      await screen.findByRole(
        'heading',
        { name: /branch register not found/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    renderRoute('/b/unknown-branch/pharmacist');
    expect(
      await screen.findAllByRole(
        'heading',
        { name: /branch register not found/i },
        { timeout: 5000 },
      ),
    ).not.toHaveLength(0);
  });
});
