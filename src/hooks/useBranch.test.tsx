import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  OWNER_EDITS_STORAGE_KEY,
  resetOwnerEdits,
  saveOwnerEdits,
  useBranch,
  useBranches,
} from './useBranch';

describe('useBranch', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns the sample branch when no owner edits are saved', () => {
    const { result } = renderHook(() => useBranch('gomti-hospital-pharmacy'));

    expect(result.current).toBeDefined();
    expect(result.current?.slug).toBe('gomti-hospital-pharmacy');
    expect(result.current?.pharmacist.name).toBe('Sample Pharmacist A. Verma');
  });

  it('returns undefined for an unknown slug', () => {
    const { result } = renderHook(() => useBranch('does-not-exist'));
    expect(result.current).toBeUndefined();
  });

  it('merges saved owner edits and updates reactively on save and reset', () => {
    const { result } = renderHook(() => useBranch('civil-lines-chemist'));

    act(() => {
      saveOwnerEdits('civil-lines-chemist', {
        ownerName: 'Updated Sample Owner',
        pharmacist: { name: 'Updated Sample Pharmacist', onDuty: false },
        lastUpdatedDaysAgo: 0,
      });
    });

    expect(result.current?.ownerName).toBe('Updated Sample Owner');
    expect(result.current?.pharmacist.name).toBe('Updated Sample Pharmacist');
    expect(result.current?.pharmacist.onDuty).toBe(false);
    expect(result.current?.pharmacist.registrationNumber).toBe(
      'UPPC-SAMPLE-00875',
    );
    expect(result.current?.lastUpdatedDaysAgo).toBe(0);

    act(() => {
      resetOwnerEdits('civil-lines-chemist');
    });

    expect(result.current?.pharmacist.name).toBe('Sample Pharmacist R. Tiwari');
    expect(window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY)).toBeNull();
  });

  it('falls back to sample data when localStorage contains malformed JSON', () => {
    window.localStorage.setItem(OWNER_EDITS_STORAGE_KEY, '{not-valid-json');
    const { result } = renderHook(() => useBranches());

    expect(result.current.length).toBeGreaterThanOrEqual(2);
    expect(result.current[0]?.slug).toBe('gomti-hospital-pharmacy');
  });
});
