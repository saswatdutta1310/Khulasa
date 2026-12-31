import { FileBadge2, Info, Phone, UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getBranchBySlug } from '@/data/branches';
import { PublicLayout } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';

export default function ProofPage() {
  const { i18n, t } = useTranslation('public');
  const { slug = '' } = useParams();
  const branch = getBranchBySlug(slug);

  if (!branch) {
    return (
      <PublicLayout>
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
          <h1 className="text-xl font-semibold text-foreground">
            {t('branchLanding.notFoundHeading')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('branchLanding.notFoundBody')}
          </p>
          <Button asChild variant="outline">
            <Link to="/">{t('branchLanding.backToDirectory')}</Link>
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;
  const lastConfirmedDate = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);
  const firstOpenDay = branch.hours.find((h) => !h.closed);
  const hoursSummary = branch.is24Hours
    ? t('branchLanding.open24Hours')
    : firstOpenDay
      ? `${firstOpenDay.open}–${firstOpenDay.close} IST`
      : t('branchLanding.closedToday');

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('proof.heading')}
            </h1>
            <p className="text-sm text-muted-foreground">{branchName}</p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        <Alert>
          <Info className="size-4" aria-hidden="true" />
          <AlertTitle>
            {t('proof.lastConfirmed', { date: lastConfirmedDate })}
          </AlertTitle>
          <AlertDescription>{t('proof.noSealNote')}</AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileBadge2 className="size-4 text-primary" aria-hidden="true" />
              <span>{t('proof.licencesHeading')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('proof.columns.form')}</TableHead>
                  <TableHead>{t('proof.columns.number')}</TableHead>
                  <TableHead>{t('proof.columns.holder')}</TableHead>
                  <TableHead>{t('proof.columns.validUntil')}</TableHead>
                  <TableHead>{t('proof.columns.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branch.licenses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-6 text-center text-sm text-muted-foreground"
                    >
                      {t('branchLanding.noLicencesDisclosed')}
                    </TableCell>
                  </TableRow>
                ) : (
                  branch.licenses.map((license) => (
                    <TableRow key={license.licenseNumber}>
                      <TableCell className="font-medium text-foreground">
                        {license.formType}
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">
                        {license.licenseNumber}
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <div className="text-sm text-foreground">
                          {branchName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {branch.address}, {branch.city} {branch.pincode}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">
                        {license.validUntil}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            license.status === 'renewal_pending'
                              ? 'due'
                              : 'outline'
                          }
                        >
                          {t(`proof.licenceStatus.${license.status}`)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="size-4 text-primary" aria-hidden="true" />
                <span>{t('proof.pharmacistHeading')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="flex items-center gap-4">
                <div
                  role="img"
                  aria-label={t('branchLanding.portraitPlaceholder')}
                  className="flex size-16 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
                >
                  <UserRound className="size-7" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-foreground">
                      {branch.pharmacist.name}
                    </p>
                    <Badge
                      variant={
                        branch.pharmacist.onDuty ? 'outline' : 'secondary'
                      }
                    >
                      {branch.pharmacist.onDuty
                        ? t('branchLanding.onDuty')
                        : t('branchLanding.offDuty')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {branch.pharmacist.qualification}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    {t('branchLanding.registrationLabel')}{' '}
                    <span className="text-foreground">
                      {branch.pharmacist.registrationNumber}
                    </span>
                  </p>
                </div>
              </div>

              <dl className="space-y-1.5 border-t border-border pt-3 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {t('proof.hoursLabel')}
                  </dt>
                  <dd className="font-mono text-foreground tabular-nums">
                    {hoursSummary}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-muted-foreground">
                {t('proof.physicalCertificateNote')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Phone className="size-4 text-primary" aria-hidden="true" />
                <span>{t('proof.enquiryHeading')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-5 text-sm">
              <dl className="space-y-2.5">
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('proof.typeLabel')}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {t(`branchLanding.type.${branch.type}`)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('proof.addressLabel')}
                  </dt>
                  <dd className="text-foreground">
                    {branch.address}, {branch.city} – {branch.pincode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('proof.phoneLabel')}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-2">
                    <span className="font-mono tabular-nums">
                      {branch.phone}
                    </span>
                    <Badge variant="secondary">
                      {t('branchLanding.notForOrders')}
                    </Badge>
                  </dd>
                </div>
                {branch.hasPTR || branch.hasPTC ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      {t('proof.registersLabel')}
                    </dt>
                    <dd className="text-foreground">
                      {t('proof.ptrPtcDisclosed')}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </CardContent>
          </Card>
        </div>

        <div>
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
