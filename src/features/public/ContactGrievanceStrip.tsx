import { AlertCircle, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion';
import { Container } from '@/layouts/container';

export interface ContactGrievanceStripProps {
  branchSlug?: string;
  phone: string;
}

export function ContactGrievanceStrip({ phone }: ContactGrievanceStripProps) {
  const { t } = useTranslation('public');

  return (
    <section
      aria-label={t('branchLanding.enquiryHeading')}
      className="border-y border-band/10 bg-signal text-ink"
    >
      <Container
        size="wide"
        className="grid gap-10 py-12 sm:py-14 lg:grid-cols-2"
      >
        <Reveal className="space-y-4">
          <p className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.16em] uppercase">
            <Phone className="size-3.5" aria-hidden="true" />
            <span>{t('branchLanding.enquiryHeading')}</span>
            <span className="rounded-md border border-ink/25 px-2 py-0.5">
              {t('branchLanding.notForOrders')}
            </span>
          </p>
          <a
            href={`tel:${phone}`}
            className="block display-md tabular transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-band"
          >
            {phone}
          </a>
          <p className="max-w-md text-sm leading-relaxed text-band/75">
            {t('contactPage.noFormNote')}
          </p>
        </Reveal>

        <Reveal
          delay={0.06}
          className="space-y-4 border-t border-ink/15 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
        >
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
            <AlertCircle className="size-3.5" aria-hidden="true" />
            {t('branchLanding.grievanceHeading')}
          </p>
          <div className="flex flex-col items-start gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center rounded-full bg-band px-5 py-2.5 text-sm font-medium text-band-fg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-band"
            >
              {t('branchLanding.reportGrievance')}
            </Link>
            <Link
              to="/policies"
              className="text-sm font-medium text-ink underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-band"
            >
              {t('branchLanding.grievancePolicy')}
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
