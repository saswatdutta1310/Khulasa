import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import '@/i18n';
import InspectionPage from '@/pages/owner/InspectionPage';
import { chainUpdateHistory } from './historyChain';
import { InspectionRecord } from './InspectionRecord';

describe('InspectionRecord', () => {
  const hospital = SAMPLE_BRANCHES[0];

  it('renders licences, pharmacist details, and states it is prepared by the pharmacy', () => {
    render(<InspectionRecord branch={hospital} />);

    expect(screen.getByText(hospital.name)).toBeInTheDocument();
    expect(
      screen.getByText(hospital.licenses[0].licenseNumber),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(hospital.pharmacist.name).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(hospital.pharmacist.registrationNumber),
    ).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(
      /prepared by the pharmacy/i,
    );
  });

  it('triggers window.print from the InspectionPage toolbar', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/inspection`]}>
        <Routes>
          <Route path="/b/:slug/inspection" element={<InspectionPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /print record/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });

  it('caps the update log to the last 12 updates', () => {
    const manyUpdates = Array.from({ length: 15 }, (_, idx) => ({
      id: `upd-${idx}`,
      branchSlug: hospital.slug,
      daysAgo: idx,
      summary: `Update entry #${idx + 1}`,
      summaryHi: `अपडेट #${idx + 1}`,
      updatedBy: hospital.pharmacist.name,
      itemsUpdated: 1,
      category: 'stock' as const,
    }));

    render(<InspectionRecord branch={{ ...hospital, history: manyUpdates }} />);

    expect(screen.getByText('Update entry #1')).toBeInTheDocument();
    expect(screen.getByText('Update entry #12')).toBeInTheDocument();
    expect(screen.queryByText('Update entry #13')).not.toBeInTheDocument();
  });

  it('lists open validation issues from src/lib and branch status', () => {
    const overdueBranch = SAMPLE_BRANCHES[2];
    const invalidStockBranch = {
      ...overdueBranch,
      stock: [
        ...overdueBranch.stock,
        {
          ...overdueBranch.stock[0],
          id: 'bad-row',
          mrpInr: 0,
        },
      ],
    };

    render(<InspectionRecord branch={invalidStockBranch} />);

    const issuesList = screen.getByTestId('inspection-open-issues');
    expect(issuesList).toHaveTextContent(/overdue/i);
    expect(issuesList).toHaveTextContent(/renewal pending/i);
    expect(issuesList).toHaveTextContent(/off duty/i);
    expect(issuesList).toHaveTextContent(
      /MRP \(INR\) must be a positive number/i,
    );
  });

  it('marks the record as A4 print root and excludes the toolbar', () => {
    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/inspection`]}>
        <Routes>
          <Route path="/b/:slug/inspection" element={<InspectionPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const record = screen.getByRole('article');
    expect(record).toHaveClass('inspection-print-root');
    const printBtn = screen.getByRole('button', { name: /print record/i });
    expect(printBtn.closest('.inspection-print-root')).toBeNull();
  });

  it('prints the same short history code as the updates chain with plain-language explanation', async () => {
    const expected = await chainUpdateHistory(hospital.history);

    render(<InspectionRecord branch={hospital} />);

    await waitFor(() => {
      expect(screen.getByTestId('inspection-history-code')).toHaveTextContent(
        expected.latestShortCode ?? '',
      );
    });
    expect(
      screen.getByText(
        /reveals changes only when compared with an earlier printed or saved code/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/tamper[- ]?proof|certified/i)).toBeNull();
  });

  it('renders saved owner details from localStorage on InspectionPage', () => {
    window.localStorage.setItem(
      OWNER_EDITS_STORAGE_KEY,
      JSON.stringify({
        [hospital.slug]: {
          name: 'Saved Inspection Pharmacy',
          phone: '0522-7776666',
          pharmacist: {
            name: 'Meera Saved Verma',
            registrationNumber: 'UPPC-SAVED-42',
          },
        },
      }),
    );

    render(
      <MemoryRouter initialEntries={[`/b/${hospital.slug}/inspection`]}>
        <Routes>
          <Route path="/b/:slug/inspection" element={<InspectionPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Saved Inspection Pharmacy')).toBeInTheDocument();
    expect(screen.getByText(/0522-7776666/)).toBeInTheDocument();
    expect(screen.getAllByText('Meera Saved Verma').length).toBeGreaterThan(0);
    expect(screen.getByText('UPPC-SAVED-42')).toBeInTheDocument();
  });

  afterEach(() => {
    window.localStorage.clear();
  });
});
