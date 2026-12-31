import { AlertCircle, CheckCircle2, Download, UploadCloud } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  buildPublicBranchJson,
  downloadPublicJsonFile,
} from '@/features/owner/publicExport';
import type { StockDiffResult } from '@/features/owner/stockDiff';
import type { Branch } from '@/lib/types';
import type { ValidatedStockItem } from '@/lib/validation';

export interface PublicExportPanelProps {
  branch: Branch;
  errorCount: number;
  validatedItems: readonly ValidatedStockItem[];
  diff: StockDiffResult | null;
  approvedPriceKeys: ReadonlySet<string>;
  simulatedPublished: boolean;
  onSimulatedPublish: () => void;
}

export function PublicExportPanel({
  branch,
  errorCount,
  validatedItems,
  diff,
  approvedPriceKeys,
  simulatedPublished,
  onSimulatedPublish,
}: PublicExportPanelProps) {
  const { t } = useTranslation('owner');

  const unapprovedPriceCount = diff
    ? diff.changed.filter(
        (item) => item.priceChanged && !approvedPriceKeys.has(item.key),
      ).length
    : 0;

  const canExport =
    errorCount === 0 &&
    unapprovedPriceCount === 0 &&
    diff !== null &&
    validatedItems.length > 0;

  const handleDownloadJson = () => {
    if (!canExport || !diff) return;
    const jsonText = buildPublicBranchJson(branch, validatedItems, diff);
    downloadPublicJsonFile(`${branch.slug}-public-stock.json`, jsonText);
  };

  return (
    <section
      aria-label={t('console.exportHeading')}
      className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-foreground">
          {t('console.exportHeading')}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t('console.exportSubheading')}
        </p>
      </div>

      {!canExport && (
        <div
          role="status"
          className="space-y-1 rounded-lg border border-overdue/40 bg-secondary/50 px-3.5 py-2.5 text-xs text-overdue"
        >
          {errorCount > 0 && (
            <p className="flex items-center gap-1.5">
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t('console.exportBlockedErrors', { count: errorCount })}
              </span>
            </p>
          )}
          {unapprovedPriceCount > 0 && (
            <p className="flex items-center gap-1.5">
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t('console.exportBlockedPrices', {
                  count: unapprovedPriceCount,
                })}
              </span>
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          disabled={!canExport}
          onClick={handleDownloadJson}
        >
          <Download className="size-4" aria-hidden="true" />
          {t('console.downloadPublicJson')}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!canExport}
          onClick={onSimulatedPublish}
        >
          <UploadCloud className="size-4" aria-hidden="true" />
          {t('console.publishSimulatedButton')}
        </Button>
      </div>

      {simulatedPublished && canExport && (
        <p
          role="status"
          className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-secondary/60 px-3.5 py-2.5 text-xs text-foreground"
        >
          <CheckCircle2
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            {t('console.publishSimulatedDone', { branch: branch.name })}
          </span>
        </p>
      )}
    </section>
  );
}
