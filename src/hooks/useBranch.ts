import { useEffect, useMemo, useState } from 'react';
import { getBranchBySlug, SAMPLE_BRANCHES } from '@/data/branches';
import type {
  Branch,
  GrievanceOfficer,
  LicenseRecord,
  MedicineStockItem,
  OpeningHours,
  PharmacistInfo,
  UpdateHistoryEntry,
} from '@/lib/types';

export const OWNER_EDITS_STORAGE_KEY = 'khulasa:owner-edits:v1';
const OWNER_EDITS_EVENT = 'khulasa:owner-edits-changed';
const ACTIVE_SAMPLE_EVENT = 'khulasa:active-sample-changed';

export const RETAIL_SAMPLE_SLUG = 'civil-lines-chemist';
export const HOSPITAL_SAMPLE_SLUG = 'gomti-hospital-pharmacy';

let activeSampleSlug = HOSPITAL_SAMPLE_SLUG;

export function getActiveSampleSlug(): string {
  return activeSampleSlug;
}

export function setActiveSampleSlug(slug: string): void {
  if (!slug || activeSampleSlug === slug) return;
  activeSampleSlug = slug;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ACTIVE_SAMPLE_EVENT));
  }
}

export interface BranchOwnerEdits {
  name?: string;
  nameHi?: string;
  district?: string;
  city?: string;
  address?: string;
  pincode?: string;
  phone?: string;
  ownerName?: string;
  gstin?: string;
  about?: string;
  aboutHi?: string;
  services?: string[];
  servicesHi?: string[];
  grievanceOfficer?: Partial<GrievanceOfficer>;
  hasPTR?: boolean;
  hasPTC?: boolean;
  lastUpdatedDaysAgo?: number;
  is24Hours?: boolean;
  hours?: OpeningHours[];
  licenses?: LicenseRecord[];
  pharmacist?: Partial<PharmacistInfo>;
  stock?: MedicineStockItem[];
  history?: UpdateHistoryEntry[];
}

type StoredEditsMap = Record<string, BranchOwnerEdits>;

function readAllEdits(): StoredEditsMap {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(OWNER_EDITS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as StoredEditsMap;
  } catch {
    return {};
  }
}

function writeAllEdits(map: StoredEditsMap): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(OWNER_EDITS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(OWNER_EDITS_STORAGE_KEY, JSON.stringify(map));
    }
    window.dispatchEvent(new Event(OWNER_EDITS_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors in demo mode
  }
}

export function loadOwnerEdits(slug: string): BranchOwnerEdits | null {
  if (!slug) return null;
  const all = readAllEdits();
  return all[slug] ?? null;
}

export function saveOwnerEdits(slug: string, edits: BranchOwnerEdits): void {
  if (!slug) return;
  const all = readAllEdits();
  all[slug] = edits;
  writeAllEdits(all);
}

export function resetOwnerEdits(slug?: string): void {
  if (!slug) {
    writeAllEdits({});
    return;
  }
  const all = readAllEdits();
  delete all[slug];
  writeAllEdits(all);
}

export function mergeBranchWithEdits(
  base: Branch,
  edits: BranchOwnerEdits | null,
): Branch {
  if (!edits) return base;

  return {
    ...base,
    ...edits,
    grievanceOfficer: edits.grievanceOfficer
      ? {
          name:
            edits.grievanceOfficer.name ?? base.grievanceOfficer?.name ?? '',
          designation:
            edits.grievanceOfficer.designation ??
            base.grievanceOfficer?.designation ??
            '',
          phone:
            edits.grievanceOfficer.phone ?? base.grievanceOfficer?.phone ?? '',
          email:
            edits.grievanceOfficer.email ?? base.grievanceOfficer?.email ?? '',
        }
      : base.grievanceOfficer,
    pharmacist: edits.pharmacist
      ? { ...base.pharmacist, ...edits.pharmacist }
      : base.pharmacist,
    hours: edits.hours ?? base.hours,
    licenses: edits.licenses ?? base.licenses,
    stock: edits.stock ?? base.stock,
    history: edits.history ?? base.history,
    services: edits.services ?? base.services,
    servicesHi: edits.servicesHi ?? base.servicesHi,
  };
}

function useEditsRevision(): number {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const bump = () => setRevision((prev) => prev + 1);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === OWNER_EDITS_STORAGE_KEY) {
        bump();
      }
    };
    window.addEventListener(OWNER_EDITS_EVENT, bump);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(OWNER_EDITS_EVENT, bump);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return revision;
}

export function useBranch(slug: string): Branch | undefined {
  const revision = useEditsRevision();

  return useMemo(() => {
    const base = getBranchBySlug(slug);
    if (!base) return undefined;
    const edits = loadOwnerEdits(slug);
    return mergeBranchWithEdits(base, edits);
    // revision triggers re-read when localStorage owner edits change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, revision]);
}

export function useBranches(): Branch[] {
  const revision = useEditsRevision();

  return useMemo(() => {
    return SAMPLE_BRANCHES.map((base) =>
      mergeBranchWithEdits(base, loadOwnerEdits(base.slug)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]);
}

export function useActiveBranch() {
  const [slug, setSlug] = useState<string>(() => activeSampleSlug);

  useEffect(() => {
    const sync = () => setSlug(activeSampleSlug);
    window.addEventListener(ACTIVE_SAMPLE_EVENT, sync);
    return () => window.removeEventListener(ACTIVE_SAMPLE_EVENT, sync);
  }, []);

  const branch = useBranch(slug) ?? SAMPLE_BRANCHES[0]!;
  const sampleType: 'retail' | 'hospital' =
    branch.type === 'retail' ? 'retail' : 'hospital';

  const setSampleType = (type: 'retail' | 'hospital') => {
    setActiveSampleSlug(
      type === 'retail' ? RETAIL_SAMPLE_SLUG : HOSPITAL_SAMPLE_SLUG,
    );
  };

  return {
    branch,
    sampleType,
    setSampleType,
    setActiveSlug: setActiveSampleSlug,
  };
}
