import {
  ArrowRight,
  Building2,
  HeartPulse,
  Pill,
  Stethoscope,
  Store,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CountUp, Marquee, Parallax, Reveal } from '@/components/motion';
import { BranchDetailsSections } from '@/features/public/BranchDetailsSections';
import { BranchOpenActions } from '@/features/public/BranchOpenActions';
import { BranchSummary } from '@/features/public/BranchSummary';
import { ContactGrievanceStrip } from '@/features/public/ContactGrievanceStrip';
import { FeaturedStockSection } from '@/features/public/FeaturedStockSection';
import { HeroDisclosureSnapshot } from '@/features/public/HeroDisclosureSnapshot';
import { HowItWorksSection } from '@/features/public/HowItWorksSection';
import { LicenceCard } from '@/features/public/LicenceCard';
import { PharmacistCard } from '@/features/public/PharmacistCard';
import { useActiveBranch } from '@/hooks/useBranch';
import { PublicLayout, Container } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { ItemCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

const CATEGORY_ICON: Record<ItemCategory, typeof Pill> = {
  medicine: Pill,
  medical_device: Stethoscope,
  nutraceutical: HeartPulse,
};

const SAMPLE_TYPES = [
  { value: 'retail', icon: Store, labelKey: 'branchLanding.type.retail' },
  {
    value: 'hospital',
    icon: Building2,
    labelKey: 'branchLanding.type.hospital',
  },
] as const;

export default function HomePage() {
  const { i18n, t } = useTranslation('public');
  const { branch, sampleType, setSampleType } = useActiveBranch();
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  const categoryCounts = (
    ['medicine', 'medical_device', 'nutraceutical'] as const
  )
    .map((category) => ({
      category,
      count: branch.stock.filter(
        (item) => (item.category ?? 'medicine') === category,
      ).length,
    }))
    .filter((entry) => entry.count > 0);

  const registerTicker = [
    ...branch.licenses.map(
      (licence) =>
        `${t('proof.columns.form')} ${licence.formType} · ${licence.licenseNumber}`,
    ),
    `${t('branchLanding.registrationLabel')} ${branch.pharmacist.registrationNumber}`,
    `${t('footer.lastUpdatedLabel')} · ${getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo)}`,
    `${branch.city} · ${branch.district}`,
    '',
  ].join('  ·  ');

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <section
        aria-label={branchName}
        className="relative isolate overflow-hidden border-b border-band-line bg-band text-band-fg"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 paper-grid opacity-[0.05]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 left-1/2 hidden -translate-x-1/2 font-display text-[19vw] leading-none font-bold tracking-tighter text-band-fg/[0.05] lg:block"
        >
          KHULASA
        </span>

        <Container size="wide" className="relative py-12 sm:py-16 lg:py-20">
          <div
            role="group"
            aria-label={t('home.sampleSwitchLabel')}
            className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-band-line pb-5"
          >
            <p className="font-mono text-[10px] tracking-[0.16em] text-band-muted uppercase">
              {t('home.sampleSwitchHint')}
            </p>
            <div className="inline-flex rounded-full glass-dark p-1">
              {SAMPLE_TYPES.map(({ value, icon: Icon, labelKey }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={sampleType === value}
                  onClick={() => setSampleType(value)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    sampleType === value
                      ? 'bg-signal text-ink'
                      : 'text-band-fg/70 hover:text-band-fg',
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span>{t(labelKey)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-10 lg:col-span-7">
              <Reveal profile="energetic">
                <BranchSummary branch={branch} variant="hero" />
              </Reveal>
              <Reveal profile="energetic" delay={0.08}>
                <BranchOpenActions branch={branch} variant="hero" />
              </Reveal>

              <dl className="grid grid-cols-3 gap-6 border-t border-band-line pt-6">
                <div className="space-y-1.5">
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-band-muted uppercase">
                    {t('branchLanding.heroMetrics.disclosedItems')}
                  </dt>
                  <dd className="font-display text-3xl font-bold tracking-tight tabular">
                    <CountUp value={branch.stock.length} />
                  </dd>
                </div>
                <div className="space-y-1.5">
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-band-muted uppercase">
                    {t('branchLanding.heroMetrics.activeLicences')}
                  </dt>
                  <dd className="font-display text-3xl font-bold tracking-tight tabular">
                    <CountUp value={branch.licenses.length} />
                  </dd>
                </div>
                <div className="space-y-1.5">
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-band-muted uppercase">
                    {t('branchLanding.heroMetrics.counterHours')}
                  </dt>
                  <dd className="font-mono text-xl font-medium text-signal tabular">
                    {branch.is24Hours
                      ? t('branchLanding.heroMetrics.open24h')
                      : t('branchLanding.heroMetrics.scheduledHours')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <Parallax distance={22}>
                <HeroDisclosureSnapshot branch={branch} />
              </Parallax>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-label={t('branchLanding.licencesHeading')}
        className="border-b border-rule bg-card"
      >
        <Marquee className="py-3.5">
          <span className="pr-12 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            {registerTicker}
          </span>
        </Marquee>
      </section>

      <Container size="wide" className="space-y-24 py-16 sm:py-20">
        {categoryCounts.length > 0 ? (
          <section
            aria-labelledby="quick-categories-heading"
            className="space-y-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.18em] text-leaf uppercase">
                  {t('branchLanding.snapshot.eyebrow')}
                </p>
                <h2 id="quick-categories-heading" className="headline">
                  {t('branchLanding.categoriesHeading')}
                </h2>
              </div>
              <Link
                to="/medicines"
                className="group inline-flex items-center gap-2 text-sm font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>{t('branchLanding.browseAllStock')}</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <ul className="grid gap-px overflow-hidden rounded-3xl border border-rule bg-rule sm:grid-cols-3">
              {categoryCounts.map(({ category, count }, index) => {
                const Icon = CATEGORY_ICON[category];
                return (
                  <li key={category} className="bg-card">
                    <Reveal delay={index * 0.05} className="h-full">
                      <Link
                        to={`/medicines?category=${category}`}
                        className="group flex h-full flex-col justify-between gap-10 p-6 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-7"
                      >
                        <span className="flex items-center justify-between">
                          <span className="flex size-11 items-center justify-center rounded-full bg-band text-signal">
                            <Icon className="size-5" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-xs text-muted-foreground tabular">
                            {t('branchLanding.categoryItemsCount', { count })}
                          </span>
                        </span>
                        <span className="flex items-end justify-between gap-3">
                          <span className="title font-semibold tracking-tight transition-colors group-hover:text-leaf">
                            {t(`branchLanding.categoryLabels.${category}`)}
                          </span>
                          <ArrowRight
                            className="size-4 text-leaf transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <FeaturedStockSection branch={branch} />
      </Container>

      <HowItWorksSection />

      <Container size="wide" className="py-16 sm:py-20">
        <section
          id="licence-pharmacist"
          aria-labelledby="licence-pharmacist-heading"
          className="scroll-mt-28 space-y-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] text-leaf uppercase">
                {t('branchLanding.verifyLicence')}
              </p>
              <h2 id="licence-pharmacist-heading" className="headline">
                {t('proof.heading')}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              {t('proof.noSealNote')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <LicenceCard licenses={branch.licenses} />
            <PharmacistCard pharmacist={branch.pharmacist} />
          </div>
        </section>
      </Container>

      <Container size="wide" className="pb-16 sm:pb-20">
        <BranchDetailsSections branch={branch} />
      </Container>

      <ContactGrievanceStrip branchSlug={branch.slug} phone={branch.phone} />
    </PublicLayout>
  );
}
