import { FileCheck2, ShieldCheck } from 'lucide-react';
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
import { getFreshnessStatus, getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';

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

  return (
    <article
      aria-label={`${branch.name} inspection record`}
      className="mx-auto max-w-[210mm] space-y-5 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs"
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

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
        <span>{t('inspection.sampleNotice')}</span>
        <span>
          {t('inspection.lastUpdatedLabel')}: {lastUpdatedDate}
        </span>
      </footer>
    </article>
  );
}
