import { Clock, Info, Phone, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function ContactPage() {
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
              {t('proof.enquiryHeading')}
            </h1>
            <p className="text-sm text-muted-foreground">{branchName}</p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        <Alert>
          <Info className="size-4" aria-hidden="true" />
          <AlertDescription>{t('contactPage.noFormNote')}</AlertDescription>
        </Alert>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Phone className="size-4 text-primary" aria-hidden="true" />
                <span>{t('proof.phoneLabel')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-base font-semibold tabular-nums">
                  {branch.phone}
                </span>
                <Badge variant="secondary">
                  {t('branchLanding.notForOrders')}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {t('proof.addressLabel')}
                </p>
                <p className="mt-1 text-foreground">
                  {branch.address}, {branch.city} – {branch.pincode}
                </p>
              </div>
              <div className="border-t border-border pt-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Clock className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{t('branchLanding.weeklyHoursLabel')}</span>
                </p>
                {branch.is24Hours ? (
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {t('branchLanding.open24Hours')}
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1 text-xs">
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
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                <span>{t('policies.grievanceHeading')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5 text-sm">
              {branch.grievanceOfficer ? (
                <div className="space-y-1">
                  <p className="font-medium text-foreground">
                    {branch.grievanceOfficer.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {branch.grievanceOfficer.designation}
                  </p>
                  <p className="pt-1 font-mono text-xs text-foreground tabular-nums">
                    {branch.grievanceOfficer.phone}
                  </p>
                  <p className="font-mono text-xs break-all text-muted-foreground">
                    {branch.grievanceOfficer.email}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col items-start gap-2 border-t border-border pt-4 text-xs">
                <Link
                  to={`/b/${branch.slug}/report`}
                  className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t('contactPage.reportIssueLink')}
                </Link>
                <Link
                  to="/policies#grievance"
                  className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t('contactPage.grievancePoliciesLink')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to={`/b/${branch.slug}/about`}>
              {t('branchLanding.aboutBranchLink')}
            </Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
