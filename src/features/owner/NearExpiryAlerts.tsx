import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { SAMPLE_NEAR_EXPIRY_ALERTS } from '@/features/owner/consoleOverviewData';

export interface NearExpiryAlertsProps {
  branchSlug: string;
}

export function NearExpiryAlerts({ branchSlug }: NearExpiryAlertsProps) {
  const { t } = useTranslation('owner');
  const alerts = [...(SAMPLE_NEAR_EXPIRY_ALERTS[branchSlug] ?? [])].sort(
    (a, b) => a.daysToExpiry - b.daysToExpiry,
  );

  const hasUrgent = alerts.some((item) => item.daysToExpiry <= 30);

  return (
    <section
      aria-label={t('console.nearExpiryHeading')}
      className="space-y-3 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <AlertTriangle className="size-4 text-due" aria-hidden="true" />
            {t('console.nearExpiryHeading')}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t('console.nearExpirySubtitle')}
          </p>
        </div>

        <Badge
          variant={
            alerts.length === 0 ? 'default' : hasUrgent ? 'overdue' : 'due'
          }
          className="tabular-nums"
        >
          {t('console.nearExpiryCount', { count: alerts.length })}
        </Badge>
      </div>

      {alerts.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          {t('console.nearExpiryEmpty')}
        </p>
      ) : (
        <ul className="space-y-2">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-background px-3 py-2 text-xs"
            >
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">{alert.medicine}</p>
                <p className="text-muted-foreground">
                  {t('console.nearExpiryMeta', {
                    batch: alert.batchNo,
                    qty: alert.quantity,
                    date: alert.expiryDate,
                  })}
                </p>
              </div>

              <Badge
                variant={alert.daysToExpiry <= 30 ? 'overdue' : 'due'}
                className="tabular-nums"
              >
                {t('console.daysToExpiry', { count: alert.daysToExpiry })}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
