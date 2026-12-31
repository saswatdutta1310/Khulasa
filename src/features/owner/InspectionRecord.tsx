import { useEffect, useState } from 'react';
import { AlertTriangle, FileCheck2, History, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { chainUpdateHistory } from '@/features/owner/historyChain';
import { getFreshnessStatus, getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';
import { validateStockBatch } from '@/lib/validation';
import './inspection.css';

export interface InspectionRecordProps {
  branch: Branch;
}

export function InspectionRecord({ branch }: InspectionRecordProps) {
  const { t } = useTranslation('owner');
  const freshness = getFreshnessStatus(branch.lastUpdatedDaysAgo);
  const lastUpdatedDate = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);

  const freshnessLabel =
    freshness === 'current'
      ? t('inspection.freshnessCurrent')
      : freshness === 'due'
        ? t('inspection.freshnessDue')
        : t('inspection.freshnessOverdue');

  const recentUpdates = [...branch.history]
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .slice(0, 12);

  const [historyShortCode, setHistoryShortCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void chainUpdateHistory(branch.history).then((result) => {
      if (!cancelled) {
        setHistoryShortCode(result.latestShortCode);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [branch.history]);

  const stockValidation = validateStockBatch(branch.stock);
  const openIssues: Array<{ id: string; source: string; message: string }> = [
    ...stockValidation.errors.map((err) => ({
      id: `stock-${err.row}-${err.field}`,
      source: `${t('inspection.stockValidationLabel')} #${err.row + 1} (${err.field})`,
      message: err.message,
    })),
    ...(freshness === 'overdue'
      ? [
          {
            id: 'freshness-overdue',
            source: t('inspection.freshnessLabel'),
            message: t('inspection.overdueIssue'),
          },
        ]
      : []),
    ...branch.licenses
      .filter((lic) => lic.status === 'renewal_pending')
      .map((lic) => ({
        id: `licence-${lic.formType}-${lic.licenseNumber}`,
        source: t('inspection.licencesHeading'),
        message: t('inspection.renewalIssue', {
          formType: lic.formType,
          licenceNumber: lic.licenseNumber,
        }),
      })),
    ...(!branch.pharmacist.onDuty
      ? [
          {
            id: 'pharmacist-off-duty',
            source: t('inspection.pharmacistHeading'),
            message: t('inspection.pharmacistOffDutyIssue'),
          },
        ]
      : []),
  ];

  return (
    <article
      aria-label={`${branch.name} inspection record`}
      className="inspection-print-root mx-auto max-w-[210mm] space-y-5 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs"
    >
      {/* Header */}
      <header className="border-b border-border pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Khulasa · {t('inspection.toolbarTitle')}
            </p>
            <h2 className="mt-1 text-xl font-bold">{branch.name}</h2>
            <p className="text-sm text-muted-foreground">{branch.nameHi}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {branch.address}, {branch.district}, UP {branch.pincode} ·{' '}
              {branch.phone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {branch.hasPTR && <Badge variant="secondary">PTR</Badge>}
            {branch.hasPTC && <Badge variant="secondary">PTC</Badge>}
            <Badge
              variant={
                freshness === 'overdue'
                  ? 'overdue'
                  : freshness === 'due'
                    ? 'due'
                    : 'outline'
              }
            >
              {t('inspection.freshnessLabel')}: {freshnessLabel} (
              {lastUpdatedDate})
            </Badge>
          </div>
        </div>

        <p
          role="note"
          className="mt-3 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground"
        >
          {t('inspection.preparedByNotice')}
        </p>
      </header>

      {/* Licences */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <FileCheck2 className="size-4 text-primary" />
          {t('inspection.licencesHeading')}
        </h3>
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inspection.formTypeLabel')}</TableHead>
                <TableHead>{t('inspection.licenceNumberLabel')}</TableHead>
                <TableHead>{t('inspection.validUntilLabel')}</TableHead>
                <TableHead>{t('inspection.statusLabel')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {branch.licenses.map((lic) => (
                <TableRow key={`${lic.formType}-${lic.licenseNumber}`}>
                  <TableCell className="font-medium">{lic.formType}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {lic.licenseNumber}
                  </TableCell>
                  <TableCell>{lic.validUntil}</TableCell>
                  <TableCell>
                    <Badge
                      variant={lic.status === 'active' ? 'outline' : 'due'}
                    >
                      {lic.status === 'active'
                        ? t('inspection.statusActive')
                        : t('inspection.statusRenewalPending')}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Pharmacist */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="size-4 text-primary" />
          {t('inspection.pharmacistHeading')}
        </h3>
        <div className="grid gap-3 rounded-lg border border-border p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-muted-foreground">
              {t('inspection.pharmacistNameLabel')}
            </p>
            <p className="font-medium">{branch.pharmacist.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">
              {t('inspection.registrationLabel')}
            </p>
            <p className="font-mono text-xs font-medium">
              {branch.pharmacist.registrationNumber}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">
              {t('inspection.qualificationLabel')}
            </p>
            <p className="font-medium">{branch.pharmacist.qualification}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">
              {t('inspection.dutyStatusLabel')}
            </p>
            <Badge variant={branch.pharmacist.onDuty ? 'outline' : 'secondary'}>
              {branch.pharmacist.onDuty
                ? t('inspection.onDuty')
                : t('inspection.offDuty')}
            </Badge>
          </div>
        </div>
      </section>

      {/* Recent Updates */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <History className="size-4 text-primary" />
          {t('inspection.updatesHeading')}
        </h3>
        {recentUpdates.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {t('inspection.noUpdates')}
          </p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('inspection.lastUpdatedLabel')}</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentUpdates.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-xs whitespace-nowrap">
                      {getIstDateFromDaysAgo(entry.daysAgo)}
                    </TableCell>
                    <TableCell className="text-xs">{entry.summary}</TableCell>
                    <TableCell className="text-xs capitalize">
                      {entry.category}
                    </TableCell>
                    <TableCell className="text-xs">{entry.updatedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {/* Open Validation Issues */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <AlertTriangle className="size-4 text-primary" />
          {t('inspection.openIssuesHeading')} ({openIssues.length})
        </h3>
        {openIssues.length === 0 ? (
          <p className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
            {t('inspection.noOpenIssues')}
          </p>
        ) : (
          <ul
            data-testid="inspection-open-issues"
            className="divide-y divide-border rounded-lg border border-border"
          >
            {openIssues.map((issue) => (
              <li
                key={issue.id}
                className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 text-xs"
              >
                <span className="font-medium">{issue.message}</span>
                <span className="text-muted-foreground">{issue.source}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            {t('inspection.historyCodeLabel')}:{' '}
            <strong
              data-testid="inspection-history-code"
              className="font-mono text-foreground tabular-nums"
            >
              {historyShortCode ?? t('inspection.historyCodeEmpty')}
            </strong>
          </span>
          <span>{t('inspection.historyCodeExplanation')}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>{t('inspection.sampleNotice')}</span>
          <span>
            {t('inspection.lastUpdatedLabel')}: {lastUpdatedDate}
          </span>
        </div>
      </footer>
    </article>
  );
}
