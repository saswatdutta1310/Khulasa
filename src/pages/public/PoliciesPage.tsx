import { useTranslation } from 'react-i18next';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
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
      <div className="space-y-6">
        <header className="space-y-2 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('policies.heading')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('policies.subtitle')}
          </p>
          <nav
            aria-label={t('policies.tocLabel')}
            className="flex flex-wrap gap-2 pt-2"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </header>

        <section id="disclaimer" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.disclaimerHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {t('policies.disclaimerBody', {
                pharmacyName: t('policies.samplePharmacyName'),
                date: lastUpdated,
              })}
            </CardContent>
          </Card>
        </section>

        <section id="price-note" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.priceNoteHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {t('policies.priceNoteBody')}
            </CardContent>
          </Card>
        </section>

        <section id="schedules" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.schedulesHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              <div className="space-y-2 px-5 py-4">
                <ScheduleBadge schedule="H" />
                <p className="text-sm leading-relaxed text-foreground">
                  {t('policies.scheduleHBody')}
                </p>
              </div>
              <div className="space-y-2 px-5 py-4">
                <ScheduleBadge schedule="H1" />
                <p className="text-sm leading-relaxed text-foreground">
                  {t('policies.scheduleH1Body')}
                </p>
              </div>
              <div className="space-y-2 px-5 py-4">
                <ScheduleBadge schedule="X" />
                <p className="text-sm leading-relaxed text-foreground">
                  {t('policies.scheduleXBody')}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="privacy" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.privacyHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {t('policies.privacyBody')}
            </CardContent>
          </Card>
        </section>

        <section id="grievance" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.grievanceHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {t('policies.grievanceBody', {
                name: t('policies.grievanceOfficerName'),
                designation: t('policies.grievanceOfficerDesignation'),
                email: t('policies.grievanceOfficerEmail'),
                phone: t('policies.grievanceOfficerPhone'),
                address: t('policies.grievanceOfficerAddress'),
              })}
            </CardContent>
          </Card>
        </section>

        <section id="adr" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.adrHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 pt-4 md:grid-cols-[1fr_auto] md:items-center">
              <p className="text-sm leading-relaxed text-foreground">
                {t('policies.adrBody')}
              </p>
              <div
                role="img"
                aria-label={t('policies.pvpiQrSlotTitle')}
                className="flex min-h-32 w-full flex-col items-center justify-center rounded-md border border-dashed border-border bg-secondary/50 p-4 text-center md:w-56"
              >
                <p className="text-xs font-semibold text-foreground">
                  {t('policies.pvpiQrSlotTitle')}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('policies.pvpiQrSlotBody')}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="accessibility" className="scroll-mt-6">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">
                {t('policies.accessibilityHeading')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-foreground">
              {t('policies.accessibilityBody')}
            </CardContent>
          </Card>
        </section>
      </div>
    </PublicLayout>
  );
}
