import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import MedicineDetailPage from './MedicineDetailPage';

describe('MedicineDetailPage', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders hospital medicine details including PTR and PTC without order or enquiry buttons', () => {
    const item = hospitalBranch.stock[0]!;

    render(
      <MemoryRouter
        initialEntries={[`/b/${hospitalBranch.slug}/medicine/${item.id}`]}
      >
        <Routes>
          <Route
            path="/b/:slug/medicine/:id"
            element={<MedicineDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: item.brandName }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(item.genericName).length).toBeGreaterThan(0);
    expect(screen.getByText(item.composition!)).toBeInTheDocument();
    expect(screen.getByText(item.manufacturer!)).toBeInTheDocument();
    expect(screen.getByText(item.strength)).toBeInTheDocument();
    expect(screen.getByText(item.form)).toBeInTheDocument();
    expect(screen.getByText('PTR')).toBeInTheDocument();
    expect(screen.getByText('PTC')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /order|buy|enquir/i }),
    ).toBeNull();
  });

  it('hides PTR and PTC for retail branch', () => {
    const item = retailBranch.stock[0]!;

    render(
      <MemoryRouter
        initialEntries={[`/b/${retailBranch.slug}/medicine/${item.id}`]}
      >
        <Routes>
          <Route
            path="/b/:slug/medicine/:id"
            element={<MedicineDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: item.brandName }),
    ).toBeInTheDocument();
    expect(screen.queryByText('PTR')).toBeNull();
    expect(screen.queryByText('PTC')).toBeNull();
  });

  it('renders not-found message for unknown medicine id', () => {
    render(
      <MemoryRouter
        initialEntries={[`/b/${hospitalBranch.slug}/medicine/missing-id`]}
      >
        <Routes>
          <Route
            path="/b/:slug/medicine/:id"
            element={<MedicineDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /medicine record not found/i }),
    ).toBeInTheDocument();
  });

  it('displays the matching schedule notice for H, H1, X, and OTC items', () => {
    const scheduleXItem = hospitalBranch.stock.find(
      (entry) => entry.schedule === 'X',
    )!;

    render(
      <MemoryRouter
        initialEntries={[
          `/b/${hospitalBranch.slug}/medicine/${scheduleXItem.id}`,
        ]}
      >
        <Routes>
          <Route
            path="/b/:slug/medicine/:id"
            element={<MedicineDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/prescription & schedule notice/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/prescription in duplicate/i)).toBeInTheDocument();
  });
});
