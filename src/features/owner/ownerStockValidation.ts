import type { TFunction } from 'i18next';
import type {
  BranchType,
  DrugSchedule,
  ItemCategory,
  MedicineStockItem,
  StockStatus,
} from '@/lib/types';

export interface StockItemDraft {
  id?: string;
  genericName: string;
  brandName: string;
  category: ItemCategory;
  strength: string;
  form: string;
  pack: string;
  unit: string;
  manufacturer: string;
  composition: string;
  schedule: DrugSchedule;
  status: StockStatus;
  mrpInr: string;
  ptrInr: string;
  ptcInr: string;
  priceUnit: string;
}

export type StockItemErrors = Partial<Record<keyof StockItemDraft, string>>;

export function createEmptyStockDraft(): StockItemDraft {
  return {
    genericName: '',
    brandName: '',
    category: 'medicine',
    strength: '',
    form: '',
    pack: '',
    unit: '',
    manufacturer: '',
    composition: '',
    schedule: 'OTC',
    status: 'in_stock',
    mrpInr: '',
    ptrInr: '',
    ptcInr: '',
    priceUnit: '',
  };
}

export function itemToStockDraft(item: MedicineStockItem): StockItemDraft {
  return {
    id: item.id,
    genericName: item.genericName,
    brandName: item.brandName,
    category: item.category ?? 'medicine',
    strength: item.strength,
    form: item.form,
    pack: item.pack ?? '',
    unit: item.unit,
    manufacturer: item.manufacturer ?? '',
    composition: item.composition ?? '',
    schedule: item.schedule,
    status: item.status,
    mrpInr: String(item.mrpInr),
    ptrInr: item.ptrInr !== undefined ? String(item.ptrInr) : '',
    ptcInr: item.ptcInr !== undefined ? String(item.ptcInr) : '',
    priceUnit: item.priceUnit ?? '',
  };
}

export function validateStockItemDraft(
  draft: StockItemDraft,
  branchType: BranchType,
  t: TFunction,
): StockItemErrors {
  const errors: StockItemErrors = {};

  if (!draft.genericName.trim()) {
    errors.genericName = t('stockManager.errors.genericName');
  }
  if (!draft.brandName.trim()) {
    errors.brandName = t('stockManager.errors.brandName');
  }
  if (!draft.strength.trim()) {
    errors.strength = t('stockManager.errors.strength');
  }
  if (!draft.form.trim()) {
    errors.form = t('stockManager.errors.form');
  }
  if (!draft.unit.trim()) {
    errors.unit = t('stockManager.errors.unit');
  }

  const mrp = Number(draft.mrpInr.trim());
  if (!draft.mrpInr.trim() || !Number.isFinite(mrp) || mrp <= 0) {
    errors.mrpInr = t('stockManager.errors.mrpInr');
  }

  if (branchType === 'hospital' || draft.ptrInr.trim() !== '') {
    if (draft.ptrInr.trim() !== '') {
      const ptr = Number(draft.ptrInr.trim());
      if (
        !Number.isFinite(ptr) ||
        ptr <= 0 ||
        (Number.isFinite(mrp) && mrp > 0 && ptr > mrp)
      ) {
        errors.ptrInr = t('stockManager.errors.ptrInr');
      }
    }
  }

  if (draft.ptcInr.trim() !== '') {
    const ptc = Number(draft.ptcInr.trim());
    if (!Number.isFinite(ptc) || ptc <= 0) {
      errors.ptcInr = t('stockManager.errors.ptcPositive');
    } else if (Number.isFinite(mrp) && mrp > 0 && ptc > mrp) {
      errors.ptcInr = t('stockManager.errors.ptcAboveMrp');
    }
  }

  return errors;
}

export function stockDraftToItem(
  draft: StockItemDraft,
  branchType: BranchType,
): MedicineStockItem {
  const item: MedicineStockItem = {
    id:
      draft.id ??
      `stock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    genericName: draft.genericName.trim(),
    brandName: draft.brandName.trim(),
    category: draft.category,
    strength: draft.strength.trim(),
    form: draft.form.trim(),
    schedule: draft.schedule,
    status: draft.status,
    mrpInr: Number(draft.mrpInr.trim()),
    unit: draft.unit.trim(),
    updatedDaysAgo: 0,
  };

  if (draft.pack.trim()) item.pack = draft.pack.trim();
  if (draft.manufacturer.trim()) item.manufacturer = draft.manufacturer.trim();
  if (draft.composition.trim()) item.composition = draft.composition.trim();

  if (branchType === 'hospital') {
    if (draft.ptrInr.trim()) item.ptrInr = Number(draft.ptrInr.trim());
    if (draft.ptcInr.trim()) item.ptcInr = Number(draft.ptcInr.trim());
    if (draft.priceUnit.trim()) item.priceUnit = draft.priceUnit.trim();
  }

  return item;
}
