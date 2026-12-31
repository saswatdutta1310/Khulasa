import type { StockDiffResult } from '@/features/owner/stockDiff';
import type { Branch } from '@/lib/types';
import type { ValidatedStockItem } from '@/lib/validation';

export interface PublicBranchExportPayload {
  sampleDataNotice: string;
  branchSlug: string;
  branchName: string;
  summary: {
    totalItems: number;
    added: number;
    removed: number;
    changed: number;
  };
  stock: ValidatedStockItem[];
}

/**
 * Serializes validated public stock items and diff counts for a sample branch.
 * Only public stock fields are included.
 */
export function buildPublicBranchJson(
  branch: Pick<Branch, 'slug' | 'name'>,
  items: readonly ValidatedStockItem[],
  diff: StockDiffResult,
): string {
  const payload: PublicBranchExportPayload = {
    sampleDataNotice: 'Sample data — demonstration only',
    branchSlug: branch.slug,
    branchName: branch.name,
    summary: {
      totalItems: items.length,
      added: diff.added.length,
      removed: diff.removed.length,
      changed: diff.changed.length,
    },
    stock: items.map((item) => ({
      genericName: item.genericName,
      brandName: item.brandName,
      strength: item.strength,
      form: item.form,
      schedule: item.schedule,
      status: item.status,
      mrpInr: item.mrpInr,
      unit: item.unit,
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function downloadPublicJsonFile(
  filename: string,
  jsonText: string,
): void {
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
