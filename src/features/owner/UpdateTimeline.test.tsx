import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { saveBranchStock } from '@/features/owner/ownerStockSave';
import UpdatesPage from '@/pages/owner/UpdatesPage';
import { UpdateTimeline } from './UpdateTimeline';

describe('UpdateTimeline', () => {
  const hospital = SAMPLE_BRANCHES[0];

  afterEach(async () => {
    window.localStorage.clear();
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  it('renders weekly groups with added, removed, and changed items and old/new values', () => {
    render(
      <MemoryRouter>
        <UpdateTimeline branch={hospital} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Weekly Stock Updates')).toBeInTheDocument();
    expect(screen.getByText('ORS Powder')).toBeInTheDocument();
    expect(screen.getByText('Metformin')).toBeInTheDocument();
    expect(screen.getByText('Ranitidine')).toBeInTheDocument();

    // Price old -> new and delta
    expect(screen.getAllByText('₹40').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹42').length).toBeGreaterThan(0);
    expect(screen.getAllByText('+₹2').length).toBeGreaterThan(0);

    // Availability old -> new
    expect(screen.getAllByText('In Stock').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Low Stock').length).toBeGreaterThan(0);
  });

  it('renders clearly in Hindi when language is switched to hi', async () => {
    await act(async () => {
      await i18n.changeLanguage('hi');
    });

    render(
      <MemoryRouter>
        <UpdateTimeline branch={hospital} />
      </MemoryRouter>,
    );

    expect(screen.getByText('साप्ताहिक स्टॉक अपडेट')).toBeInTheDocument();
    expect(screen.getByText(hospital.nameHi)).toBeInTheDocument();
    expect(screen.getAllByText(/उपलब्ध/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('कम स्टॉक').length).toBeGreaterThan(0);
  });

  it('renders branch-not-found state for unknown slug on UpdatesPage', () => {
    render(
      <MemoryRouter initialEntries={['/b/unknown-branch/updates']}>
        <Routes>
          <Route path="/b/:slug/updates" element={<UpdatesPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Branch not found')).toBeInTheDocument();
  });

  it('shows the latest short history code, verifies on click, and explains comparison in plain words', async () => {
    render(
      <MemoryRouter>
        <UpdateTimeline branch={hospital} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('updates-history-code').textContent).toMatch(
        /^[A-F0-9]{8}$/,
      );
    });

    expect(
      screen.getByText(
        /reveals changes only when compared with an earlier printed or saved code/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/tamper[- ]?proof|certified/i)).toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: /check this history/i }),
    );

    expect(
      await screen.findByText(/history check passed/i),
    ).toBeInTheDocument();
  });

  it('shows owner-saved stock updates with added, removed, and changed old/new values on UpdatesPage', async () => {
    const first = hospital.stock[0]!;
    const removed = hospital.stock[1]!;
    const nextStock = [
      {
        ...first,
        mrpInr: first.mrpInr + 15,
        status: 'low_stock' as const,
      },
      ...hospital.stock.slice(2),
      {
        id: 'owner-added-1',
        genericName: 'Vitamin C',
        brandName: 'SampleCee 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'OTC' as const,
        status: 'in_stock' as const,
        mrpInr: 35,
        unit: 'strip of 10',
        updatedDaysAgo: 0,
      },
    ];

    saveBranchStock(hospital, nextStock);

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/updates`]}>
        <Routes>
          <Route path="/b/:slug/updates" element={<UpdatesPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/stock updated: 1 added, 1 edited, 1 removed/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Vitamin C')).toBeInTheDocument();
    expect(screen.getAllByText(removed.genericName).length).toBeGreaterThan(0);
    expect(screen.getAllByText(`₹${first.mrpInr}`).length).toBeGreaterThan(0);
    expect(screen.getAllByText(`₹${first.mrpInr + 15}`).length).toBeGreaterThan(
      0,
    );

    await act(async () => {
      await i18n.changeLanguage('hi');
    });

    expect(
      screen.getByText(/स्टॉक अपडेट: 1 जोड़े गए, 1 संपादित, 1 हटाए गए/),
    ).toBeInTheDocument();
  });
});
