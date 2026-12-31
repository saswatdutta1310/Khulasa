import { UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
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
        <header className="space-y-1 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('proof.pharmacistHeading')}
          </h1>
          <p className="text-sm text-muted-foreground">{branchName}</p>
        </header>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCheck className="size-4 text-primary" aria-hidden="true" />
              <span>{branch.pharmacist.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="flex items-center gap-4">
              {branch.pharmacist.photoUrl ? (
                <img
                  src={branch.pharmacist.photoUrl}
                  alt={branch.pharmacist.name}
                  className="size-20 shrink-0 rounded-md border border-border object-cover"
                />
              ) : (
                <div
                  role="img"
                  aria-label={t('branchLanding.portraitPlaceholder')}
                  className="flex size-20 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
                >
                  <UserRound className="size-8" aria-hidden="true" />
                </div>
              )}
              <div className="space-y-1.5">
                <Badge
                  variant={branch.pharmacist.onDuty ? 'outline' : 'secondary'}
                >
                  {branch.pharmacist.onDuty
                    ? t('branchLanding.onDuty')
                    : t('branchLanding.offDuty')}
                </Badge>
                <p className="text-sm font-medium text-foreground">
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

            {branch.pharmacist.dutyHours ? (
              <dl className="border-t border-border pt-4 text-sm">
                <dt className="text-xs text-muted-foreground">Duty hours</dt>
                <dd className="mt-1 font-mono text-foreground tabular-nums">
                  {branch.pharmacist.dutyHours}
                </dd>
              </dl>
            ) : null}

            <p className="text-xs text-muted-foreground">
              {t('proof.physicalCertificateNote')}
            </p>
          </CardContent>
        </Card>

        <div>
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
