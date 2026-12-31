import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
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
});
