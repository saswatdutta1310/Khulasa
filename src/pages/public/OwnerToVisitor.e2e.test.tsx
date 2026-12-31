import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/App';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import i18n from '@/i18n';

const PROHIBITED_TEXT =
  /add to cart|buy now|order now|whatsapp order|discount|coupon/i;

function assertNoCommerceControls(container: HTMLElement) {
  expect(
    screen.queryByRole('button', { name: PROHIBITED_TEXT }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('link', { name: PROHIBITED_TEXT }),
  ).not.toBeInTheDocument();
  expect(container.querySelector('a[href*="wa.me"]')).toBeNull();
}

describe('Owner to visitor end-to-end journey', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('sets up a pharmacy, adds a medicine, finds it on the public site, and prints the poster without commerce controls', async () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    const firstRender = render(
      <MemoryRouter initialEntries={['/owner']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const pharmacyInput = await screen.findByLabelText(
      /pharmacy name \(english\)/i,
      {},
      { timeout: 5000 },
    );
    fireEvent.change(pharmacyInput, {
      target: { value: 'Awadh Care Pharmacy (Demo)' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(
        screen.getAllByText(/saved on this device/i).length,
      ).toBeGreaterThan(0),
    );

    const stockTab = screen.getByRole('tab', { name: /stock/i });
    fireEvent.mouseDown(stockTab);
    fireEvent.click(stockTab);

    fireEvent.click(await screen.findByRole('button', { name: /add item/i }));
    fireEvent.change(screen.getByLabelText(/brand name/i), {
      target: { value: 'AaaJourneyMed 500' },
    });
    fireEvent.change(screen.getByLabelText(/generic name/i), {
      target: { value: 'Paracetamol' },
    });
    fireEvent.change(screen.getByLabelText(/strength/i), {
      target: { value: '500 mg' },
    });
    fireEvent.change(screen.getByLabelText(/dosage form/i), {
      target: { value: 'Tablet' },
    });
    fireEvent.change(screen.getByLabelText(/pack unit/i), {
      target: { value: 'strip of 10' },
    });
    fireEvent.change(screen.getByLabelText(/mrp \(inr\)/i), {
      target: { value: '35' },
    });
    fireEvent.click(screen.getByRole('button', { name: /apply item/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /save stock changes/i }),
    );

    await waitFor(() =>
      expect(
        screen.getByText(
          /last updated date and update history have been recorded/i,
        ),
      ).toBeInTheDocument(),
    );
    firstRender.unmount();

    const branchRender = render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findAllByText(
        'Awadh Care Pharmacy (Demo)',
        {},
        { timeout: 5000 },
      ),
    ).not.toHaveLength(0);
    assertNoCommerceControls(branchRender.container);
    branchRender.unmount();

    const stockRender = render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy/stock']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const searchInput = await screen.findByLabelText(
      /search/i,
      {},
      { timeout: 5000 },
    );
    fireEvent.change(searchInput, { target: { value: 'AaaJourneyMed 500' } });
    expect(await screen.findAllByText('AaaJourneyMed 500')).not.toHaveLength(0);
    assertNoCommerceControls(stockRender.container);
    stockRender.unmount();

    const posterRender = render(
      <MemoryRouter initialEntries={['/b/gomti-hospital-pharmacy/poster']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const printBtn = await screen.findByRole(
      'button',
      { name: /print/i },
      { timeout: 5000 },
    );
    expect(
      screen.getByText(/Awadh Care Pharmacy \(Demo\)/i),
    ).toBeInTheDocument();
    fireEvent.click(printBtn);
    expect(printSpy).toHaveBeenCalledTimes(1);
    assertNoCommerceControls(posterRender.container);
    posterRender.unmount();

    expect(window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY)).toBeTruthy();
  });
});
