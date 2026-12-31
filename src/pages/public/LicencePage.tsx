import { Building2, FileBadge2, Info } from 'lucide-react';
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
import { useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';

export default function LicencePage() {
  const { i18n, t } = useTranslation('public');
  const { slug = '' } = useParams();
  const branch = useBranch(slug);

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
  const defaultPremises = `${branch.address}, ${branch.city} ${branch.pincode}`;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('proof.licencesHeading')}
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
                  <TableHead>{t('proof.columns.holderName')}</TableHead>
                  <TableHead>{t('proof.columns.premises')}</TableHead>
                  <TableHead>{t('proof.columns.issueDate')}</TableHead>
                  <TableHead>{t('proof.columns.validUntil')}</TableHead>
                  <TableHead>{t('proof.columns.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branch.licenses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-6 text-center text-sm text-muted-foreground"
                    >
                      {t('branchLanding.noLicencesDisclosed')}
                    </TableCell>
                  </TableRow>
                ) : (
                  branch.licenses.map((license) => (
                    <TableRow key={license.licenseNumber}>
                      <TableCell className="font-medium whitespace-nowrap text-foreground">
                        {license.formType}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap tabular-nums">
                        {license.licenseNumber}
                      </TableCell>
                      <TableCell className="min-w-44 text-sm whitespace-normal text-foreground">
                        {license.holderName ?? branchName}
                      </TableCell>
                      <TableCell className="min-w-52 text-xs whitespace-normal text-muted-foreground">
                        {license.premisesAddress ?? defaultPremises}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap tabular-nums">
                        {license.issueDate ?? '—'}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap tabular-nums">
                        {license.validUntil}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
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

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-primary" aria-hidden="true" />
              <span>{t('proof.ownerHeading')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.pharmacyLabel')}
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {branchName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.addressLabel')}
                </dt>
                <dd className="mt-1 text-foreground">{defaultPremises}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.ownerLabel')}
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {branch.ownerName ?? branchName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.gstinLabel')}
                </dt>
                <dd className="mt-1 font-mono text-foreground tabular-nums">
                  {branch.gstin ?? '—'}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to={`/b/${branch.slug}/pharmacist`}>
              {t('nav.pharmacist')}
            </Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
