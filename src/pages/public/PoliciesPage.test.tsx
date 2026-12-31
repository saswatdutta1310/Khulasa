import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import PoliciesPage from './PoliciesPage';

describe('PoliciesPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderPoliciesPage() {
    render(
      <MemoryRouter initialEntries={['/policies']}>
        <Routes>
          <Route path="/policies" element={<PoliciesPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders exact English legal, price, schedule, and privacy notices', () => {
    renderPoliciesPage();

    expect(
      screen.getByText(/It is not a government website\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/PTR is the rate at which this pharmacy bought/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Prescription medicine \(Schedule H\)\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Schedule H1 medicine\. Supplied only against/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/prescription in duplicate\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We do not use tracking cookies/i),
    ).toBeInTheDocument();
  });

  it('renders exact Hindi legal, price, schedule, and privacy notices', async () => {
    await i18n.changeLanguage('hi');
    renderPoliciesPage();

    expect(screen.getByText(/यह सरकारी वेबसाइट नहीं है।/)).toBeInTheDocument();
    expect(
      screen.getByText(/PTR वह दर है जिस पर इस फ़ार्मेसी ने वस्तु ख़रीदी है।/),
    ).toBeInTheDocument();
    expect(screen.getByText(/पर्चे वाली दवा \(शेड्यूल H\)।/)).toBeInTheDocument();
    expect(
      screen.getByText(/डॉक्टर की सलाह के बिना यह दवा न लें और न बंद करें।/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/दो प्रतियों वाले पर्चे पर दी जाती है।/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/हम ट्रैकिंग कुकीज़ का उपयोग नहीं करते/),
    ).toBeInTheDocument();
  });
});
