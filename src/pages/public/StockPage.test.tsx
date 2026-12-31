import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import StockPage from './StockPage';

describe('StockPage', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  function renderStockPage(slug: string) {
    render(
      <MemoryRouter initialEntries={[`/b/${slug}/stock`]}>
        <Routes>
          <Route path="/b/:slug/stock" element={<StockPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders prescription notice above search and disclosure table for a valid branch', () => {
    renderStockPage(hospitalBranch.slug);

    const notice = screen.getByText(
      /prescription & counter disclosure notice/i,
    );
    const searchInput = screen.getByLabelText(/search medicines/i);

    expect(
      screen.getByRole('heading', { name: /stock availability/i }),
    ).toBeInTheDocument();
    expect(notice).toBeInTheDocument();
    expect(searchInput).toBeInTheDocument();
    expect(
      notice.compareDocumentPosition(searchInput) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    for (const item of hospitalBranch.stock) {
      expect(screen.getAllByText(item.genericName).length).toBeGreaterThan(0);
      expect(screen.getAllByText(item.brandName).length).toBeGreaterThan(0);
    }
  }, 15_000);

  it('searches by generic or brand name', () => {
    renderStockPage(hospitalBranch.slug);
    const searchInput = screen.getByLabelText(/search medicines/i);

    fireEvent.change(searchInput, { target: { value: 'Paracetamol' } });
    expect(screen.getAllByText('Paracetamol').length).toBeGreaterThan(0);
    expect(screen.queryByText('Metformin')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'SampleClav' } });
    expect(screen.getAllByText('SampleClav 625').length).toBeGreaterThan(0);
    expect(screen.queryByText('Paracetamol')).not.toBeInTheDocument();
  });

  it('filters by category, schedule, and availability and allows clearing', () => {
    renderStockPage(retailBranch.slug);

    fireEvent.change(screen.getByRole('combobox', { name: /category/i }), {
      target: { value: 'Sachet' },
    });
    expect(screen.getAllByText('ORS Powder').length).toBeGreaterThan(0);
    expect(screen.queryByText('Azithromycin')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getAllByText('Azithromycin').length).toBeGreaterThan(0);

    fireEvent.change(screen.getByRole('combobox', { name: /schedule/i }), {
      target: { value: 'H1' },
    });
    expect(screen.getAllByText('Azithromycin').length).toBeGreaterThan(0);
    expect(screen.queryByText('ORS Powder')).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: /availability/i }), {
      target: { value: 'in_stock' },
    });
    expect(
      screen.getAllByText('Amoxicillin + Clavulanic Acid').length,
    ).toBeGreaterThan(0);

    fireEvent.change(screen.getByRole('combobox', { name: /category/i }), {
      target: { value: 'Sachet' },
    });
    fireEvent.change(screen.getByRole('combobox', { name: /availability/i }), {
      target: { value: 'out_of_stock' },
    });
    expect(
      screen.getAllByText(/no medicines match the current filters/i).length,
    ).toBeGreaterThan(0);
  });

  it('renders mobile card view synced with search and filters', () => {
    renderStockPage(hospitalBranch.slug);

    const mobileList = screen.getByTestId('stock-mobile-cards');
    expect(mobileList).toBeInTheDocument();
    expect(mobileList.querySelectorAll('li')).toHaveLength(
      hospitalBranch.stock.length,
    );

    fireEvent.change(screen.getByLabelText(/search medicines/i), {
      target: { value: 'Alprazolam' },
    });
    expect(mobileList.querySelectorAll('li')).toHaveLength(1);
    expect(mobileList).toHaveTextContent('Alprazolam');
    expect(mobileList).toHaveTextContent('SampleRest 0.25');
  });

  it('shows PTR, PTC, and MRP only for the hospital branch', () => {
    renderStockPage(hospitalBranch.slug);

    expect(
      screen.getByRole('columnheader', { name: /^PTR$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: /^PTC$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: /^MRP$/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('₹18.00').length).toBeGreaterThan(0);

    cleanup();
    renderStockPage(retailBranch.slug);
    expect(
      screen.queryByRole('columnheader', { name: /^PTR$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: /^PTC$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: /^MRP$/i }),
    ).not.toBeInTheDocument();
  });

  it('exports visible rows as CSV when clicking Download CSV', () => {
    const createObjectURL = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:mock-url');
    const revokeObjectURL = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    renderStockPage(hospitalBranch.slug);
    fireEvent.click(screen.getByRole('button', { name: /download csv/i }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
    clickSpy.mockRestore();
  });

  it('renders a not-found notice for an unknown branch slug', () => {
    renderStockPage('unknown-branch');

    expect(
      screen.getByRole('heading', { name: /branch register not found/i }),
    ).toBeInTheDocument();
  });
});
