import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { HOSPITAL_SAMPLE_SLUG, setActiveSampleSlug } from './hooks/useBranch';
import './i18n';
import App, { AppRoutes } from './App';

describe('App', () => {
  beforeEach(() => {
    setActiveSampleSlug(HOSPITAL_SAMPLE_SLUG);
  });

  it('renders pharmacy home at root and shows the sample data ribbon', async () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
    expect(
      await screen.findByRole(
        'heading',
        { name: /gomti care hospital pharmacy/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it.each([
    '/b/gomti-hospital-pharmacy/proof',
    '/b/gomti-hospital-pharmacy/licence',
    '/b/gomti-hospital-pharmacy/check',
    '/console',
  ])('redirects old route %s to home', async (oldPath) => {
    render(
      <MemoryRouter initialEntries={[oldPath]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole(
        'heading',
        { name: /gomti care hospital pharmacy/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it.each([
    {
      path: '/medicines',
      match: /stock availability/i,
    },
    {
      path: '/medicines/gomti-1',
      match: /Arogya Sample Labs/i,
    },
    {
      path: '/about',
      match: /24x7 in-patient/i,
    },
    {
      path: '/contact',
      match: /\+91-522-000-0101/i,
    },
    {
      path: '/owner',
      match: /owner stock import/i,
    },
  ])('renders route $path', async ({ path, match }) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(match, {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });
});
