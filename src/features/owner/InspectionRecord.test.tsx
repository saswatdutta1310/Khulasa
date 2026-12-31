import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import '@/i18n';
import InspectionPage from '@/pages/owner/InspectionPage';
import { InspectionRecord } from './InspectionRecord';

describe('InspectionRecord', () => {
  const hospital = SAMPLE_BRANCHES[0];

  it('renders licences, pharmacist details, and states it is prepared by the pharmacy', () => {
    render(<InspectionRecord branch={hospital} />);

    expect(screen.getByText(hospital.name)).toBeInTheDocument();
    expect(
      screen.getByText(hospital.licenses[0].licenseNumber),
    ).toBeInTheDocument();
    expect(screen.getByText(hospital.pharmacist.name)).toBeInTheDocument();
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
});
