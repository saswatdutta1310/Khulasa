import { ArrowUpRight, UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion';
import type { PharmacistInfo } from '@/lib/types';

export interface PharmacistCardProps {
  pharmacist: PharmacistInfo;
  branchSlug?: string;
}

export function PharmacistCard({ pharmacist }: PharmacistCardProps) {
  const { t } = useTranslation('public');

  return (
    <Reveal className="flex flex-col overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
      <div className="flex items-center gap-3 border-b border-rule px-6 py-5">
        <span className="flex size-9 items-center justify-center rounded-full bg-band text-signal">
          <UserCheck className="size-4" aria-hidden="true" />
        </span>
        <h2 className="title font-semibold">
          {t('branchLanding.pharmacistHeading')}
        </h2>
      </div>

      <div className="flex flex-1 flex-col gap-5 px-6 py-6">
        <div className="flex items-start gap-5">
          {pharmacist.photoUrl ? (
            <img
              src={pharmacist.photoUrl}
              alt={pharmacist.name}
              className="size-24 shrink-0 rounded-2xl border border-rule bg-muted object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label={t('branchLanding.portraitPlaceholder')}
              className="flex size-24 shrink-0 items-center justify-center rounded-2xl border border-dashed border-rule-strong bg-muted text-muted-foreground"
            >
              <UserRound className="size-8" aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 space-y-2">
            <p className="headline">{pharmacist.name}</p>
            <p className="text-sm text-muted-foreground">
              {pharmacist.qualification}
            </p>
            <p className="font-mono text-xs tabular">
              <span className="tracking-[0.12em] text-muted-foreground uppercase">
                {t('branchLanding.registrationLabel')}
              </span>{' '}
              <span className="text-foreground">
                {pharmacist.registrationNumber}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
            <span
              className={
                pharmacist.onDuty
                  ? 'size-1.5 rounded-full bg-leaf'
                  : 'size-1.5 rounded-full bg-moss'
              }
              aria-hidden="true"
            />
            <span
              className={
                pharmacist.onDuty ? 'text-leaf' : 'text-muted-foreground'
              }
            >
              {pharmacist.onDuty
                ? t('branchLanding.onDuty')
                : t('branchLanding.offDuty')}
            </span>
            {pharmacist.dutyHours ? (
              <span className="text-muted-foreground">
                · {pharmacist.dutyHours}
              </span>
            ) : null}
          </span>

          <Link
            to="/about"
            className="group inline-flex items-center gap-1 text-xs font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('branchLanding.viewPharmacistDetails')}
            <ArrowUpRight
              className="size-3 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}
