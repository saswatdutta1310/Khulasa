import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { CsvValidationSummary } from '@/features/owner/csvValidation';

export interface StockPreviewTableProps {
  summary: CsvValidationSummary;
}

function asText(value: string | number | undefined): string {
  if (value === undefined || value === null) return '—';
  const str = String(value).trim();
  return str.length > 0 ? str : '—';
}

export function StockPreviewTable({ summary }: StockPreviewTableProps) {
  const { t } = useTranslation('owner');

  if (summary.totalCount === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        {t('console.emptyCsv')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">
          {t('console.summaryTotal', { count: summary.totalCount })}
        </Badge>
        <Badge variant="default">
          {t('console.summaryValid', { count: summary.validCount })}
        </Badge>
        {summary.errorRowCount > 0 && (
          <Badge variant="overdue">
            {t('console.summaryErrors', { count: summary.errorRowCount })}
          </Badge>
        )}
        {summary.warningRowCount > 0 && (
          <Badge variant="due">
            {t('console.summaryWarnings', { count: summary.warningRowCount })}
          </Badge>
        )}
      </div>

      <ul className="space-y-3">
        {summary.rows.map((row) => (
          <li
            key={row.rowNumber}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
              <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                {t('console.rowLabel', { row: row.rowNumber })}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {row.valid ? (
                  <Badge variant="default">
                    <CheckCircle2 aria-hidden="true" />
                    {t('console.validBadge')}
                  </Badge>
                ) : (
                  <Badge variant="overdue">
                    <AlertCircle aria-hidden="true" />
                    {t('console.errorBadge', { count: row.errors.length })}
                  </Badge>
                )}
                {row.warnings.length > 0 && (
                  <Badge variant="due">
                    <AlertTriangle aria-hidden="true" />
                    {t('console.warningBadge', { count: row.warnings.length })}
                  </Badge>
                )}
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">genericName</dt>
                <dd className="font-medium break-words text-foreground">
                  {asText(row.raw.genericName)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">brandName</dt>
                <dd className="font-medium break-words text-foreground">
                  {asText(row.raw.brandName)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">strength / form</dt>
                <dd className="break-words text-foreground">
                  {asText(row.raw.strength)} · {asText(row.raw.form)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">schedule / status</dt>
                <dd className="font-mono break-words text-foreground">
                  {asText(row.raw.schedule)} · {asText(row.raw.status)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">mrpInr</dt>
                <dd className="font-mono text-foreground tabular-nums">
                  {asText(row.raw.mrpInr)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">unit</dt>
                <dd className="break-words text-foreground">
                  {asText(row.raw.unit)}
                </dd>
              </div>
            </dl>

            {(row.errors.length > 0 || row.warnings.length > 0) && (
              <div className="mt-3 space-y-1.5 border-t border-border/60 pt-2.5 text-xs">
                {row.errors.map((err) => (
                  <p
                    key={`${row.rowNumber}-${err.field}`}
                    role="alert"
                    className="flex items-start gap-1.5 text-overdue"
                  >
                    <AlertCircle
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-mono">{err.field}</strong>:{' '}
                      {err.message}
                    </span>
                  </p>
                ))}
                {row.warnings.map((warning, idx) => (
                  <p
                    key={`${row.rowNumber}-warn-${idx}`}
                    className="flex items-start gap-1.5 text-muted-foreground"
                  >
                    <AlertTriangle
                      className="mt-0.5 size-3.5 shrink-0 text-due"
                      aria-hidden="true"
                    />
                    <span>
                      {warning.params
                        ? t(`console.warnings.${warning.code}`, warning.params)
                        : t(`console.warnings.${warning.code}`)}
                    </span>
                  </p>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
