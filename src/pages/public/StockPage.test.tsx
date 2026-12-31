import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import StockPage from './StockPage';

describe('StockPage', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders prescription notice and disclosure table for a valid branch', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${hospitalBranch.slug}/stock`]}>
        <Routes>
          <Route path="/b/:slug/stock" element={<StockPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /stock availability/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/prescription & counter disclosure notice/i),
    ).toBeInTheDocument();

    for (const item of hospitalBranch.stock) {
      expect(screen.getAllByText(item.genericName).length).toBeGreaterThan(0);
      expect(screen.getAllByText(item.brandName).length).toBeGreaterThan(0);
    }
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    render(
      <MemoryRouter initialEntries={['/b/unknown-branch/stock']}>
        <Routes>
          <Route path="/b/:slug/stock" element={<StockPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
