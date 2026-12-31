import { loadOwnerEdits, saveOwnerEdits } from '@/hooks/useBranch';
import type {
  Branch,
  MedicineStockItem,
  UpdateHistoryEntry,
} from '@/lib/types';

export interface StockChangeSummary {
  added: number;
  updated: number;
  removed: number;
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

  const persisted = loadOwnerEdits(branch.slug);
  const saved = Boolean(persisted && persisted.history?.[0]?.id === entry.id);
  return { saved, entry };
}
