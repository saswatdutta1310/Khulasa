import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import '@/i18n';
import ConsolePage from '@/pages/owner/ConsolePage';

describe('ConsolePage', () => {
  it('loads sample CSV with deliberate mistakes, drops private fields, and renders text-only cells', async () => {
    const { container } = render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/read only inside your browser/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /load sample csv \(with mistakes\)/i,
      }),
    );

    // Private fields flagged as dropped, and their values are not rendered
    expect(
      screen.getByText(
        /private fields detected and removed: Patient Name, Phone, Cost Price/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Sample Patient R. Kumar'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('9800000001')).not.toBeInTheDocument();

    // Row errors & warnings displayed
    expect(screen.getByText(/generic name is required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/mrp \(inr\) must be a positive number/i),
    ).toBeInTheDocument();

    // Script-like cell content is rendered strictly as text, never as a <script> tag
    expect(container.querySelectorAll('script')).toHaveLength(0);
    expect(
      screen.getByText('<script>alert(1)</script>Cetirizine'),
    ).toBeInTheDocument();

    // Copy public columns copies only public columns
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    fireEvent.click(
      screen.getByRole('button', { name: /copy public columns/i }),
    );

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const copiedCsv = writeText.mock.calls[0][0] as string;
    expect(copiedCsv).toContain('genericName,brandName,strength');
    expect(copiedCsv).not.toContain('Patient Name');
    expect(copiedCsv).not.toContain('Sample Patient R. Kumar');
  });

  it('handles dropped CSV files with malformed and private data', async () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    const csvContent = [
      'Generic,Brand,Strength,Form,Schedule,Status,Price,Pack,Aadhaar,Doctor',
      'Ibuprofen,SampleFen 400,400 mg,Tablet,OTC,in_stock,abc,strip of 10,1234-5678-9012,Dr. Secret',
    ].join('\n');

    const file = new File([csvContent], 'malformed.csv', { type: 'text/csv' });
    const dropZone = screen
      .getByText(/drag and drop a stock csv file here/i)
      .closest('div') as HTMLElement;

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(screen.getByText(/loaded: malformed\.csv/i)).toBeInTheDocument();
    });

    expect(
      screen.getByText(/private fields detected and removed: Aadhaar, Doctor/i),
    ).toBeInTheDocument();
    expect(screen.queryByText('1234-5678-9012')).not.toBeInTheDocument();
    expect(screen.queryByText('Dr. Secret')).not.toBeInTheDocument();
    expect(
      screen.getByText(/mrp \(inr\) must be a positive number/i),
    ).toBeInTheDocument();
  });

  it('shows added, removed, and changed items against the sample branch after a file passes', async () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    // Gomti Care Hospital Pharmacy (Sample) has:
    // Paracetamol (SampleDol 500, 500 mg, Tablet, strip of 15, MRP 18, in_stock)
    // Amoxicillin + Clavulanic Acid (SampleClav 625, 625 mg, Tablet, strip of 10, MRP 198, in_stock)
    // Metformin (SampleFormin 500, 500 mg, Tablet, strip of 20, MRP 42, low_stock)
    // Alprazolam (SampleRest 0.25, 0.25 mg, Tablet, strip of 10, MRP 36, in_stock)
    const validCsv = [
      'Generic Name,Brand,Strength,Form,Schedule,Status,MRP,Unit',
      'Paracetamol,SampleDol 500,500 mg,Tablet,OTC,in_stock,18,strip of 15',
      'Metformin,SampleFormin 500,500 mg,Tablet,H,in_stock,45,strip of 20',
      'Cetirizine,SampleCet 10,10 mg,Tablet,OTC,in_stock,20,strip of 10',
    ].join('\n');

    const file = new File([validCsv], 'valid-stock.csv', { type: 'text/csv' });
    const dropZone = screen
      .getByText(/drag and drop a stock csv file here/i)
      .closest('div') as HTMLElement;

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(
        screen.getByText(/changes against sample branch/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText('+1 added')).toBeInTheDocument();
    expect(screen.getByText('-2 removed')).toBeInTheDocument();
    expect(screen.getByText('~1 changed')).toBeInTheDocument();
    expect(screen.getByText(/1 unchanged/i)).toBeInTheDocument();
  });

  it('requires approving price changes one by one', async () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    const validCsv = [
      'Generic Name,Brand,Strength,Form,Schedule,Status,MRP,Unit',
      'Paracetamol,SampleDol 500,500 mg,Tablet,OTC,in_stock,22,strip of 15',
      'Metformin,SampleFormin 500,500 mg,Tablet,H,low_stock,48,strip of 20',
    ].join('\n');

    const file = new File([validCsv], 'price-changes.csv', {
      type: 'text/csv',
    });
    const dropZone = screen
      .getByText(/drag and drop a stock csv file here/i)
      .closest('div') as HTMLElement;

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(
        screen.getByText(/price changes approved: 0 of 2/i),
      ).toBeInTheDocument();
    });

    const paracetamolCheckbox = screen.getByRole('checkbox', {
      name: /approve price change for paracetamol/i,
    });
    const metforminCheckbox = screen.getByRole('checkbox', {
      name: /approve price change for metformin/i,
    });

    fireEvent.click(paracetamolCheckbox);
    expect(
      screen.getByText(/price changes approved: 1 of 2/i),
    ).toBeInTheDocument();

    fireEvent.click(metforminCheckbox);
    expect(
      screen.getByText(/price changes approved: 2 of 2/i),
    ).toBeInTheDocument();
  });

  it('blocks export while validation errors remain', () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: /load sample csv \(with mistakes\)/i,
      }),
    );

    expect(
      screen.getByText(/export blocked: resolve 2 row error\(s\) first/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /download public json/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: /publish to branch \(simulated\)/i }),
    ).toBeDisabled();
  });

  it('blocks export until every price change is approved, then downloads public JSON and allows simulated publish', async () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    const csvWithTwoPriceChanges = [
      'Generic Name,Brand,Strength,Form,Schedule,Status,MRP,Unit,Cost Price',
      'Paracetamol,SampleDol 500,500 mg,Tablet,OTC,in_stock,22,strip of 15,12',
      'Metformin,SampleFormin 500,500 mg,Tablet,H,low_stock,48,strip of 20,30',
    ].join('\n');

    const file = new File([csvWithTwoPriceChanges], 'valid-prices.csv', {
      type: 'text/csv',
    });
    const dropZone = screen
      .getByText(/drag and drop a stock csv file here/i)
      .closest('div') as HTMLElement;

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(
        screen.getByText(
          /export blocked: approve 2 remaining price change\(s\) first/i,
        ),
      ).toBeInTheDocument();
    });

    const downloadButton = screen.getByRole('button', {
      name: /download public json/i,
    });
    const publishButton = screen.getByRole('button', {
      name: /publish to branch \(simulated\)/i,
    });

    expect(downloadButton).toBeDisabled();
    expect(publishButton).toBeDisabled();

    // Approve first price change: still blocked
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /approve price change for paracetamol/i,
      }),
    );

    expect(
      screen.getByText(
        /export blocked: approve 1 remaining price change\(s\) first/i,
      ),
    ).toBeInTheDocument();
    expect(downloadButton).toBeDisabled();
    expect(publishButton).toBeDisabled();

    // Approve second price change: unblocked
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /approve price change for metformin/i,
      }),
    );

    expect(downloadButton).toBeEnabled();
    expect(publishButton).toBeEnabled();

    let downloadedBlob: Blob | null = null;
    const createObjectURL = vi.fn((blob: Blob) => {
      downloadedBlob = blob;
      return 'blob:mock-url';
    });
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    fireEvent.click(downloadButton);

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    expect(downloadedBlob).not.toBeNull();

    const jsonText = await downloadedBlob!.text();
    const parsed = JSON.parse(jsonText) as {
      branchSlug: string;
      sampleDataNotice: string;
      stock: Array<Record<string, unknown>>;
    };
    expect(parsed.branchSlug).toBe('gomti-hospital-pharmacy');
    expect(parsed.sampleDataNotice).toMatch(/sample data/i);
    expect(parsed.stock).toHaveLength(2);
    expect(parsed.stock[0]).not.toHaveProperty('Cost Price');

    anchorClickSpy.mockRestore();

    // Simulated publish button
    fireEvent.click(publishButton);
    expect(
      screen.getByText(/simulated publish complete for gomti care hospital/i),
    ).toBeInTheDocument();
  });

  it('shows days since update and renewal reminders for the selected sample branch', () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/days since update/i)).toBeInTheDocument();
    expect(screen.getByText(/2 day\(s\)/i)).toBeInTheDocument();
    expect(screen.getByText(/renewal reminders/i)).toBeInTheDocument();
    expect(
      screen.getByText(/uppc pharmacist registration renewal window/i),
    ).toBeInTheDocument();

    // Switching to overdue branch updates days since update and shows pending licence renewal
    fireEvent.change(screen.getByLabelText(/compare against sample branch/i), {
      target: { value: 'kashi-medical-store' },
    });

    expect(screen.getByText(/14 day\(s\)/i)).toBeInTheDocument();
    expect(screen.getByText(/overdue/i)).toBeInTheDocument();
    expect(screen.getByText(/form 20 renewal pending/i)).toBeInTheDocument();
  });

  it('renders Schedule H1 register preview with hidden PII and interactive Schedule X checklist', () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/schedule h1 register preview/i),
    ).toBeInTheDocument();
    const hiddenCells = screen.getAllByText('Hidden in demo');
    expect(hiddenCells.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByText(/schedule x checklist/i)).toBeInTheDocument();
    expect(screen.getByText('0 / 4 checked')).toBeInTheDocument();

    const lockCheckbox = screen.getByRole('checkbox', {
      name: /schedule x stock stored in separate locked cabinet/i,
    });
    fireEvent.click(lockCheckbox);
    expect(screen.getByText('1 / 4 checked')).toBeInTheDocument();
  });

  it('shows near-expiry alerts for the selected sample branch', () => {
    render(
      <MemoryRouter>
        <ConsolePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/near-expiry alerts/i)).toBeInTheDocument();
    expect(screen.getByText('2 alert(s)')).toBeInTheDocument();
    expect(screen.getByText(/22d left/i)).toBeInTheDocument();
    expect(screen.getByText(/59d left/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/compare against sample branch/i), {
      target: { value: 'kashi-medical-store' },
    });

    expect(screen.getByText('1 alert(s)')).toBeInTheDocument();
    expect(screen.getByText(/15d left/i)).toBeInTheDocument();
  });
});
