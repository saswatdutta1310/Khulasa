import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import '@/i18n';
import OwnerPage from '@/pages/owner/OwnerPage';
import { CounterPoster } from './CounterPoster';

function renderOwnerPosterTab() {
  render(
    <MemoryRouter initialEntries={['/owner']}>
      <Routes>
        <Route path="/owner" element={<OwnerPage />} />
      </Routes>
    </MemoryRouter>,
  );

  const posterTab = screen.getByRole('tab', { name: /qr poster/i });
  fireEvent.mouseDown(posterTab);
  fireEvent.click(posterTab);
}

describe('CounterPoster', () => {
  const hospital = SAMPLE_BRANCHES[0];
  const branchUrl = 'https://khulasa.demo/';

  it('renders bilingual English and Hindi branch details and readable URL', () => {
    render(<CounterPoster branch={hospital} branchUrl={branchUrl} />);

    expect(screen.getByText(hospital.name)).toBeInTheDocument();
    expect(screen.getByText(hospital.nameHi)).toBeInTheDocument();
    expect(screen.getByTestId('poster-branch-url')).toHaveTextContent(
      branchUrl,
    );
    expect(
      screen.getByText(/scan to view medicine stock/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/स्कैन करें/)).toBeInTheDocument();
  });

  it('keeps the QR code dark on white in a white frame and encodes the branch URL', () => {
    render(<CounterPoster branch={hospital} branchUrl={branchUrl} />);

    const frame = screen.getByTestId('poster-qr-frame');
    expect(frame).toHaveClass('bg-white');

    const svg = frame.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.querySelector('title')?.textContent).toBe(branchUrl);

    const paths = svg?.querySelectorAll('path') ?? [];
    expect(paths.length).toBeGreaterThanOrEqual(2);
    expect(paths[0]).toHaveAttribute('fill', '#ffffff');
    expect(paths[1]).toHaveAttribute('fill', '#111111');
  });

  it('renders Print button on OwnerPage QR poster tab and calls window.print', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    renderOwnerPosterTab();

    const printBtn = screen.getByRole('button', { name: /print poster/i });
    fireEvent.click(printBtn);
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });

  it('switches between A4 and A5 paper sizes', () => {
    renderOwnerPosterTab();

    const poster = screen.getByRole('article');
    expect(poster).toHaveAttribute('data-paper-size', 'a4');
    expect(
      screen.getByTestId('poster-qr-frame').querySelector('svg'),
    ).toHaveAttribute('width', '232');

    fireEvent.click(screen.getByRole('button', { name: /A5/i }));
    expect(poster).toHaveAttribute('data-paper-size', 'a5');
    expect(
      screen.getByTestId('poster-qr-frame').querySelector('svg'),
    ).toHaveAttribute('width', '176');
  });

  it('marks only the poster as print root and excludes the toolbar', () => {
    renderOwnerPosterTab();

    const poster = screen.getByRole('article');
    expect(poster).toHaveClass('poster-print-root');
    const printBtn = screen.getByRole('button', { name: /print poster/i });
    expect(printBtn.closest('.poster-print-root')).toBeNull();
  });

  it('renders saved owner details from localStorage on OwnerPage QR poster tab', () => {
    window.localStorage.setItem(
      OWNER_EDITS_STORAGE_KEY,
      JSON.stringify({
        [hospital.slug]: {
          name: 'Saved Poster Pharmacy',
          phone: '0522-9998888',
          pharmacist: { name: 'Dr. Saved Pharmacist' },
        },
      }),
    );

    renderOwnerPosterTab();

    expect(screen.getAllByText('Saved Poster Pharmacy').length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText(/0522-9998888/)).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Saved Pharmacist/)).toBeInTheDocument();
  });

  afterEach(() => {
    window.localStorage.clear();
  });
});
