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
});
