import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import CheckPage from './CheckPage';

function renderCheckPage(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/b/${slug}/check`]}>
      <Routes>
        <Route path="/b/:slug/check" element={<CheckPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CheckPage', () => {
  const branch = SAMPLE_BRANCHES[0]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders all three counter check steps and shows a plain summary when all match', () => {
    renderCheckPage(branch.slug);

    expect(
      screen.getByRole('heading', { name: /Counter check/i }),
    ).toBeInTheDocument();
    // Licence number appears in both the licence card and footer; check the first occurrence
    expect(
      screen.getAllByText(branch.licenses[0]!.licenseNumber)[0],
    ).toBeInTheDocument();
    expect(screen.getByText(branch.pharmacist.name)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, matches/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, present/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, recent/i }));

    expect(
      screen.getByText(/All three items matched what you saw at the counter/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: /Grievance contact for a mismatch/i,
      }),
    ).not.toBeInTheDocument();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it('shows grievance contact and editable prefilled message on mismatch', () => {
    renderCheckPage(branch.slug);

    fireEvent.click(screen.getByRole('button', { name: /No, mismatch/i }));
    fireEvent.click(screen.getByRole('button', { name: /No, not present/i }));
    fireEvent.click(screen.getByRole('button', { name: /No, outdated/i }));

    expect(
      screen.getByRole('heading', {
        name: /Grievance contact for a mismatch/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/grievance@sample\.khulasa\.invalid/),
    ).toBeInTheDocument();

    const textarea = screen.getByLabelText(
      /Prefilled message \(editable\)/i,
    ) as HTMLTextAreaElement;
    expect(textarea.value).toContain(branch.name);
    expect(textarea.value).toContain(
      'licence number on the wall did not match',
    );
    expect(textarea.value).toContain(
      'named pharmacist was not present or on duty',
    );
    expect(textarea.value).toContain(
      'date stamp on the disclosure appeared outdated',
    );

    fireEvent.change(textarea, {
      target: { value: 'Custom counter note for the branch.' },
    });
    expect(textarea.value).toBe('Custom counter note for the branch.');

    fireEvent.click(screen.getByRole('button', { name: /Reset message/i }));
    expect(textarea.value).toContain(branch.name);
  });

  it('renders Hindi check steps and mismatch grievance box when language is Hindi', async () => {
    await i18n.changeLanguage('hi');
    cleanup();
    renderCheckPage(branch.slug);

    expect(
      screen.getByRole('heading', { name: 'काउंटर जाँच' }),
    ).toBeInTheDocument();

    const unsureButtons = screen.getAllByRole('button', {
      name: /दिखाई नहीं दे रहा \/ अनिश्चित/,
    });
    fireEvent.click(unsureButtons[0]!);

    expect(
      screen.getByRole('heading', { name: /अंतर होने पर शिकायत संपर्क/ }),
    ).toBeInTheDocument();
    const textarea = screen.getByLabelText(
      /पहले से भरा संदेश/,
    ) as HTMLTextAreaElement;
    expect(textarea.value).toContain(branch.nameHi);
  });

  it('renders not-found notice for an unknown branch slug', () => {
    renderCheckPage('unknown-branch');

    expect(
      screen.getByRole('heading', { name: /Branch register not found/i }),
    ).toBeInTheDocument();
  });
});
