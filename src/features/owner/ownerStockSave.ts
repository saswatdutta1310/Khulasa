import { loadOwnerEdits, saveOwnerEdits } from '@/hooks/useBranch';
import type {
  Branch,
  DrugSchedule,
  MedicineStockItem,
  StockStatus,
  UpdateHistoryEntry,
} from '@/lib/types';

export interface StockItemDiff {
  id: string;
  kind: 'added' | 'removed' | 'changed';
  genericName: string;
  brandName: string;
  strength: string;
  form: string;
  unit: string;
  schedule: DrugSchedule;
  oldPriceInr?: number;
  newPriceInr?: number;
  oldStatus?: StockStatus;
  newStatus?: StockStatus;
}

export const OWNER_STOCK_DIFFS_STORAGE_KEY = 'khulasa:owner-stock-diffs:v1';

export interface StockChangeSummary {
  added: number;
  updated: number;
  removed: number;
}

export function computeStockItemDiffs(
  previous: readonly MedicineStockItem[],
  next: readonly MedicineStockItem[],
): StockItemDiff[] {
  const prevMap = new Map(previous.map((item) => [item.id, item]));
  const nextMap = new Map(next.map((item) => [item.id, item]));
  const diffs: StockItemDiff[] = [];

  for (const [id, item] of nextMap) {
    const oldItem = prevMap.get(id);
    if (!oldItem) {
      diffs.push({
        id: `diff-add-${id}`,
        kind: 'added',
        genericName: item.genericName,
        brandName: item.brandName,
        strength: item.strength,
        form: item.form,
        unit: item.unit,
        schedule: item.schedule,
        newPriceInr: item.mrpInr,
        newStatus: item.status,
      });
    } else if (
      oldItem.mrpInr !== item.mrpInr ||
      oldItem.status !== item.status ||
      oldItem.brandName !== item.brandName ||
      oldItem.genericName !== item.genericName
    ) {
      diffs.push({
        id: `diff-chg-${id}`,
        kind: 'changed',
        genericName: item.genericName,
        brandName: item.brandName,
        strength: item.strength,
        form: item.form,
        unit: item.unit,
        schedule: item.schedule,
        oldPriceInr: oldItem.mrpInr,
        newPriceInr: item.mrpInr,
        oldStatus: oldItem.status,
        newStatus: item.status,
      });
    }
  }

  for (const [id, oldItem] of prevMap) {
    if (!nextMap.has(id)) {
      diffs.push({
        id: `diff-rem-${id}`,
        kind: 'removed',
        genericName: oldItem.genericName,
        brandName: oldItem.brandName,
        strength: oldItem.strength,
        form: oldItem.form,
        unit: oldItem.unit,
        schedule: oldItem.schedule,
        oldPriceInr: oldItem.mrpInr,
        oldStatus: oldItem.status,
      });
    }
  }

  return diffs;
}

export function loadStoredStockDiffs(entryId: string): StockItemDiff[] {
  if (typeof window === 'undefined' || !window.localStorage || !entryId) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(OWNER_STOCK_DIFFS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return [];
    }
    const entries = (parsed as Record<string, unknown>)[entryId];
    return Array.isArray(entries) ? (entries as StockItemDiff[]) : [];
  } catch {
    return [];
  }
}

function saveStoredStockDiffs(
  entryId: string,
  diffs: readonly StockItemDiff[],
): void {
  if (
    typeof window === 'undefined' ||
    !window.localStorage ||
    diffs.length === 0
  ) {
    return;
  }
  try {
    const raw = window.localStorage.getItem(OWNER_STOCK_DIFFS_STORAGE_KEY);
    const parsed =
      raw &&
      typeof JSON.parse(raw) === 'object' &&
      !Array.isArray(JSON.parse(raw))
        ? (JSON.parse(raw) as Record<string, StockItemDiff[]>)
        : {};
    parsed[entryId] = [...diffs];
    window.localStorage.setItem(
      OWNER_STOCK_DIFFS_STORAGE_KEY,
      JSON.stringify(parsed),
    );
  } catch {
    // Ignore storage quota or private-mode errors in demo mode
  }
}

export function summarizeStockChanges(
  previous: readonly MedicineStockItem[],
  next: readonly MedicineStockItem[],
): StockChangeSummary {
  const prevMap = new Map(previous.map((item) => [item.id, item]));
  const nextMap = new Map(next.map((item) => [item.id, item]));

  let added = 0;
  let updated = 0;
  let removed = 0;

  for (const [id, item] of nextMap) {
    const oldItem = prevMap.get(id);
    if (!oldItem) {
      added += 1;
    } else if (JSON.stringify(oldItem) !== JSON.stringify(item)) {
      updated += 1;
    }
  }

  for (const id of prevMap.keys()) {
    if (!nextMap.has(id)) {
      removed += 1;
    }
  }

  return { added, updated, removed };
}

export function saveBranchStock(
  branch: Branch,
  nextStock: readonly MedicineStockItem[],
): { saved: boolean; entry: UpdateHistoryEntry } {
  const existingEdits = loadOwnerEdits(branch.slug) ?? {};
  const previousStock = existingEdits.stock ?? branch.stock;
  const changes = summarizeStockChanges(previousStock, nextStock);
  const diffs = computeStockItemDiffs(previousStock, nextStock);
  const totalChanged = Math.max(
    1,
    changes.added + changes.updated + changes.removed,
  );

  const entry: UpdateHistoryEntry = {
    id: `stock-edit-${Date.now()}`,
    branchSlug: branch.slug,
    daysAgo: 0,
    summary: `Stock updated: ${changes.added} added, ${changes.updated} edited, ${changes.removed} removed`,
    summaryHi: `स्टॉक अपडेट: ${changes.added} जोड़े गए, ${changes.updated} संपादित, ${changes.removed} हटाए गए`,
    updatedBy:
      existingEdits.ownerName ??
      branch.ownerName ??
      branch.pharmacist.name ??
      'Owner',
    itemsUpdated: totalChanged,
    category: 'stock',
  };

  const currentHistory = existingEdits.history ?? branch.history;
  const stampedStock = nextStock.map((item) => ({ ...item }));

  saveOwnerEdits(branch.slug, {
    ...existingEdits,
    stock: stampedStock,
    lastUpdatedDaysAgo: 0,
    history: [entry, ...currentHistory].slice(0, 50),
  });
  saveStoredStockDiffs(entry.id, diffs);

  const persisted = loadOwnerEdits(branch.slug);
  const saved = Boolean(persisted && persisted.history?.[0]?.id === entry.id);
  return { saved, entry };
}
