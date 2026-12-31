import { Clock, FileText, MapPin, PhoneCall, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Marquee, Reveal } from '@/components/motion';
import { Container } from '@/layouts/container';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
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

function ColumnHeading({
  icon: Icon,
  children,
}: {
  icon: typeof MapPin;
  children: string;
}) {
  return (
    <h2 className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.16em] text-signal uppercase">
      <Icon className="size-3.5" aria-hidden="true" />
      <span>{children}</span>
    </h2>
  );
}

export function PublicFooter({ branchSlug }: PublicFooterProps) {
  const { t } = useTranslation('public');
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(branchSlug ?? '');
  const branch = branchSlug ? paramBranch : activeBranch;

  return (
    <footer
      role="contentinfo"
      className="border-t border-band-line bg-band text-band-fg"
    >
      <Container size="wide" className="py-14 sm:py-18">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="space-y-5 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-signal font-display text-base font-bold text-ink">
                ख
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-band-muted uppercase">
                {t('brandSubtitle')}
              </span>
            </div>
            <p className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              {t('brandName')}
            </p>
            <p className="max-w-md text-xs leading-relaxed text-band-muted">
              {t('footer.disclaimer')}
            </p>
          </Reveal>

          <Reveal delay={0.05} className="space-y-3 lg:col-span-3">
            <ColumnHeading icon={MapPin}>
              {t('footer.addressLabel')}
            </ColumnHeading>
            {branch ? (
              <address className="text-xs leading-relaxed text-band-fg/85 not-italic">
                <p>{branch.address}</p>
                <p>
                  {branch.city} – {branch.pincode}, {branch.district}, Uttar
                  Pradesh
                </p>
              </address>
            ) : (
              <p className="text-xs text-band-muted">
                {t('branchLanding.notFoundBody')}
              </p>
            )}
            {branch ? (
              <div className="flex items-start gap-2 border-t border-band-line pt-3">
                <Clock
                  className="mt-0.5 size-3.5 shrink-0 text-signal"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-band-muted uppercase">
                    {t('footer.lastUpdatedLabel')}
                  </p>
                  <p className="mt-0.5 font-mono tabular">
                    {formatDaysAgoLocalized(branch.lastUpdatedDaysAgo, t)}
                    <span className="text-band-muted">
                      {' · '}
                      {getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo)}
                    </span>
                  </p>
                </div>
              </div>
            ) : null}
          </Reveal>

          <Reveal delay={0.1} className="space-y-3 lg:col-span-3">
            <ColumnHeading icon={FileText}>
              {t('footer.licenceLabel')}
            </ColumnHeading>
            {branch ? (
              <ul className="divide-y divide-moss/15">
                {branch.licenses.map((licence) => (
                  <li
                    key={licence.licenseNumber}
                    className="flex flex-wrap items-baseline gap-x-2 py-2 first:pt-0"
                  >
                    <span className="font-mono text-xs text-band-fg tabular">
                      {licence.licenseNumber}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.12em] text-band-muted uppercase">
                      {licence.formType}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-band-muted">
                {t('branchLanding.noLicencesDisclosed')}
              </p>
            )}
          </Reveal>

          <Reveal delay={0.15} className="space-y-3 lg:col-span-2">
            <ColumnHeading icon={PhoneCall}>
              {t('footer.adrHeading')}
            </ColumnHeading>
            <a
              href="tel:18001803024"
              className="inline-flex font-mono text-base font-medium text-signal tabular underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('footer.adrHelplineNumber')}
            </a>
            <p className="text-xs leading-relaxed text-band-muted">
              {t('footer.adrDescription')}
            </p>
            {branch?.grievanceOfficer ? (
              <div className="space-y-1 border-t border-band-line pt-3">
                <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                  <ShieldAlert className="size-3.5" aria-hidden="true" />
                  <span>{t('footer.grievanceHeading')}</span>
                </p>
                <p className="text-xs text-band-fg/85">
                  {branch.grievanceOfficer.name} (
                  {branch.grievanceOfficer.designation})
                </p>
                <p className="font-mono text-[11px] text-band-muted tabular">
                  {branch.grievanceOfficer.phone} ·{' '}
                  {branch.grievanceOfficer.email}
                </p>
              </div>
            ) : null}
          </Reveal>
        </div>
      </Container>

      <div className="border-y border-band-line bg-band-2/60">
        <Marquee className="py-3">
          <div className="flex items-center gap-8 pr-8 font-mono text-[11px] tracking-[0.14em] text-band-fg/75 uppercase">
            <span>{t('footer.noOnlineSales')}</span>
            <span aria-hidden="true" className="text-signal">
              ✚
            </span>
            <span>{t('branchLanding.snapshot.disclosureOnlyTag')}</span>
            <span aria-hidden="true" className="text-signal">
              ✚
            </span>
            <span className="tabular">{t('footer.adrHelplineNumber')}</span>
            <span aria-hidden="true" className="text-signal">
              ✚
            </span>
          </div>
        </Marquee>
      </div>

      <Container
        size="wide"
        className="flex flex-col gap-4 py-6 text-xs text-band-muted sm:flex-row sm:items-center sm:justify-between"
      >
        <nav
          aria-label={t('footer.linksLabel')}
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link
            to="/"
            className="rounded-sm font-medium text-band-fg/85 underline-offset-4 transition-colors hover:text-signal hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('nav.directory')}
          </Link>
          <Link
            to="/policies"
            className="rounded-sm font-medium text-band-fg/85 underline-offset-4 transition-colors hover:text-signal hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('footer.policiesLink')}
          </Link>
          <Link
            to="/owner"
            className="rounded-sm font-medium text-band-fg underline decoration-signal/60 underline-offset-4 transition-colors hover:text-signal hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('footer.ownerLoginLink')}
          </Link>
        </nav>
        <p className="font-mono text-[10px] tracking-[0.14em] uppercase">
          {t('branchLanding.counterCheck')} · {t('nav.activeRegister')}
        </p>
      </Container>
    </footer>
  );
}
