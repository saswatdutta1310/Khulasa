import { useTranslation } from 'react-i18next';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Reveal } from '@/components/motion';
import { PageHero } from '@/components/PageHero';
import { PublicLayout, Container } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';

interface PolicySectionProps {
  id: string;
  heading: string;
  children: React.ReactNode;
  delay?: number;
}

function PolicySection({
  id,
  heading,
  children,
  delay = 0,
}: PolicySectionProps) {
  return (
    <section id={id} className="scroll-mt-32">
      <Reveal delay={delay}>
        <article className="overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
          <h2 className="border-b border-rule px-6 py-5 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase sm:px-8">
            {heading}
          </h2>
          <div className="space-y-4 px-6 py-6 text-sm leading-relaxed text-pretty sm:px-8">
            {children}
          </div>
        </article>
      </Reveal>
    </section>
  );
}

export default function PoliciesPage() {
  const { t } = useTranslation('public');
  const lastUpdated = getIstDateFromDaysAgo(2);

  const sections = [
    { id: 'disclaimer', label: t('policies.disclaimerHeading') },
    { id: 'price-note', label: t('policies.priceNoteHeading') },
    { id: 'schedules', label: t('policies.schedulesHeading') },
    { id: 'privacy', label: t('policies.privacyHeading') },
    { id: 'grievance', label: t('policies.grievanceHeading') },
    { id: 'adr', label: t('policies.adrHeading') },
    { id: 'accessibility', label: t('policies.accessibilityHeading') },
  ];

  return (
    <PublicLayout>
      <PageHero
        eyebrow={t('brandSubtitle')}
        title={t('policies.heading')}
        meta={t('policies.subtitle')}
      />

      <Container size="wide" className="py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <nav
            aria-label={t('policies.tocLabel')}
            className="lg:sticky lg:top-28 lg:col-span-3 lg:self-start"
          >
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              {t('policies.tocLabel')}
            </p>
            <ul className="mt-4 space-y-px border-l border-rule">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="-ml-px block border-l-2 border-transparent py-2 pl-4 text-sm text-muted-foreground transition-colors hover:border-signal hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-6 lg:col-span-9">
            <PolicySection
              id="disclaimer"
              heading={t('policies.disclaimerHeading')}
            >
              <p>
                {t('policies.disclaimerBody', {
                  pharmacyName: t('policies.samplePharmacyName'),
                  date: lastUpdated,
                })}
              </p>
            </PolicySection>

            <PolicySection
              id="price-note"
              heading={t('policies.priceNoteHeading')}
              delay={0.04}
            >
              <p>{t('policies.priceNoteBody')}</p>
            </PolicySection>

            <PolicySection
              id="schedules"
              heading={t('policies.schedulesHeading')}
              delay={0.08}
            >
              {(
                [
                  ['H', t('policies.scheduleHBody')],
                  ['H1', t('policies.scheduleH1Body')],
                  ['X', t('policies.scheduleXBody')],
                ] as const
              ).map(([schedule, body]) => (
                <div
                  key={schedule}
                  className="space-y-2.5 border-b border-rule pb-4 last:border-b-0 last:pb-0"
                >
                  <ScheduleBadge schedule={schedule} />
                  <p>{body}</p>
                </div>
              ))}
            </PolicySection>

            <PolicySection
              id="privacy"
              heading={t('policies.privacyHeading')}
              delay={0.04}
            >
              <p>{t('policies.privacyBody')}</p>
            </PolicySection>

            <PolicySection
              id="grievance"
              heading={t('policies.grievanceHeading')}
              delay={0.04}
            >
              <p>
                {t('policies.grievanceBody', {
                  name: t('policies.grievanceOfficerName'),
                  designation: t('policies.grievanceOfficerDesignation'),
                  email: t('policies.grievanceOfficerEmail'),
                  phone: t('policies.grievanceOfficerPhone'),
                  address: t('policies.grievanceOfficerAddress'),
                })}
              </p>
            </PolicySection>

            <PolicySection
              id="adr"
              heading={t('policies.adrHeading')}
              delay={0.04}
            >
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <p>{t('policies.adrBody')}</p>
                <div
                  role="img"
                  aria-label={t('policies.pvpiQrSlotTitle')}
                  className="flex min-h-32 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-rule-strong bg-muted p-4 text-center md:w-56"
                >
                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase">
                    {t('policies.pvpiQrSlotTitle')}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t('policies.pvpiQrSlotBody')}
                  </p>
                </div>
              </div>
            </PolicySection>

            <PolicySection
              id="accessibility"
              heading={t('policies.accessibilityHeading')}
              delay={0.04}
            >
              <p>{t('policies.accessibilityBody')}</p>
            </PolicySection>
          </div>
        </div>
      </Container>
    </PublicLayout>
  );
}
