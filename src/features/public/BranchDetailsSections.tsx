import { CheckCircle2, Clock, Info, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion';
import type { Branch } from '@/lib/types';

export interface BranchDetailsSectionsProps {
  branch: Branch;
}

export function BranchDetailsSections({ branch }: BranchDetailsSectionsProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const services = isHindi
    ? (branch.servicesHi ?? branch.services ?? [])
    : (branch.services ?? []);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      {services.length > 0 ? (
        <Reveal className="rounded-3xl border border-rule bg-card p-6 shadow-card sm:p-8">
          <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {t('branchLanding.servicesHeading')}
          </h2>
          <ul className="mt-5 space-y-3">
            {services.map((service) => (
              <li key={service} className="flex items-start gap-3 text-sm">
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-signal"
                  aria-hidden="true"
                />
                <span>{service}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      <Reveal
        delay={0.05}
        className="rounded-3xl border border-rule bg-card p-6 shadow-card sm:p-8"
      >
        <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
          <Clock className="size-3.5" aria-hidden="true" />
          {t('branchLanding.hoursLocationHeading')}
        </h2>

        <div className="mt-5 space-y-3">
          <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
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

        <div className="mt-6 space-y-3 border-t border-rule pt-5">
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            <MapPin className="size-3.5 text-leaf" aria-hidden="true" />
            {t('branchLanding.locationLabel')}
          </p>
          <address className="text-sm leading-relaxed not-italic">
            <p>{branch.address}</p>
            <p>
              {branch.city} –{' '}
              <span className="font-mono tabular">{branch.pincode}</span>,{' '}
              {branch.district}, Uttar Pradesh
            </p>
          </address>

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs">
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 rounded-sm font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Info className="size-3.5" aria-hidden="true" />
              {t('branchLanding.aboutBranchLink')}
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-sm font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {t('branchLanding.contactHoursLink')}
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
