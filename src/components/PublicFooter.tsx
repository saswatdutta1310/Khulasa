import { MapPin, FileText, Clock, PhoneCall, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useBranch } from '@/hooks/useBranch';
import { getIstDateFromDaysAgo } from '@/lib/freshness';

interface PublicFooterProps {
  branchSlug?: string;
}

function formatDaysAgoLocalized(
  daysAgo: number,
  t: ReturnType<typeof useTranslation>['t'],
): string {
  if (!Number.isFinite(daysAgo) || daysAgo < 0) {
    return '—';
  }
  if (daysAgo === 0) {
    return t('time.today');
  }
  if (daysAgo === 1) {
    return `1 ${t('time.day')} ${t('time.ago')}`;
  }
  if (daysAgo < 7) {
    return `${daysAgo} ${t('time.days')} ${t('time.ago')}`;
  }
  const weeks = Math.floor(daysAgo / 7);
  if (weeks === 1) {
    return `1 ${t('time.week')} ${t('time.ago')}`;
  }
  if (weeks < 4) {
    return `${weeks} ${t('time.weeks')} ${t('time.ago')}`;
  }
  const months = Math.floor(daysAgo / 30);
  if (months === 1) {
    return `1 ${t('time.month')} ${t('time.ago')}`;
  }
  return `${months} ${t('time.months')} ${t('time.ago')}`;
}

export function PublicFooter({ branchSlug }: PublicFooterProps) {
  const { t } = useTranslation('public');
  const branch = useBranch(branchSlug ?? '');

  return (
    <footer
      className="border-t border-border bg-card text-sm text-muted-foreground"
      role="contentinfo"
    >
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-semibold text-foreground">
              {t('brandName')}
            </span>
            <span className="text-xs break-words text-muted-foreground">
              {t('brandSubtitle')}
            </span>
          </div>
          <p className="max-w-prose text-xs leading-relaxed">
            {t('footer.disclaimer')}
          </p>
          <p className="text-xs font-medium text-foreground">
            {t('footer.noOnlineSales')}
          </p>
          <nav
            aria-label={t('footer.linksLabel')}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs"
          >
            <Link
              to="/"
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('nav.directory')}
            </Link>
            <Link
              to="/policies"
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('footer.policiesLink')}
            </Link>
          </nav>
        </div>

        {branch ? (
          <div className="space-y-4">
            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                <span>{t('footer.addressLabel')}</span>
              </div>
              <address className="mt-2 text-foreground not-italic">
                <p>{branch.address}</p>
                <p>
                  {branch.city} – {branch.pincode}, {branch.district}, Uttar
                  Pradesh
                </p>
              </address>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                <FileText
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>{t('footer.licenceLabel')}</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                {branch.licenses.map((licence) => (
                  <li key={licence.licenseNumber}>
                    <span className="font-mono tabular-nums">
                      {licence.licenseNumber}
                    </span>{' '}
                    <span className="text-muted-foreground">
                      ({licence.formType})
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                <Clock className="size-3.5 text-primary" aria-hidden="true" />
                <span>{t('footer.lastUpdatedLabel')}</span>
              </div>
              <p className="mt-1 font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
                {formatDaysAgoLocalized(branch.lastUpdatedDaysAgo, t)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo)}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                <span>{t('footer.addressLabel')}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {t('branchLanding.notFoundBody')}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4 lg:col-span-1 lg:row-span-2">
          <div className="rounded-md border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
              <PhoneCall className="size-3.5 text-primary" aria-hidden="true" />
              <span>{t('footer.adrHeading')}</span>
            </div>
            <p className="mt-2 font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
              <a
                href="tel:18001803024"
                className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t('footer.adrHelplineNumber')}
              </a>
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {t('footer.adrDescription')}
            </p>
            {branchSlug ? (
              <p className="mt-3 border-t border-border pt-2.5 text-xs">
                <Link
                  to={`/b/${branchSlug}/report`}
                  className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t('footer.reportAdrLink')}
                </Link>
              </p>
            ) : null}
          </div>

          {branch?.grievanceOfficer ? (
            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                <ShieldAlert
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>{t('footer.grievanceHeading')}</span>
              </div>
              <p className="mt-2 text-xs text-foreground">
                {branch.grievanceOfficer.name} (
                {branch.grievanceOfficer.designation})
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                {branch.grievanceOfficer.phone} ·{' '}
                {branch.grievanceOfficer.email}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
