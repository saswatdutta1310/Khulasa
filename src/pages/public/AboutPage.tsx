import { CheckCircle2, Clock, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LicenceCard } from '@/features/public/LicenceCard';
import { PharmacistCard } from '@/features/public/PharmacistCard';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function AboutPage() {
  const { i18n, t } = useTranslation('public');
  const { slug } = useParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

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
  const aboutText = isHindi ? (branch.aboutHi ?? branch.about) : branch.about;
  const services = isHindi
    ? (branch.servicesHi ?? branch.services ?? [])
    : (branch.services ?? []);

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {branchName}
              </h1>
              <Badge variant="secondary">
                {t(`branchLanding.type.${branch.type}`)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {branch.address}, {branch.city} – {branch.pincode}
            </p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        {aboutText ? (
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="size-4 text-primary" aria-hidden="true" />
                <span>{t('aboutPage.introHeading')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {aboutText}
            </CardContent>
          </Card>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          {services.length > 0 ? (
            <Card>
              <CardHeader className="border-b border-border pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>{t('branchLanding.servicesHeading')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-2 text-sm text-foreground">
                  {services.map((service) => (
                    <li key={service} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="size-4 text-primary" aria-hidden="true" />
                <span>{t('branchLanding.weeklyHoursLabel')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {branch.is24Hours ? (
                <p className="text-sm font-medium text-foreground">
                  {t('branchLanding.open24Hours')}
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {branch.hours.map((entry) => (
                    <li
                      key={entry.dayOfWeek}
                      className="flex items-center justify-between gap-4 border-b border-border/50 py-1 last:border-b-0"
                    >
                      <span className="font-medium text-foreground">
                        {t(`branchLanding.dayNames.${entry.dayOfWeek}`)}
                      </span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {entry.closed
                          ? t('branchLanding.closedToday')
                          : `${entry.open}–${entry.close} IST`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <LicenceCard licenses={branch.licenses} />
          <PharmacistCard pharmacist={branch.pharmacist} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/">{t('proof.backToOverview')}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/contact">{t('aboutPage.contactLink')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
