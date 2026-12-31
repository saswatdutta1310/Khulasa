import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import NotFoundPage from './NotFoundPage';

function renderNotFoundPage(initialEntry = '/unknown-route') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NotFoundPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders helpful navigation links and sample branch registers in English', () => {
    renderNotFoundPage();

    expect(
      screen.getByRole('heading', { name: 'Page Not Found' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Back to directory/i }),
    ).toHaveAttribute('href', '/');
    expect(
      screen.getByRole('link', { name: /View disclosure policies/i }),
    ).toHaveAttribute('href', '/policies');
    expect(
      screen.getByRole('link', { name: /Gomti Care Hospital Pharmacy/i }),
    ).toHaveAttribute('href', '/b/gomti-hospital-pharmacy');
  });

  it('renders Hindi copy when language is switched to Hindi', async () => {
    await i18n.changeLanguage('hi');
    cleanup();
    renderNotFoundPage();

    expect(
      screen.getByRole('heading', { name: 'पृष्ठ नहीं मिला' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /निर्देशिका पर लौटें/ }),
    ).toHaveAttribute('href', '/');
    expect(
      screen.getByRole('link', { name: /प्रकटीकरण नीतियाँ देखें/ }),
    ).toHaveAttribute('href', '/policies');
  });
});
