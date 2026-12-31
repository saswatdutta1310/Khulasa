import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import Papa from 'papaparse';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mapCsvRowsToPublic } from '@/features/owner/csvMapping';
import { validateCsvRows } from '@/features/owner/csvValidation';
import { StockDropZone } from '@/features/owner/StockDropZone';
import { StockPreviewTable } from '@/features/owner/StockPreviewTable';
import {
  validateStockBatch,
  type StockRowInput,
  type ValidatedStockItem,
} from '@/lib/validation';

interface OwnerStockImportProps {
  onImportItems: (items: readonly ValidatedStockItem[]) => {
    added: number;
    updated: number;
  };
}

function countPtcAboveMrpRows(
  rows: readonly Record<string, unknown>[],
): number {
  let count = 0;
  for (const row of rows) {
    const ptcKey = Object.keys(row).find((k) =>
      ['ptc', 'ptcinr', 'ptc_inr', 'patientprice'].includes(
        k.toLowerCase().replace(/[^a-z0-9]/g, ''),
      ),
    );
    const mrpKey = Object.keys(row).find((k) =>
      ['mrp', 'mrpinr', 'mrp_inr', 'price'].includes(
        k.toLowerCase().replace(/[^a-z0-9]/g, ''),
      ),
    );
    if (!ptcKey || !mrpKey) continue;
    const ptc = Number(String(row[ptcKey] ?? '').trim());
    const mrp = Number(String(row[mrpKey] ?? '').trim());
    if (Number.isFinite(ptc) && Number.isFinite(mrp) && mrp > 0 && ptc > mrp) {
      count += 1;
    }
  }
  return count;
}

export function OwnerStockImport({ onImportItems }: OwnerStockImportProps) {
  const { t } = useTranslation('owner');
  const [fileName, setFileName] = useState<string | null>(null);
  const [publicRows, setPublicRows] = useState<StockRowInput[]>([]);
  const [ptcAboveMrpCount, setPtcAboveMrpCount] = useState(0);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{
    added: number;
    updated: number;
  } | null>(null);

  const validationSummary = useMemo(
    () => validateCsvRows(publicRows),
    [publicRows],
  );

  const validatedItems = useMemo(() => {
    if (
      parseError ||
      ptcAboveMrpCount > 0 ||
      validationSummary.totalCount === 0 ||
      validationSummary.errorRowCount > 0
    ) {
      return null;
    }
    const batch = validateStockBatch(publicRows);
    return batch.valid ? batch.items : null;
  }, [parseError, ptcAboveMrpCount, validationSummary, publicRows]);

  const handleCsvLoaded = (csvText: string, name: string) => {
    const parsed = Papa.parse<Record<string, unknown>>(csvText, {
      header: true,
      skipEmptyLines: 'greedy',
    });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      setParseError(t('console.parseError'));
      setFileName(name);
      setPublicRows([]);
      setPtcAboveMrpCount(0);
      setImportResult(null);
      return;
    }

    const headers = parsed.meta.fields ?? [];
    const mapped = mapCsvRowsToPublic(parsed.data, headers);

    setParseError(null);
    setFileName(name);
    setPublicRows(mapped.rows);
    setPtcAboveMrpCount(countPtcAboveMrpRows(parsed.data));
    setImportResult(null);
  };

  const handleClear = () => {
    setFileName(null);
    setPublicRows([]);
    setPtcAboveMrpCount(0);
    setParseError(null);
    setImportResult(null);
  };

  const handleImport = () => {
    if (!validatedItems) return;
    const result = onImportItems(validatedItems);
    setImportResult(result);
  };

  const canImport = Boolean(validatedItems && validatedItems.length > 0);

  return (
    <Card>
      <CardHeader className="border-b border-border pb-3">
        <CardTitle className="text-base">
          {t('stockManager.importPanel.heading')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {t('stockManager.importPanel.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <StockDropZone
          fileName={fileName}
          onCsvLoaded={handleCsvLoaded}
          onClear={handleClear}
        />

        {parseError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {parseError}
          </p>
        ) : null}

        {fileName && !parseError && validationSummary.totalCount > 0 ? (
          <>
            <StockPreviewTable summary={validationSummary} />

            {validationSummary.errorRowCount > 0 ? (
              <p
                role="alert"
                className="flex items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                {t('stockManager.importPanel.blockedErrors', {
                  count: validationSummary.errorRowCount,
                })}
              </p>
            ) : null}

            {ptcAboveMrpCount > 0 ? (
              <p
                role="alert"
                className="flex items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                {t('stockManager.importPanel.blockedPtcAboveMrp', {
                  count: ptcAboveMrpCount,
                })}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="sm"
                disabled={!canImport}
                onClick={handleImport}
              >
                <Upload className="size-4" aria-hidden="true" />
                {t('stockManager.importPanel.importButton', {
                  count: validatedItems?.length ?? 0,
                })}
              </Button>
            </div>
          </>
        ) : null}

        {importResult ? (
          <p
            role="status"
            className="flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-foreground"
          >
            <CheckCircle2
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {t('stockManager.importPanel.importedSummary', importResult)}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
