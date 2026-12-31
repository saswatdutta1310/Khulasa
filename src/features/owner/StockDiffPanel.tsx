import { ArrowRight, Minus, Plus, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { StockDiffResult } from '@/features/owner/stockDiff';

export interface StockDiffPanelProps {
  branchName: string;
  diff: StockDiffResult;
}

export function StockDiffPanel({ branchName, diff }: StockDiffPanelProps) {
  const { t } = useTranslation('owner');
  const hasAnyDiff =
    diff.added.length > 0 || diff.removed.length > 0 || diff.changed.length > 0;

  return (
    <section
      aria-label={t('console.diffHeading')}
      className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-foreground">
            {t('console.diffHeading')}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t('console.diffSubheading', { branch: branchName })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default" className="tabular-nums">
            {t('updates.addedCount', { count: diff.added.length })}
          </Badge>
          <Badge variant="overdue" className="tabular-nums">
            {t('updates.removedCount', { count: diff.removed.length })}
          </Badge>
          <Badge variant="due" className="tabular-nums">
            {t('updates.changedCount', { count: diff.changed.length })}
          </Badge>
          <Badge variant="outline" className="tabular-nums">
            {t('console.diffUnchangedCount', { count: diff.unchangedCount })}
          </Badge>
        </div>
      </div>

      {!hasAnyDiff ? (
        <p className="rounded-lg border border-border/70 bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
          {t('console.diffNoChanges')}
        </p>
      ) : (
        <div className="space-y-4">
          {diff.added.length > 0 && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
                <Plus className="size-3.5 text-primary" aria-hidden="true" />
                {t('updates.addedHeading')} ({diff.added.length})
              </h3>
              <ul className="space-y-2">
                {diff.added.map(({ key, item }) => (
                  <li
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-background px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {item.genericName}
                      </span>{' '}
                      <span className="text-muted-foreground">
                        ({item.brandName} · {item.strength} · {item.form} ·{' '}
                        {item.unit})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span>₹{item.mrpInr}</span>
                      <Badge variant="outline">
                        {t(`updates.status.${item.status}`)}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {diff.removed.length > 0 && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
                <Minus className="size-3.5 text-overdue" aria-hidden="true" />
                {t('updates.removedHeading')} ({diff.removed.length})
              </h3>
              <ul className="space-y-2">
                {diff.removed.map(({ key, item }) => (
                  <li
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-overdue/30 bg-background px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {item.genericName}
                      </span>{' '}
                      <span className="text-muted-foreground">
                        ({item.brandName} · {item.strength} · {item.form} ·{' '}
                        {item.unit})
                      </span>
                    </div>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      ₹{item.mrpInr}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {diff.changed.length > 0 && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
                <RefreshCw className="size-3.5 text-due" aria-hidden="true" />
                {t('updates.changedHeading')} ({diff.changed.length})
              </h3>
              <ul className="space-y-2">
                {diff.changed.map((change) => (
                  <li
                    key={change.key}
                    className="space-y-1.5 rounded-lg border border-due/40 bg-background px-3 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-medium text-foreground">
                          {change.genericName}
                        </span>{' '}
                        <span className="text-muted-foreground">
                          ({change.brandName} · {change.strength} ·{' '}
                          {change.form} · {change.unit})
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                      {change.priceChanged && (
                        <span className="inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                          {t('updates.priceLabel')}: ₹{change.oldMrpInr}
                          <ArrowRight className="size-3" aria-hidden="true" />₹
                          {change.newMrpInr}
                        </span>
                      )}
                      {change.statusChanged && (
                        <span className="inline-flex items-center gap-1">
                          {t('updates.availabilityLabel')}:{' '}
                          {t(`updates.status.${change.oldStatus}`)}
                          <ArrowRight className="size-3" aria-hidden="true" />
                          {t(`updates.status.${change.newStatus}`)}
                        </span>
                      )}
                      {change.scheduleChanged && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          {change.oldSchedule}
                          <ArrowRight className="size-3" aria-hidden="true" />
                          {change.newSchedule}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
