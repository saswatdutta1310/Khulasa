import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { loadOwnerEdits, OWNER_EDITS_STORAGE_KEY } from '@/hooks/useBranch';
import '@/i18n';
import { OwnerDataControls } from './OwnerDataControls';
import {
  buildPharmacyExportPayload,
  parseAndValidatePharmacyImport,
  serializePharmacyExport,
} from './ownerDataTransfer';

describe('ownerDataTransfer & OwnerDataControls', () => {
  const hospital = SAMPLE_BRANCHES[0];

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('serializes a valid pharmacy export payload and round-trips through import validation', () => {
    const json = serializePharmacyExport({
      ...hospital,
      name: 'Exported Hospital Pharmacy',
    });

    const result = parseAndValidatePharmacyImport(json, hospital.slug);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.slug).toBe(hospital.slug);
      expect(result.edits.name).toBe('Exported Hospital Pharmacy');
      expect(result.edits.stock).toHaveLength(hospital.stock.length);
    }
  });

  it('rejects malformed JSON and invalid export payloads', () => {
    const badJson = parseAndValidatePharmacyImport('{not json', hospital.slug);
    expect(badJson).toEqual({
      ok: false,
      errorKey: 'dataControls.invalidJson',
    });

    const wrongFormat = parseAndValidatePharmacyImport(
      JSON.stringify({ format: 'other', version: 1, data: { name: 'X' } }),
      hospital.slug,
    );
    expect(wrongFormat).toEqual({
      ok: false,
      errorKey: 'dataControls.invalidFormat',
    });

    const unknownBranch = parseAndValidatePharmacyImport(
      JSON.stringify({
        ...buildPharmacyExportPayload(hospital),
        slug: 'non-existent-pharmacy',
      }),
      hospital.slug,
    );
    expect(unknownBranch).toEqual({
      ok: false,
      errorKey: 'dataControls.unknownBranch',
    });
  });

  it('exports JSON when clicking Export JSON', () => {
    const createObjectURL = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:khulasa-export');
    const revokeObjectURL = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(<OwnerDataControls />);

    fireEvent.click(screen.getByRole('button', { name: /export json/i }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:khulasa-export');
    expect(screen.getByRole('status')).toHaveTextContent(/exported json data/i);
  });

  it('imports a valid JSON file into localStorage and notifies parent', async () => {
    const onDataChanged = vi.fn();
    render(<OwnerDataControls onDataChanged={onDataChanged} />);

    const payload = buildPharmacyExportPayload({
      ...hospital,
      name: 'Imported Pharmacy Name',
      phone: '0522-4005000',
    });
    const file = new File([JSON.stringify(payload)], 'pharmacy.json', {
      type: 'application/json',
    });

    const input = screen.getByLabelText(/import pharmacy json file/i);
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /imported saved data for imported pharmacy name/i,
      );
    });

    expect(onDataChanged).toHaveBeenCalledTimes(1);
    expect(loadOwnerEdits(hospital.slug)?.name).toBe('Imported Pharmacy Name');
    expect(window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY)).toContain(
      'Imported Pharmacy Name',
    );
  });

  it('shows an error alert when importing invalid JSON', async () => {
    render(<OwnerDataControls />);

    const badFile = new File(['{bad json'], 'bad.json', {
      type: 'application/json',
    });
    const input = screen.getByLabelText(/import pharmacy json file/i);
    fireEvent.change(input, { target: { files: [badFile] } });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/not valid json/i);
    });
  });

  it('requires confirmation before resetting to sample data', () => {
    window.localStorage.setItem(
      OWNER_EDITS_STORAGE_KEY,
      JSON.stringify({
        [hospital.slug]: { name: 'Edited Name' },
      }),
    );

    const onDataChanged = vi.fn();
    render(<OwnerDataControls onDataChanged={onDataChanged} />);

    fireEvent.click(
      screen.getByRole('button', { name: /reset to sample data/i }),
    );
    expect(
      screen.getByRole('heading', { name: /reset to sample data\?/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(loadOwnerEdits(hospital.slug)?.name).toBe('Edited Name');
    expect(onDataChanged).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole('button', { name: /reset to sample data/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /reset sample data/i }));

    expect(loadOwnerEdits(hospital.slug)).toBeNull();
    expect(window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY)).toBeNull();
    expect(onDataChanged).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent(
      /restored original sample data/i,
    );
  });
});
