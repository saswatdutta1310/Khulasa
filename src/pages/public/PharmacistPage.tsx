import { UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function PharmacistPage() {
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

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('proof.pharmacistHeading')}
            </h1>
            <p className="text-sm text-muted-foreground">{branchName}</p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCheck className="size-4 text-primary" aria-hidden="true" />
              <span>{branch.pharmacist.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            <div className="flex flex-wrap items-center gap-4">
              {branch.pharmacist.photoUrl ? (
                <img
                  src={branch.pharmacist.photoUrl}
                  alt={branch.pharmacist.name}
                  className="size-24 shrink-0 rounded-md border border-border bg-secondary object-cover"
                />
              ) : (
                <div
                  role="img"
                  aria-label={t('branchLanding.portraitPlaceholder')}
                  className="flex size-24 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
                >
                  <UserRound className="size-10" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <Badge
                  variant={branch.pharmacist.onDuty ? 'outline' : 'secondary'}
                >
                  {branch.pharmacist.onDuty
                    ? t('branchLanding.onDuty')
                    : t('branchLanding.offDuty')}
                </Badge>
                <p className="text-base font-medium text-foreground">
                  {branch.pharmacist.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {branch.pharmacist.qualification}
                </p>
              </div>
            </div>

            <dl className="grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.pharmacistNameLabel')}
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {branch.pharmacist.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('branchLanding.registrationLabel')}
                </dt>
                <dd className="mt-1 font-mono text-foreground tabular-nums">
                  {branch.pharmacist.registrationNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.qualificationLabel')}
                </dt>
                <dd className="mt-1 text-foreground">
                  {branch.pharmacist.qualification}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('proof.dutyHoursLabel')}
                </dt>
                <dd className="mt-1 font-mono text-foreground tabular-nums">
                  {branch.pharmacist.dutyHours ??
                    t('proof.dutyHoursNotDisclosed')}
                </dd>
              </div>
            </dl>

            <p className="border-t border-border pt-4 text-xs text-muted-foreground">
              {t('proof.physicalCertificateNote')}
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to={`/b/${branch.slug}/licence`}>{t('nav.licence')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
