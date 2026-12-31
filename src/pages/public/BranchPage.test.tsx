import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import BranchPage from './BranchPage';

describe('BranchPage', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the full counter landing page for a valid branch slug', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${branch.slug}`]}>
        <Routes>
          <Route path="/b/:slug" element={<BranchPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: branch.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('searchbox', { name: /search medicines/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /search medicines/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /verify licence/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /counter check/i }),
    ).toHaveAttribute('href', `/b/${branch.slug}/check`);
    expect(
      screen.getByRole('link', { name: /report side effect or grievance/i }),
    ).toHaveAttribute('href', `/b/${branch.slug}/report`);
    expect(screen.getByText(branch.pharmacist.name)).toBeInTheDocument();
    expect(screen.getByText(/categories available/i)).toBeInTheDocument();
    expect(screen.getByText(/pharmacy services/i)).toBeInTheDocument();
    expect(screen.getByText(/hours & location/i)).toBeInTheDocument();
    expect(screen.getByText(/not for orders/i)).toBeInTheDocument();
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    render(
      <MemoryRouter initialEntries={['/b/unknown-branch']}>
        <Routes>
          <Route path="/b/:slug" element={<BranchPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
