import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Papa from 'papaparse';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  buildPublicCsv,
  mapCsvRowsToPublic,
  PUBLIC_STOCK_COLUMNS,
  type HeaderMappingResult,
} from '@/features/owner/csvMapping';
import { StockDropZone } from '@/features/owner/StockDropZone';
import { StockPreviewTable } from '@/features/owner/StockPreviewTable';
import { validateCsvRows } from '@/features/owner/csvValidation';
import type { StockRowInput } from '@/lib/validation';

export default function ConsolePage() {
  const { t } = useTranslation('owner');
  const [fileName, setFileName] = useState<string | null>(null);
  const [publicRows, setPublicRows] = useState<StockRowInput[]>([]);
  const [headerResult, setHeaderResult] = useState<HeaderMappingResult | null>(
    null,
  );
  const [parseError, setParseError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCsvLoaded = (csvText: string, name: string) => {
    const parsed = Papa.parse<Record<string, unknown>>(csvText, {
      header: true,
      skipEmptyLines: 'greedy',
    });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      setParseError(t('console.parseError'));
      setFileName(name);
      setPublicRows([]);
      setHeaderResult(null);
      return;
    }

    const headers = parsed.meta.fields ?? [];
    const mapped = mapCsvRowsToPublic(parsed.data, headers);

    setParseError(null);
    setFileName(name);
    setPublicRows(mapped.rows);
    setHeaderResult(mapped.headerResult);
    setCopied(false);
  };

  const handleClear = () => {
    setFileName(null);
    setPublicRows([]);
    setHeaderResult(null);
    setParseError(null);
    setCopied(false);
  };

  const handleCopyPublicCsv = async () => {
    const csv = buildPublicCsv(publicRows);
    await navigator.clipboard?.writeText(csv);
    setCopied(true);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t('console.pageTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('console.pageSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/">{t('console.backToDirectory')}</Link>
          </Button>
          <LanguageToggle />
        </div>
      </header>

      <StockDropZone
        fileName={fileName}
        onCsvLoaded={handleCsvLoaded}
        onClear={handleClear}
      />

      {parseError && (
        <div
          role="alert"
          className="rounded-lg border border-overdue/40 bg-card p-4 text-sm text-overdue"
        >
          {parseError}
        </div>
      )}

      {headerResult && !parseError && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">
              {t('console.mappedColumnsHeading')}
            </h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={publicRows.length === 0}
              onClick={() => void handleCopyPublicCsv()}
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {copied
                ? t('console.copiedPublicCsv')
                : t('console.copyPublicCsv')}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {PUBLIC_STOCK_COLUMNS.map((col) => {
              const sourceHeader = headerResult.mapping[col];
              return (
                <Badge
                  key={col}
                  variant={sourceHeader ? 'secondary' : 'outline'}
                  className="font-mono text-xs"
                >
                  {col} ← {sourceHeader ?? t('console.notMapped')}
                </Badge>
              );
            })}
          </div>

          {headerResult.privateDroppedColumns.length > 0 && (
            <p
              role="status"
              className="rounded-md border border-due/50 bg-secondary/60 px-3 py-2 text-xs text-foreground"
            >
              {t('console.privateColumnsWarning', {
                columns: headerResult.privateDroppedColumns.join(', '),
              })}
            </p>
          )}

          {headerResult.droppedColumns.length > 0 &&
            headerResult.privateDroppedColumns.length === 0 && (
              <p className="text-xs text-muted-foreground">
                {t('console.droppedColumnsNotice', {
                  columns: headerResult.droppedColumns.join(', '),
                })}
              </p>
            )}
        </div>
      )}

      {headerResult && !parseError && (
        <StockPreviewTable summary={validateCsvRows(publicRows)} />
      )}
    </section>
  );
}
