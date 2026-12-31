import { ArrowLeft, Clock, Info, Phone, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { PageHero } from '@/components/PageHero';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { PublicLayout, Container } from '@/layouts/PublicLayout';

export default function ContactPage() {
  const { i18n, t } = useTranslation('public');
  const { slug } = useParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

  if (!branch) {
    return (
      <PublicLayout>
        <Container className="py-16">
          <section className="space-y-4 rounded-3xl border border-rule bg-card p-8 shadow-card">
            <h1 className="headline">{t('branchLanding.notFoundHeading')}</h1>
            <p className="text-sm text-muted-foreground">
              {t('branchLanding.notFoundBody')}
            </p>
            <Button asChild variant="outline">
              <Link to="/">{t('branchLanding.backToDirectory')}</Link>
            </Button>
          </section>
        </Container>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <PageHero
        eyebrow={t('brandSubtitle')}
        title={t('proof.enquiryHeading')}
        meta={branchName}
        aside={<DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="md" />}
      />

      <Container size="wide" className="space-y-10 py-14">
        <Alert>
          <Info className="size-4" aria-hidden="true" />
          <AlertDescription>{t('contactPage.noFormNote')}</AlertDescription>
        </Alert>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
            <h2 className="flex items-center gap-2 border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
              <Phone className="size-3.5" aria-hidden="true" />
              {t('proof.phoneLabel')}
            </h2>
            <div className="space-y-6 px-6 py-6">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                  className="display-md tabular transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {branch.phone}
                </a>
                <Badge variant="signal">
                  {t('branchLanding.notForOrders')}
                </Badge>
              </div>

              <div className="space-y-1.5 border-t border-rule pt-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  {t('proof.addressLabel')}
                </p>
                <p className="text-sm">
                  {branch.address}, {branch.city} –{' '}
                  <span className="font-mono tabular">{branch.pincode}</span>
                </p>
              </div>

              <div className="space-y-2 border-t border-rule pt-5">
                <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  <Clock className="size-3.5 text-leaf" aria-hidden="true" />
                  {t('branchLanding.weeklyHoursLabel')}
                </p>
                {branch.is24Hours ? (
                  <p className="text-sm font-medium">
                    {t('branchLanding.open24Hours')}
                  </p>
                ) : (
                  <ul className="text-xs">
                    {branch.hours.map((entry) => (
                      <li
                        key={entry.dayOfWeek}
                        className="flex items-center justify-between gap-4 border-b border-rule/70 py-1.5 last:border-b-0"
                      >
                        <span className="font-medium">
                          {t(`branchLanding.dayNames.${entry.dayOfWeek}`)}
                        </span>
                        <span className="font-mono text-muted-foreground tabular">
                          {entry.closed
                            ? t('branchLanding.closedToday')
                            : `${entry.open}–${entry.close} IST`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
            <h2 className="flex items-center gap-2 border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              {t('policies.grievanceHeading')}
            </h2>
            <div className="space-y-6 px-6 py-6">
              {branch.grievanceOfficer ? (
                <div className="space-y-2">
                  <p className="text-title font-semibold">
                    {branch.grievanceOfficer.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {branch.grievanceOfficer.designation}
                  </p>
                  <p className="font-mono text-sm tabular">
                    {branch.grievanceOfficer.phone}
                  </p>
                  <p className="font-mono text-xs break-all text-muted-foreground">
                    {branch.grievanceOfficer.email}
                  </p>
                </div>
              ) : null}

              <div className="border-t border-rule pt-5">
                <Link
                  to="/policies#grievance"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t('contactPage.grievancePoliciesLink')}
                </Link>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {t('proof.backToOverview')}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/about">{t('branchLanding.aboutBranchLink')}</Link>
          </Button>
        </div>
      </Container>
    </PublicLayout>
  );
}
