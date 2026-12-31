import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import '@/i18n';
import PosterPage from '@/pages/owner/PosterPage';
import { CounterPoster } from './CounterPoster';

describe('CounterPoster', () => {
  const hospital = SAMPLE_BRANCHES[0];
  const branchUrl = `https://khulasa.demo/b/${hospital.slug}`;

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

  it('renders Print button on PosterPage and calls window.print', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/poster`]}>
        <Routes>
          <Route path="/b/:slug/poster" element={<PosterPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const printBtn = screen.getByRole('button', { name: /print poster/i });
    fireEvent.click(printBtn);
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });

  it('switches between A4 and A5 paper sizes', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/poster`]}>
        <Routes>
          <Route path="/b/:slug/poster" element={<PosterPage />} />
        </Routes>
      </MemoryRouter>,
    );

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
    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/poster`]}>
        <Routes>
          <Route path="/b/:slug/poster" element={<PosterPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const poster = screen.getByRole('article');
    expect(poster).toHaveClass('poster-print-root');
    const printBtn = screen.getByRole('button', { name: /print poster/i });
    expect(printBtn.closest('.poster-print-root')).toBeNull();
  });

  it('renders saved owner details from localStorage on PosterPage', () => {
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

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/poster`]}>
        <Routes>
          <Route path="/b/:slug/poster" element={<PosterPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Saved Poster Pharmacy')).toBeInTheDocument();
    expect(screen.getByText(/0522-9998888/)).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Saved Pharmacist/)).toBeInTheDocument();
  });

  afterEach(() => {
    window.localStorage.clear();
  });
});
