import { useState } from 'react';
import Papa from 'papaparse';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Button } from '@/components/ui/button';
import { StockDropZone } from '@/features/owner/StockDropZone';

export default function ConsolePage() {
  const { t } = useTranslation('owner');
  const [fileName, setFileName] = useState<string | null>(null);
  const [rowCount, setRowCount] = useState<number>(0);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleCsvLoaded = (csvText: string, name: string) => {
    const parsed = Papa.parse<Record<string, unknown>>(csvText, {
      header: true,
      skipEmptyLines: 'greedy',
    });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      setParseError(t('console.parseError'));
      setFileName(name);
      setRowCount(0);
      return;
    }

    setParseError(null);
    setFileName(name);
    setRowCount(parsed.data.length);
  };

  const handleClear = () => {
    setFileName(null);
    setRowCount(0);
    setParseError(null);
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

      {fileName && !parseError && (
        <p className="text-xs text-muted-foreground">
          {t('console.summaryTotal', { count: rowCount })}
        </p>
      )}
    </section>
  );
}
