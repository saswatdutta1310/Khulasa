import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  chainUpdateHistory,
  verifyHistoryChain,
  type HistoryChainResult,
  type HistoryVerificationResult,
} from '@/features/owner/historyChain';
import {
  getBranchWeeklyUpdates,
  type StockItemDiff,
  type WeeklyUpdateGroup,
} from '@/features/owner/updateHistory';
import type { Branch, StockStatus } from '@/lib/types';

export interface UpdateTimelineProps {
  branch: Branch;
  weeks?: WeeklyUpdateGroup[];
}

function statusBadgeVariant(status: StockStatus) {
  if (status === 'in_stock') return 'default';
  if (status === 'low_stock') return 'due';
  return 'outline';
}

function formatInr(amount: number): string {
  return `₹${amount}`;
}

function TimelineItemCard({ item }: { item: StockItemDiff }) {
  const { t } = useTranslation('owner');

  const hasPriceChange =
    item.kind === 'changed' &&
    item.oldPriceInr !== undefined &&
    item.newPriceInr !== undefined &&
    item.oldPriceInr !== item.newPriceInr;

  const hasStatusChange =
    item.kind === 'changed' &&
    item.oldStatus !== undefined &&
    item.newStatus !== undefined &&
    item.oldStatus !== item.newStatus;

  const displayPrice =
    item.kind === 'removed' ? item.oldPriceInr : item.newPriceInr;
  const displayStatus =
    item.kind === 'removed' ? item.oldStatus : item.newStatus;

  const priceDelta =
    hasPriceChange &&
    item.oldPriceInr !== undefined &&
    item.newPriceInr !== undefined
      ? item.newPriceInr - item.oldPriceInr
      : 0;

  return (
    <li className="min-w-0 rounded-lg border border-border bg-card p-2.5 sm:p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold break-words text-foreground">
            {item.genericName}{' '}
            <span className="font-normal text-muted-foreground">
              · {item.strength}
            </span>
          </p>
          <p className="mt-0.5 text-xs break-words text-muted-foreground">
            {item.brandName} · {item.form} · {item.unit}
          </p>
        </div>
        <ScheduleBadge schedule={item.schedule} />
      </div>

      {item.kind === 'changed' && (hasPriceChange || hasStatusChange) && (
        <div className="mt-2.5 space-y-1.5 border-t border-border/60 pt-2.5 text-xs">
          {hasPriceChange &&
            item.oldPriceInr !== undefined &&
            item.newPriceInr !== undefined && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-medium text-muted-foreground">
                  {t('updates.priceLabel')}:
                </span>
                <span className="font-mono text-muted-foreground tabular-nums line-through">
                  {formatInr(item.oldPriceInr)}
                </span>
                <ArrowRight
                  className="size-3 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {formatInr(item.newPriceInr)}
                </span>
                <Badge
                  variant="secondary"
                  className="font-mono text-[11px] tabular-nums"
                >
                  {priceDelta > 0
                    ? `+${formatInr(priceDelta)}`
                    : `-${formatInr(Math.abs(priceDelta))}`}
                </Badge>
              </div>
            )}

          {hasStatusChange && item.oldStatus && item.newStatus && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-muted-foreground">
                {t('updates.availabilityLabel')}:
              </span>
              <span className="text-muted-foreground line-through">
                {t(`updates.status.${item.oldStatus}`)}
              </span>
              <ArrowRight
                className="size-3 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <Badge variant={statusBadgeVariant(item.newStatus)}>
                {t(`updates.status.${item.newStatus}`)}
              </Badge>
            </div>
          )}
        </div>
      )}

      {item.kind !== 'changed' &&
        (displayPrice !== undefined || displayStatus !== undefined) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-2 text-xs">
            {displayPrice !== undefined && (
              <span className="font-mono text-foreground tabular-nums">
                {t('updates.priceLabel')}: {formatInr(displayPrice)}
              </span>
            )}
            {displayStatus !== undefined && (
              <Badge variant={statusBadgeVariant(displayStatus)}>
                {t(`updates.status.${displayStatus}`)}
              </Badge>
            )}
          </div>
        )}
    </li>
  );
}

export function UpdateTimeline({ branch, weeks }: UpdateTimelineProps) {
  const { i18n, t } = useTranslation('owner');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;
  const timelineWeeks = weeks ?? getBranchWeeklyUpdates(branch);
  const [chain, setChain] = useState<HistoryChainResult | null>(null);
  const [verification, setVerification] =
    useState<HistoryVerificationResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    void chainUpdateHistory(branch.history).then((result) => {
      if (!cancelled) {
        setChain(result);
        setVerification(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [branch.history]);

  const handleCheckHistory = async () => {
    if (!chain) return;
    const result = await verifyHistoryChain(chain.links);
    setVerification(result);
  };

  return (
    <section aria-label={t('updates.pageTitle')} className="space-y-6">
      <header className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 h-8 px-2 text-xs text-muted-foreground"
          >
            <Link to={`/b/${branch.slug}`}>
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {t('updates.backToBranch')}
            </Link>
          </Button>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t('updates.pageTitle')}
          </h1>
          <p className="text-sm break-words text-muted-foreground">
            {branchName}
          </p>
          <p className="text-xs text-muted-foreground">
            {t('updates.pageSubtitle')}
          </p>
        </div>

        <DateStamp
          daysAgo={branch.lastUpdatedDaysAgo}
          size="sm"
          className="self-start sm:self-center"
        />
      </header>

      <div className="space-y-2 rounded-xl border border-border bg-card p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-semibold text-muted-foreground">
              {t('updates.historyCodeLabel')}
            </p>
            <p
              data-testid="updates-history-code"
              className="font-mono text-base font-bold tracking-wider text-foreground tabular-nums"
            >
              {chain?.latestShortCode ?? t('updates.historyCodeEmpty')}
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full sm:w-auto"
            disabled={!chain}
            onClick={() => void handleCheckHistory()}
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t('updates.checkHistoryButton')}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          {t('updates.historyCodeExplanation')}
        </p>

        {verification && (
          <p
            role="status"
            className="flex items-center gap-1.5 text-xs font-medium text-foreground"
          >
            {verification.valid ? (
              <CheckCircle2
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="size-3.5 shrink-0 text-destructive"
                aria-hidden="true"
              />
            )}
            <span>
              {verification.valid
                ? t('updates.historyCheckPassed', {
                    count: verification.checkedCount,
                  })
                : t('updates.historyCheckFailed', {
                    entry: (verification.brokenAtIndex ?? 0) + 1,
                  })}
            </span>
          </p>
        )}
      </div>

      {timelineWeeks.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          {t('updates.noUpdates')}
        </div>
      ) : (
        <ol className="relative space-y-5 border-l-2 border-border pl-3.5 sm:space-y-6 sm:pl-6">
          {timelineWeeks.map((week) => (
            <li key={week.weekStart} className="relative min-w-0 space-y-3">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[19px] size-2.5 rounded-full border-2 border-primary bg-background sm:-left-[29px]"
              />

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CalendarDays
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs tabular-nums sm:text-sm">
                    {t('updates.weekRange', {
                      start: week.weekStart,
                      end: week.weekEnd,
                    })}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {week.totals.added > 0 && (
                    <Badge variant="default">
                      {t('updates.addedCount', { count: week.totals.added })}
                    </Badge>
                  )}
                  {week.totals.changed > 0 && (
                    <Badge variant="secondary">
                      {t('updates.changedCount', {
                        count: week.totals.changed,
                      })}
                    </Badge>
                  )}
                  {week.totals.removed > 0 && (
                    <Badge variant="outline">
                      {t('updates.removedCount', {
                        count: week.totals.removed,
                      })}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {week.entries.map((entry) => {
                  const hasAnyDiffs =
                    entry.grouped.added.length > 0 ||
                    entry.grouped.changed.length > 0 ||
                    entry.grouped.removed.length > 0;

                  return (
                    <article
                      key={entry.id}
                      className="space-y-3 rounded-xl border border-border bg-background p-3 sm:space-y-4 sm:p-4"
                    >
                      <div className="flex flex-col gap-1 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-medium break-words text-foreground">
                          {isHindi ? entry.summaryHi : entry.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-mono tabular-nums">
                            {t('updates.updatedOn', { date: entry.date })}
                          </span>
                          <span>
                            {t('updates.updatedBy', { name: entry.updatedBy })}
                          </span>
                        </div>
                      </div>

                      {!hasAnyDiffs ? (
                        <p className="text-xs text-muted-foreground">
                          {t('updates.noItemDiffs')}
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {entry.grouped.added.length > 0 && (
                            <section
                              aria-label={t('updates.addedHeading')}
                              className="space-y-2"
                            >
                              <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                                <Plus className="size-3.5" aria-hidden="true" />
                                {t('updates.addedHeading')} (
                                {entry.grouped.added.length})
                              </h2>
                              <ul className="space-y-2">
                                {entry.grouped.added.map((item) => (
                                  <TimelineItemCard key={item.id} item={item} />
                                ))}
                              </ul>
                            </section>
                          )}

                          {entry.grouped.changed.length > 0 && (
                            <section
                              aria-label={t('updates.changedHeading')}
                              className="space-y-2"
                            >
                              <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-foreground uppercase">
                                <RefreshCw
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                {t('updates.changedHeading')} (
                                {entry.grouped.changed.length})
                              </h2>
                              <ul className="space-y-2">
                                {entry.grouped.changed.map((item) => (
                                  <TimelineItemCard key={item.id} item={item} />
                                ))}
                              </ul>
                            </section>
                          )}

                          {entry.grouped.removed.length > 0 && (
                            <section
                              aria-label={t('updates.removedHeading')}
                              className="space-y-2"
                            >
                              <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                <Minus
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                {t('updates.removedHeading')} (
                                {entry.grouped.removed.length})
                              </h2>
                              <ul className="space-y-2">
                                {entry.grouped.removed.map((item) => (
                                  <TimelineItemCard key={item.id} item={item} />
                                ))}
                              </ul>
                            </section>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
