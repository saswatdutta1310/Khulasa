import type { DrugSchedule, MedicineStockItem, StockStatus } from '@/lib/types';
import type { ValidatedStockItem } from '@/lib/validation';

export interface StockDiffAddedItem {
  key: string;
  item: ValidatedStockItem;
}

export interface StockDiffRemovedItem {
  key: string;
  item: MedicineStockItem;
}

export interface StockDiffChangedItem {
  key: string;
  genericName: string;
  brandName: string;
  strength: string;
  form: string;
  unit: string;
  oldMrpInr: number;
  newMrpInr: number;
  priceChanged: boolean;
  oldStatus: StockStatus;
  newStatus: StockStatus;
  statusChanged: boolean;
  oldSchedule: DrugSchedule;
  newSchedule: DrugSchedule;
  scheduleChanged: boolean;
}

export interface StockDiffResult {
  added: StockDiffAddedItem[];
  removed: StockDiffRemovedItem[];
  changed: StockDiffChangedItem[];
  unchangedCount: number;
  priceChangeCount: number;
}

function normalizePart(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function buildStockItemKey(item: {
  genericName: string;
  brandName: string;
  strength: string;
  form: string;
  unit: string;
}): string {
  return [
    normalizePart(item.genericName),
    normalizePart(item.brandName),
    normalizePart(item.strength),
    normalizePart(item.form),
    normalizePart(item.unit),
  ].join('|');
}

/**
 * Compares validated uploaded stock rows against a sample branch's current stock.
 */
export function compareStockWithBranch(
  uploadedItems: readonly ValidatedStockItem[],
  currentStock: readonly MedicineStockItem[],
): StockDiffResult {
  const currentByKey = new Map<string, MedicineStockItem>();
  for (const item of currentStock) {
    currentByKey.set(buildStockItemKey(item), item);
  }

  const uploadedByKey = new Map<string, ValidatedStockItem>();
  for (const item of uploadedItems) {
    uploadedByKey.set(buildStockItemKey(item), item);
  }

  const added: StockDiffAddedItem[] = [];
  const changed: StockDiffChangedItem[] = [];
  let unchangedCount = 0;
  let priceChangeCount = 0;

  for (const [key, uploaded] of uploadedByKey) {
    const existing = currentByKey.get(key);
    if (!existing) {
      added.push({ key, item: uploaded });
      continue;
    }

    const priceChanged = uploaded.mrpInr !== existing.mrpInr;
    const statusChanged = uploaded.status !== existing.status;
    const scheduleChanged = uploaded.schedule !== existing.schedule;

    if (priceChanged || statusChanged || scheduleChanged) {
      if (priceChanged) {
        priceChangeCount += 1;
      }
      changed.push({
        key,
        genericName: uploaded.genericName,
        brandName: uploaded.brandName,
        strength: uploaded.strength,
        form: uploaded.form,
        unit: uploaded.unit,
        oldMrpInr: existing.mrpInr,
        newMrpInr: uploaded.mrpInr,
        priceChanged,
        oldStatus: existing.status,
        newStatus: uploaded.status,
        statusChanged,
        oldSchedule: existing.schedule,
        newSchedule: uploaded.schedule,
        scheduleChanged,
      });
    } else {
      unchangedCount += 1;
    }
  }

  const removed: StockDiffRemovedItem[] = [];
  for (const [key, existing] of currentByKey) {
    if (!uploadedByKey.has(key)) {
      removed.push({ key, item: existing });
    }
  }

  return {
    added,
    removed,
    changed,
    unchangedCount,
    priceChangeCount,
  };
}
