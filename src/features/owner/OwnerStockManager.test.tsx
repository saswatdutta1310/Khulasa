import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import PublicStockPage from '@/pages/public/StockPage';
import { OwnerStockManager } from './OwnerStockManager';

function renderManager() {
  return render(
    <MemoryRouter>
      <OwnerStockManager />
    </MemoryRouter>,
  );
}

describe('OwnerStockManager', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('lists stock items and filters by search query and category', () => {
    renderManager();

    expect(screen.getByText(/showing \d+ of \d+ items/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: 'medical_device' },
    });

    expect(
      screen.queryByRole('option', { name: 'Medicine' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/showing \d+ of \d+ items/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search stock/i), {
      target: { value: 'xyznonexistent' },
    });
    expect(
      screen.getByText(/no stock items match your search or filters/i),
    ).toBeInTheDocument();
  });

  it('updates availability inline and removes an item', () => {
    renderManager();

    const statusSelects = screen.getAllByLabelText(/availability /i);
    const firstSelect = statusSelects[0] as HTMLSelectElement;
    fireEvent.change(firstSelect, { target: { value: 'out_of_stock' } });
    expect(firstSelect).toHaveValue('out_of_stock');

    const removeButtons = screen.getAllByRole('button', { name: /remove /i });
    const initialCount = removeButtons.length;
    fireEvent.click(removeButtons[0]!);
    expect(screen.getAllByRole('button', { name: /remove /i })).toHaveLength(
      initialCount - 1,
    );
  });

  it('adds a nutraceutical item and blocks PTC above MRP', () => {
    renderManager();

    fireEvent.click(screen.getByRole('button', { name: /add item/i }));

    fireEvent.change(screen.getByLabelText(/brand name/i), {
      target: { value: 'SampleNutra D3' },
    });
    fireEvent.change(screen.getByLabelText(/generic name/i), {
      target: { value: 'Cholecalciferol' },
    });
    fireEvent.change(
      screen.getByLabelText(/^category/i, { selector: '#stock-item-category' }),
      {
        target: { value: 'nutraceutical' },
      },
    );
    fireEvent.change(screen.getByLabelText(/strength/i), {
      target: { value: '60000 IU' },
    });
    fireEvent.change(screen.getByLabelText(/dosage form/i), {
      target: { value: 'Capsule' },
    });
    fireEvent.change(screen.getByLabelText(/pack unit/i), {
      target: { value: 'strip of 4' },
    });
    fireEvent.change(screen.getByLabelText(/mrp \(inr\)/i), {
      target: { value: '120' },
    });
    fireEvent.change(screen.getByLabelText(/ptc \(inr\)/i), {
      target: { value: '150' },
    });

    fireEvent.click(screen.getByRole('button', { name: /apply item/i }));
    expect(screen.getByText(/ptc cannot exceed mrp/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/ptc \(inr\)/i), {
      target: { value: '110' },
    });
    fireEvent.click(screen.getByRole('button', { name: /apply item/i }));

    expect(screen.getByText('SampleNutra D3')).toBeInTheDocument();
  });

  it('edits an existing stock item', () => {
    renderManager();

    const editButtons = screen.getAllByRole('button', { name: /edit /i });
    fireEvent.click(editButtons[0]!);

    fireEvent.change(screen.getByLabelText(/brand name/i), {
      target: { value: 'EditedBrand 500' },
    });
    fireEvent.click(screen.getByRole('button', { name: /apply item/i }));

    expect(screen.getByText('EditedBrand 500')).toBeInTheDocument();
  });

  it('imports checked CSV items and blocks invalid CSV files', async () => {
    const { container } = renderManager();

    fireEvent.click(screen.getByRole('button', { name: /import csv/i }));

    const validCsv = [
      'Generic Name,Brand,Strength,Form,Schedule,Status,MRP,Unit',
      'Azithromycin,SampleZith 500,500 mg,Tablet,H,in_stock,95,strip of 5',
    ].join('\n');

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    fireEvent.change(fileInput, {
      target: {
        files: [new File([validCsv], 'checked.csv', { type: 'text/csv' })],
      },
    });

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /import 1 checked items/i }),
      ).toBeEnabled();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /import 1 checked items/i }),
    );
    expect(screen.getAllByText('SampleZith 500').length).toBeGreaterThanOrEqual(
      2,
    );
    expect(
      screen.getByText(/imported 1 new and 0 updated items/i),
    ).toBeInTheDocument();

    const invalidCsv = [
      'Generic Name,Brand,Strength,Form,Schedule,Status,MRP,Unit',
      'Azithromycin,BadPrice 500,500 mg,Tablet,H,in_stock,-5,strip of 5',
    ].join('\n');

    fireEvent.change(fileInput, {
      target: {
        files: [new File([invalidCsv], 'invalid.csv', { type: 'text/csv' })],
      },
    });

    await waitFor(() => {
      expect(
        screen.getByText(/fix 1 validation error\(s\) in the csv/i),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: /import 0 checked items/i }),
    ).toBeDisabled();
  });

  it('saves stock changes, stamps lastUpdatedDaysAgo, records history, and updates public pages', async () => {
    const { unmount } = renderManager();

    fireEvent.click(screen.getByRole('button', { name: /add item/i }));
    fireEvent.change(screen.getByLabelText(/brand name/i), {
      target: { value: 'AaaSavedDeviceMonitor' },
    });
    fireEvent.change(screen.getByLabelText(/generic name/i), {
      target: { value: 'Digital Thermometer' },
    });
    fireEvent.change(
      screen.getByLabelText(/^category/i, {
        selector: '#stock-item-category',
      }),
      {
        target: { value: 'medical_device' },
      },
    );
    fireEvent.change(screen.getByLabelText(/strength/i), {
      target: { value: '1 unit' },
    });
    fireEvent.change(screen.getByLabelText(/dosage form/i), {
      target: { value: 'Device' },
    });
    fireEvent.change(screen.getByLabelText(/pack unit/i), {
      target: { value: 'box of 1' },
    });
    fireEvent.change(screen.getByLabelText(/mrp \(inr\)/i), {
      target: { value: '250' },
    });
    fireEvent.click(screen.getByRole('button', { name: /apply item/i }));

    fireEvent.click(
      screen.getByRole('button', { name: /save stock changes/i }),
    );

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /last updated date and update history have been recorded/i,
      );
    });

    const stored = window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY);
    expect(stored).toBeTruthy();
    const edits = JSON.parse(stored as string)['gomti-hospital-pharmacy'];
    expect(edits.lastUpdatedDaysAgo).toBe(0);
    expect(edits.history[0].category).toBe('stock');
    expect(edits.history[0].summary).toContain('1 added');
    expect(
      edits.stock.some(
        (item: { brandName: string }) =>
          item.brandName === 'AaaSavedDeviceMonitor',
      ),
    ).toBe(true);

    unmount();

    render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy/stock']}>
        <Routes>
          <Route path="/b/:slug/stock" element={<PublicStockPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getAllByText('AaaSavedDeviceMonitor').length).toBeGreaterThan(
      0,
    );
  });
});
