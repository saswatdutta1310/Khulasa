import { CalendarClock, FileWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { SAMPLE_RENEWAL_REMINDERS } from '@/features/owner/consoleOverviewData';
import { getFreshnessStatus, getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';

export interface ConsoleOverviewCardsProps {
  branch: Branch;
}

export function ConsoleOverviewCards({ branch }: ConsoleOverviewCardsProps) {
  const { t, i18n } = useTranslation('owner');
  const isHindi = i18n.language === 'hi';

  const freshness = getFreshnessStatus(branch.lastUpdatedDaysAgo);
  const lastUpdatedDate = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);

  const freshnessLabel =
    freshness === 'current'
      ? t('inspection.freshnessCurrent')
      : freshness === 'due'
        ? t('inspection.freshnessDue')
        : t('inspection.freshnessOverdue');

  const freshnessBadgeVariant =
    freshness === 'overdue'
      ? 'overdue'
      : freshness === 'due'
        ? 'due'
        : 'default';

  const pendingLicences = branch.licenses.filter(
    (lic) => lic.status === 'renewal_pending',
  );
  const customReminders = SAMPLE_RENEWAL_REMINDERS[branch.slug] ?? [];
  const actionNeededCount =
    pendingLicences.length +
    customReminders.filter((item) => item.status === 'action_needed').length;

  return (
    <section
      aria-label={t('console.overviewHeading')}
      className="grid gap-4 sm:grid-cols-2"
    >
      {/* Days since update card */}
      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <CalendarClock className="size-4 text-primary" aria-hidden="true" />
            {t('console.daysSinceUpdateLabel')}
          </span>
          <Badge variant={freshnessBadgeVariant}>{freshnessLabel}</Badge>
        </div>

        <p className="text-2xl font-bold text-foreground tabular-nums">
          {t('console.daysAgoValue', { count: branch.lastUpdatedDaysAgo })}
        </p>

        <p className="text-xs text-muted-foreground">
          {t('console.lastUpdatedOn', { date: lastUpdatedDate })}
        </p>
      </div>

      {/* Renewal reminders card */}
      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <FileWarning className="size-4 text-primary" aria-hidden="true" />
            {t('console.renewalRemindersLabel')}
          </span>
          <Badge variant={actionNeededCount > 0 ? 'due' : 'default'}>
            {actionNeededCount > 0
              ? t('console.renewalActionNeeded', { count: actionNeededCount })
              : t('console.renewalAllClear')}
          </Badge>
        </div>

        {pendingLicences.length === 0 && customReminders.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {t('console.noRenewalReminders')}
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {pendingLicences.map((lic) => (
              <li
                key={`${lic.formType}-${lic.licenseNumber}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-due/40 bg-secondary/40 px-2.5 py-1.5"
              >
                <span className="font-medium text-foreground">
                  {t('console.licenceRenewalPendingItem', {
                    formType: lic.formType,
                    licenceNumber: lic.licenseNumber,
                  })}
                </span>
                <span className="font-mono text-muted-foreground tabular-nums">
                  {lic.validUntil}
                </span>
              </li>
            ))}
            {customReminders.map((reminder) => (
              <li
                key={reminder.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/80 bg-background px-2.5 py-1.5"
              >
                <span className="text-foreground">
                  {isHindi ? reminder.titleHi : reminder.title}
                </span>
                <span className="font-mono text-muted-foreground tabular-nums">
                  {reminder.dueDate}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
