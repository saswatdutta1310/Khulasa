import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { BranchOpenActions } from './BranchOpenActions';

function LocationProbe() {
  const location = useLocation();
  return (
    <div data-testid="location">{location.pathname + location.search}</div>
  );
}

describe('BranchOpenActions', () => {
  const open24Branch = SAMPLE_BRANCHES[0]!;
  const timedBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows open status and links to stock search and licence verification', () => {
    render(
      <MemoryRouter>
        <BranchOpenActions branch={open24Branch} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/open now/i)).toBeInTheDocument();
    expect(screen.getByText(/open 24 hours/i)).toBeInTheDocument();
    expect(
      screen.getByRole('searchbox', { name: /search medicines/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /search medicines/i }),
    ).toHaveAttribute('href', `/b/${open24Branch.slug}/stock`);
    expect(
      screen.getByRole('link', { name: /verify licence/i }),
    ).toHaveAttribute('href', `/b/${open24Branch.slug}/licence`);
  });

  it('navigates to stock search with query when search form is submitted', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${open24Branch.slug}`]}>
        <Routes>
          <Route
            path="/b/:slug"
            element={<BranchOpenActions branch={open24Branch} />}
          />
          <Route path="/b/:slug/stock" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    const searchInput = screen.getByRole('searchbox', {
      name: /search medicines/i,
    });
    fireEvent.change(searchInput, { target: { value: 'Paracetamol' } });
    fireEvent.submit(searchInput.closest('form')!);

    expect(screen.getByTestId('location')).toHaveTextContent(
      `/b/${open24Branch.slug}/stock?q=Paracetamol`,
    );
  });

  it('shows closed status outside IST operating hours', () => {
    // 2026-12-30T23:30:00+05:30 is late night IST when retail branch is closed
    const lateNightIst = new Date('2026-12-30T23:30:00+05:30');
    render(
      <MemoryRouter>
        <BranchOpenActions branch={timedBranch} now={lateNightIst} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/closed now/i)).toBeInTheDocument();
  });
});
