import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import './i18n';
import App, { AppRoutes } from './App';

describe('App', () => {
  it('renders without crashing and shows the sample data ribbon', async () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
    expect(
      await screen.findByText(
        /khulasa pharmacy disclosure directory/i,
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('redirects /b/:slug/proof to the licence page', async () => {
    render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy/proof']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findAllByText(
        /UP-LKO-20F-SAMPLE-103/i,
        {},
        { timeout: 5000 },
      ),
    ).not.toHaveLength(0);
  });

  it.each([
    {
      path: '/b/gomti-hospital-pharmacy/medicine/gomti-1',
      match: /Arogya Sample Labs/i,
    },
    {
      path: '/b/gomti-hospital-pharmacy/pharmacist',
      match: /UPPC-SAMPLE-00412/i,
    },
    {
      path: '/b/gomti-hospital-pharmacy/about',
      match: /24x7 in-patient/i,
    },
    {
      path: '/b/gomti-hospital-pharmacy/contact',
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
