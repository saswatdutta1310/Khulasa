import { getBranchBySlug } from '@/data/branches';
import type { BranchOwnerEdits } from '@/hooks/useBranch';
import type {
  Branch,
  DrugSchedule,
  ItemCategory,
  LicenseRecord,
  MedicineStockItem,
  OpeningHours,
  StockStatus,
  UpdateHistoryEntry,
} from '@/lib/types';

export const PHARMACY_EXPORT_FORMAT = 'khulasa-pharmacy-data';

export interface PharmacyExportPayload {
  format: typeof PHARMACY_EXPORT_FORMAT;
  version: 1;
  exportedAt: string;
  slug: string;
  data: BranchOwnerEdits;
}

export type PharmacyImportResult =
  | { ok: true; slug: string; edits: BranchOwnerEdits }
  | { ok: false; errorKey: string };

const LICENSE_FORMS = new Set<LicenseRecord['formType']>([
  'Form 20',
  'Form 21',
  'Form 20F',
  'Form 20B',
  'Form 21B',
  'Form 20C',
]);

const DRUG_SCHEDULES = new Set<DrugSchedule>(['OTC', 'H', 'H1', 'X']);
const STOCK_STATUSES = new Set<StockStatus>([
  'in_stock',
  'low_stock',
  'out_of_stock',
]);
const ITEM_CATEGORIES = new Set<ItemCategory>([
  'medicine',
  'medical_device',
  'nutraceutical',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === 'string')
  );
}

function isValidHours(value: unknown): value is OpeningHours[] {
  if (!Array.isArray(value)) return false;
  return value.every((entry) => {
    if (!isPlainObject(entry)) return false;
    const day = entry.dayOfWeek;
    return (
      typeof day === 'number' &&
      Number.isInteger(day) &&
      day >= 0 &&
      day <= 6 &&
      typeof entry.open === 'string' &&
      typeof entry.close === 'string' &&
      (entry.closed === undefined || typeof entry.closed === 'boolean')
    );
  });
}

function isValidLicenses(value: unknown): value is LicenseRecord[] {
  if (!Array.isArray(value)) return false;
  return value.every((entry) => {
    if (!isPlainObject(entry)) return false;
    return (
      typeof entry.formType === 'string' &&
      LICENSE_FORMS.has(entry.formType as LicenseRecord['formType']) &&
      typeof entry.licenseNumber === 'string' &&
      (entry.holderName === undefined ||
        typeof entry.holderName === 'string') &&
      (entry.premisesAddress === undefined ||
        typeof entry.premisesAddress === 'string') &&
      (entry.issueDate === undefined || typeof entry.issueDate === 'string') &&
      typeof entry.validUntil === 'string' &&
      (entry.status === 'active' || entry.status === 'renewal_pending')
    );
  });
}

function isValidStock(value: unknown): value is MedicineStockItem[] {
  if (!Array.isArray(value)) return false;
  return value.every((entry) => {
    if (!isPlainObject(entry)) return false;
    if (
      typeof entry.id !== 'string' ||
      typeof entry.genericName !== 'string' ||
      typeof entry.brandName !== 'string' ||
      typeof entry.strength !== 'string' ||
      typeof entry.form !== 'string' ||
      typeof entry.unit !== 'string' ||
      typeof entry.mrpInr !== 'number' ||
      !Number.isFinite(entry.mrpInr) ||
      typeof entry.updatedDaysAgo !== 'number' ||
      !Number.isFinite(entry.updatedDaysAgo) ||
      typeof entry.schedule !== 'string' ||
      !DRUG_SCHEDULES.has(entry.schedule as DrugSchedule) ||
      typeof entry.status !== 'string' ||
      !STOCK_STATUSES.has(entry.status as StockStatus)
    ) {
      return false;
    }
    if (
      entry.category !== undefined &&
      (typeof entry.category !== 'string' ||
        !ITEM_CATEGORIES.has(entry.category as ItemCategory))
    ) {
      return false;
    }
    return true;
  });
}

function isValidHistory(value: unknown): value is UpdateHistoryEntry[] {
  if (!Array.isArray(value)) return false;
  return value.every((entry) => {
    if (!isPlainObject(entry)) return false;
    return (
      typeof entry.id === 'string' &&
      typeof entry.branchSlug === 'string' &&
      typeof entry.daysAgo === 'number' &&
      Number.isFinite(entry.daysAgo) &&
      typeof entry.summary === 'string' &&
      typeof entry.summaryHi === 'string' &&
      typeof entry.updatedBy === 'string' &&
      typeof entry.itemsUpdated === 'number' &&
      Number.isFinite(entry.itemsUpdated) &&
      (entry.category === 'stock' ||
        entry.category === 'hours' ||
        entry.category === 'license' ||
        entry.category === 'inspection')
    );
  });
}

export function buildPharmacyExportPayload(
  branch: Branch,
): PharmacyExportPayload {
  const data: BranchOwnerEdits = {
    name: branch.name,
    nameHi: branch.nameHi,
    district: branch.district,
    city: branch.city,
    address: branch.address,
    pincode: branch.pincode,
    phone: branch.phone,
    ownerName: branch.ownerName,
    gstin: branch.gstin,
    about: branch.about,
    aboutHi: branch.aboutHi,
    services: branch.services ? [...branch.services] : undefined,
    servicesHi: branch.servicesHi ? [...branch.servicesHi] : undefined,
    grievanceOfficer: branch.grievanceOfficer
      ? { ...branch.grievanceOfficer }
      : undefined,
    hasPTR: branch.hasPTR,
    hasPTC: branch.hasPTC,
    lastUpdatedDaysAgo: branch.lastUpdatedDaysAgo,
    is24Hours: branch.is24Hours,
    hours: branch.hours.map((h) => ({ ...h })),
    licenses: branch.licenses.map((l) => ({ ...l })),
    pharmacist: { ...branch.pharmacist },
    stock: branch.stock.map((s) => ({ ...s })),
    history: branch.history.map((h) => ({ ...h })),
  };

  return {
    format: PHARMACY_EXPORT_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    slug: branch.slug,
    data,
  };
}

export function serializePharmacyExport(branch: Branch): string {
  return JSON.stringify(buildPharmacyExportPayload(branch), null, 2);
}

const STRING_KEYS = [
  'name',
  'nameHi',
  'district',
  'city',
  'address',
  'pincode',
  'phone',
  'ownerName',
  'gstin',
  'about',
  'aboutHi',
] as const;

const BOOLEAN_KEYS = ['hasPTR', 'hasPTC', 'is24Hours'] as const;

export function parseAndValidatePharmacyImport(
  rawJson: string,
  fallbackSlug: string,
): PharmacyImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errorKey: 'dataControls.invalidJson' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, errorKey: 'dataControls.invalidFormat' };
  }

  if (
    parsed.format !== PHARMACY_EXPORT_FORMAT ||
    parsed.version !== 1 ||
    !isPlainObject(parsed.data)
  ) {
    return { ok: false, errorKey: 'dataControls.invalidFormat' };
  }

  const targetSlug =
    typeof parsed.slug === 'string' && parsed.slug.trim()
      ? parsed.slug.trim()
      : fallbackSlug;

  if (!getBranchBySlug(targetSlug)) {
    return { ok: false, errorKey: 'dataControls.unknownBranch' };
  }

  const rawData = parsed.data;
  const edits: BranchOwnerEdits = {};
  let fieldCount = 0;

  for (const key of STRING_KEYS) {
    const val = rawData[key];
    if (val !== undefined) {
      if (typeof val !== 'string') {
        return { ok: false, errorKey: 'dataControls.invalidFormat' };
      }
      edits[key] = val;
      fieldCount += 1;
    }
  }

  for (const key of BOOLEAN_KEYS) {
    const val = rawData[key];
    if (val !== undefined) {
      if (typeof val !== 'boolean') {
        return { ok: false, errorKey: 'dataControls.invalidFormat' };
      }
      edits[key] = val;
      fieldCount += 1;
    }
  }

  if (rawData.lastUpdatedDaysAgo !== undefined) {
    if (
      typeof rawData.lastUpdatedDaysAgo !== 'number' ||
      !Number.isFinite(rawData.lastUpdatedDaysAgo) ||
      rawData.lastUpdatedDaysAgo < 0
    ) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.lastUpdatedDaysAgo = rawData.lastUpdatedDaysAgo;
    fieldCount += 1;
  }

  if (rawData.services !== undefined) {
    if (!isStringArray(rawData.services)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.services = rawData.services;
    fieldCount += 1;
  }

  if (rawData.servicesHi !== undefined) {
    if (!isStringArray(rawData.servicesHi)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.servicesHi = rawData.servicesHi;
    fieldCount += 1;
  }

  if (rawData.grievanceOfficer !== undefined) {
    if (!isPlainObject(rawData.grievanceOfficer)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    const g = rawData.grievanceOfficer;
    if (
      (g.name !== undefined && typeof g.name !== 'string') ||
      (g.designation !== undefined && typeof g.designation !== 'string') ||
      (g.phone !== undefined && typeof g.phone !== 'string') ||
      (g.email !== undefined && typeof g.email !== 'string')
    ) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.grievanceOfficer = {
      name: g.name,
      designation: g.designation,
      phone: g.phone,
      email: g.email,
    };
    fieldCount += 1;
  }

  if (rawData.pharmacist !== undefined) {
    if (!isPlainObject(rawData.pharmacist)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    const p = rawData.pharmacist;
    if (
      (p.name !== undefined && typeof p.name !== 'string') ||
      (p.registrationNumber !== undefined &&
        typeof p.registrationNumber !== 'string') ||
      (p.qualification !== undefined && typeof p.qualification !== 'string') ||
      (p.dutyHours !== undefined && typeof p.dutyHours !== 'string') ||
      (p.onDuty !== undefined && typeof p.onDuty !== 'boolean') ||
      (p.photoUrl !== undefined && typeof p.photoUrl !== 'string')
    ) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.pharmacist = {
      name: p.name,
      registrationNumber: p.registrationNumber,
      qualification: p.qualification,
      dutyHours: p.dutyHours,
      onDuty: p.onDuty,
      photoUrl: p.photoUrl,
    };
    fieldCount += 1;
  }

  if (rawData.hours !== undefined) {
    if (!isValidHours(rawData.hours)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.hours = rawData.hours;
    fieldCount += 1;
  }

  if (rawData.licenses !== undefined) {
    if (!isValidLicenses(rawData.licenses)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.licenses = rawData.licenses;
    fieldCount += 1;
  }

  if (rawData.stock !== undefined) {
    if (!isValidStock(rawData.stock)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.stock = rawData.stock;
    fieldCount += 1;
  }

  if (rawData.history !== undefined) {
    if (!isValidHistory(rawData.history)) {
      return { ok: false, errorKey: 'dataControls.invalidFormat' };
    }
    edits.history = rawData.history;
    fieldCount += 1;
  }

  if (fieldCount === 0) {
    return { ok: false, errorKey: 'dataControls.emptyData' };
  }

  return { ok: true, slug: targetSlug, edits };
}
