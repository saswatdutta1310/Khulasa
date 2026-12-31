import { AlertCircle, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

export interface ContactGrievanceStripProps {
  branchSlug: string;
  phone: string;
}

export function ContactGrievanceStrip({
  branchSlug,
  phone,
}: ContactGrievanceStripProps) {
  const { t } = useTranslation('public');

  return (
    <section
      aria-label={t('branchLanding.enquiryHeading')}
      className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <Phone className="size-3.5 text-primary" aria-hidden="true" />
            {t('branchLanding.enquiryHeading')}
          </span>
          <Badge variant="secondary">{t('branchLanding.notForOrders')}</Badge>
        </div>
        <p className="font-mono text-sm font-medium text-foreground tabular-nums">
          <a
            href={`tel:${phone}`}
            className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {phone}
          </a>
        </p>
      </div>

      <div className="space-y-2 border-t border-border pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          <AlertCircle className="size-3.5 text-primary" aria-hidden="true" />
          {t('branchLanding.grievanceHeading')}
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <Link
            to={`/b/${branchSlug}/check`}
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('branchLanding.counterCheck')}
          </Link>
          <Link
            to={`/b/${branchSlug}/report`}
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('branchLanding.reportGrievance')}
          </Link>
          <Link
            to="/policies"
            className="rounded-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('branchLanding.grievancePolicy')}
          </Link>
        </div>
      </div>
    </section>
  );
}
