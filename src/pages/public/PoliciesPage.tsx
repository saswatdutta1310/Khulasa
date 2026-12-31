import { useTranslation } from 'react-i18next';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { PageHero } from '@/components/PageHero';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { PublicLayout, Container } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';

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

          {/* Every notice starts open: the register reads as a document first,
              and collapses for someone scanning for one clause. */}
          <div className="lg:col-span-9">
            <Accordion
              type="multiple"
              defaultValue={sections.map((section) => section.id)}
              className="space-y-4"
            >
              <AccordionItem
                id="disclaimer"
                value="disclaimer"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.disclaimerHeading')}
                </AccordionTrigger>
                <AccordionContent>
                  <p>
                    {t('policies.disclaimerBody', {
                      pharmacyName: t('policies.samplePharmacyName'),
                      date: lastUpdated,
                    })}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                id="price-note"
                value="price-note"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.priceNoteHeading')}
                </AccordionTrigger>
                <AccordionContent>
                  <p>{t('policies.priceNoteBody')}</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                id="schedules"
                value="schedules"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.schedulesHeading')}
                </AccordionTrigger>
                <AccordionContent>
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
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                id="privacy"
                value="privacy"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.privacyHeading')}
                </AccordionTrigger>
                <AccordionContent>
                  <p>{t('policies.privacyBody')}</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                id="grievance"
                value="grievance"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.grievanceHeading')}
                </AccordionTrigger>
                <AccordionContent>
                  <p>
                    {t('policies.grievanceBody', {
                      name: t('policies.grievanceOfficerName'),
                      designation: t('policies.grievanceOfficerDesignation'),
                      email: t('policies.grievanceOfficerEmail'),
                      phone: t('policies.grievanceOfficerPhone'),
                      address: t('policies.grievanceOfficerAddress'),
                    })}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem id="adr" value="adr" className="scroll-mt-32">
                <AccordionTrigger>{t('policies.adrHeading')}</AccordionTrigger>
                <AccordionContent>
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
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                id="accessibility"
                value="accessibility"
                className="scroll-mt-32"
              >
                <AccordionTrigger>
                  {t('policies.accessibilityHeading')}
                </AccordionTrigger>
                <AccordionContent>
                  <p>{t('policies.accessibilityBody')}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </Container>
    </PublicLayout>
  );
}
