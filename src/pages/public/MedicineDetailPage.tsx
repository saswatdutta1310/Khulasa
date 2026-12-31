import { ArrowLeft, FileWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { PageHero } from '@/components/PageHero';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Reveal } from '@/components/motion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  formatInr,
  getHospitalPrices,
  isHospitalPriceDisclosed,
} from '@/features/public/stockPricing';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { PublicLayout, Container } from '@/layouts/PublicLayout';
import type { DrugSchedule } from '@/lib/types';

const SCHEDULE_NOTICE_KEY: Record<DrugSchedule, string> = {
  H: 'policies.scheduleHBody',
  H1: 'policies.scheduleH1Body',
  X: 'policies.scheduleXBody',
  OTC: 'medicineDetail.scheduleOtcBody',
};

export default function MedicineDetailPage() {
  const { i18n, t } = useTranslation('public');
  const { slug, id = '' } = useParams();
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
  const item = branch.stock.find((entry) => entry.id === id);

  if (!item) {
    return (
      <PublicLayout branchSlug={branch.slug} branchName={branchName}>
        <Container className="py-16">
          <section className="space-y-4 rounded-3xl border border-rule bg-card p-8 shadow-card">
            <h1 className="headline">{t('medicineDetail.notFoundHeading')}</h1>
            <p className="text-sm text-muted-foreground">
              {t('medicineDetail.notFoundBody')}
            </p>
            <Button asChild variant="outline">
              <Link to="/medicines">{t('medicineDetail.backToStock')}</Link>
            </Button>
          </section>
        </Container>
      </PublicLayout>
    );
  }

  const prices = isHospitalPriceDisclosed(branch)
    ? getHospitalPrices(item)
    : null;
  const normalizedSalt = item.genericName.trim().toLowerCase();
  const sameSaltItems = branch.stock
    .filter(
      (entry) =>
        entry.id !== item.id &&
        entry.genericName.trim().toLowerCase() === normalizedSalt,
    )
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  const specification = [
    { label: t('stock.columns.generic'), value: item.genericName },
    { label: t('stock.columns.brand'), value: item.brandName },
    item.composition
      ? { label: t('medicineDetail.composition'), value: item.composition }
      : null,
    item.manufacturer
      ? { label: t('medicineDetail.manufacturer'), value: item.manufacturer }
      : null,
    { label: t('medicineDetail.strength'), value: item.strength },
    { label: t('medicineDetail.form'), value: item.form },
    {
      label: t('medicineDetail.pack'),
      value: item.pack ?? item.unit,
    },
  ].filter((row): row is { label: string; value: string } => row !== null);

  const priceRows = prices
    ? [
        { label: t('stock.columns.ptr'), value: formatInr(prices.ptrInr) },
        { label: t('stock.columns.ptc'), value: formatInr(prices.ptcInr) },
      ]
    : [];

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <PageHero
        eyebrow={t('brandSubtitle')}
        title={item.brandName}
        meta={`${item.genericName} · ${item.strength} · ${item.form}`}
        aside={<DateStamp daysAgo={item.updatedDaysAgo} size="md" />}
      >
        <Container size="wide" className="pb-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <ScheduleBadge schedule={item.schedule} />
            <Badge variant="outline">{t(`stock.status.${item.status}`)}</Badge>
            {item.category ? (
              <Badge variant="outline">
                {t(`branchLanding.categoryLabels.${item.category}`)}
              </Badge>
            ) : null}
          </div>
        </Container>
      </PageHero>

      <Container size="wide" className="py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-8 lg:col-span-8">
            <Reveal>
              <section className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
                <h2 className="border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase sm:px-8">
                  {t('medicineDetail.specHeading')}
                </h2>
                <dl className="divide-y divide-rule">
                  {specification.map((row) => (
                    <div
                      key={row.label}
                      className="grid gap-1 px-6 py-4 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-6 sm:px-8"
                    >
                      <dt className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase sm:pt-0.5">
                        {row.label}
                      </dt>
                      <dd className="text-sm">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>

            <Reveal delay={0.05}>
              <section className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
                <h2 className="border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase sm:px-8">
                  {t('medicineDetail.priceRegisterHeading')}
                </h2>
                <div className="grid gap-px bg-rule sm:grid-cols-3">
                  <div className="bg-card px-6 py-5 sm:px-8">
                    <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      {t('stock.columns.mrp')}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold tracking-tight tabular">
                      {formatInr(item.mrpInr)}
                    </p>
                  </div>
                  {priceRows.map((row) => (
                    <div key={row.label} className="bg-card px-6 py-5 sm:px-8">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                        {row.label}
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold tracking-tight tabular">
                        {row.value}
                      </p>
                    </div>
                  ))}
                  {item.priceUnit ? (
                    <div className="bg-card px-6 py-5 sm:px-8">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                        {t('medicineDetail.priceUnit')}
                      </p>
                      <p className="mt-2 text-sm">{item.priceUnit}</p>
                    </div>
                  ) : null}
                </div>
                <p className="border-t border-rule px-6 py-4 text-xs leading-relaxed text-muted-foreground sm:px-8">
                  {t('medicineDetail.disclosureNote')}
                </p>
              </section>
            </Reveal>

            <section className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
              <h2 className="border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase sm:px-8">
                {t('medicineDetail.sameSaltHeading')}
              </h2>
              <p className="px-6 pt-4 text-xs text-muted-foreground sm:px-8">
                {t('medicineDetail.askBeforeChanging')}
              </p>
              {sameSaltItems.length === 0 ? (
                <p className="px-6 py-5 text-sm text-muted-foreground sm:px-8">
                  {t('medicineDetail.noSameSaltItems')}
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-rule">
                  {sameSaltItems.map((entry) => {
                    const entryPrices = isHospitalPriceDisclosed(branch)
                      ? getHospitalPrices(entry)
                      : null;
                    return (
                      <li key={entry.id}>
                        <Link
                          to={`/medicines/${entry.id}`}
                          className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-8"
                        >
                          <span className="min-w-0 space-y-1">
                            <span className="block font-semibold">
                              {entry.brandName}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {entry.strength} · {entry.form} ·{' '}
                              {entry.pack ?? entry.unit}
                            </span>
                          </span>
                          <span className="flex items-center gap-3">
                            {entryPrices ? (
                              <span className="font-mono text-xs text-muted-foreground tabular">
                                {t('stock.columns.ptc')}{' '}
                                {formatInr(entryPrices.ptcInr)}
                              </span>
                            ) : null}
                            <Badge variant="outline">
                              {t(`stock.status.${entry.status}`)}
                            </Badge>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Alert>
              <FileWarning aria-hidden="true" />
              <AlertTitle>
                {t('medicineDetail.scheduleNoticeHeading')}
              </AlertTitle>
              <AlertDescription>
                {t(SCHEDULE_NOTICE_KEY[item.schedule])}
              </AlertDescription>
            </Alert>

            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link to="/medicines">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {t('medicineDetail.backToStock')}
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </PublicLayout>
  );
}
