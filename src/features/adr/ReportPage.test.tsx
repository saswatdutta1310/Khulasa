import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import ReportPage from '@/pages/adr/ReportPage';

describe('ReportPage', () => {
  const hospital = SAMPLE_BRANCHES[0];

  afterEach(async () => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  it('shows the emergency banner at the top, optional questions, no name/phone fields, and call button', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/report`]}>
        <Routes>
          <Route path="/b/:slug/report" element={<ReportPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      /in an emergency go to the nearest hospital/i,
    );

    expect(screen.getByLabelText(/which medicine/i)).not.toBeRequired();
    expect(screen.getByLabelText(/what happened/i)).not.toBeRequired();
    expect(screen.getByText(/when did it start/i)).toBeInTheDocument();
    expect(screen.getByText(/age group/i)).toBeInTheDocument();

    expect(
      screen.queryByLabelText(/^(your name|patient name|phone|mobile)$/i),
    ).toBeNull();
    expect(screen.getByText(/gives no medical advice/i)).toBeInTheDocument();

    const callLink = screen.getByRole('link', {
      name: /call pvpi helpline 1800-180-3024/i,
    });
    expect(callLink).toHaveAttribute('href', 'tel:18001803024');
  });

  it('builds a readout note in English and Hindi from optional answers', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/report`]}>
        <Routes>
          <Route path="/b/:slug/report" element={<ReportPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/which medicine/i), {
      target: { value: 'Amoxicillin 500mg' },
    });
    fireEvent.change(screen.getByLabelText(/what happened/i), {
      target: { value: 'Mild skin rash' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Yesterday' }));
    fireEvent.click(screen.getByRole('button', { name: 'Adult (18–59)' }));

    const note = screen.getByTestId('adr-readout-note');
    expect(note).toHaveTextContent('Medicine: Amoxicillin 500mg.');
    expect(note).toHaveTextContent('What happened: Mild skin rash.');
    expect(note).toHaveTextContent('Started: Yesterday.');
    expect(note).toHaveTextContent('Age group: Adult (18–59).');

    fireEvent.click(screen.getByRole('button', { name: /hindi note/i }));
    expect(note).toHaveTextContent('दवा: Amoxicillin 500mg।');
    expect(note).toHaveTextContent('क्या हुआ: Mild skin rash।');
    expect(note).toHaveTextContent('कब शुरू हुआ: कल।');
    expect(note).toHaveTextContent('आयु वर्ग: वयस्क (18–59)।');
  });

  it('confirms nothing is sent, stored, or put in the URL', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const pushStateSpy = vi.spyOn(window.history, 'pushState');
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/report`]}>
        <Routes>
          <Route path="/b/:slug/report" element={<ReportPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/which medicine/i), {
      target: { value: 'Paracetamol 500mg' },
    });
    fireEvent.change(screen.getByLabelText(/what happened/i), {
      target: { value: 'Nausea' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    fireEvent.click(screen.getByRole('button', { name: 'Older adult (60+)' }));
    fireEvent.click(screen.getByRole('button', { name: /hindi note/i }));
    fireEvent.click(screen.getByRole('button', { name: /clear answers/i }));

    expect(setItemSpy).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
    expect(window.location.search).toBe('');
    expect(window.location.hash).toBe('');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
  });
});
