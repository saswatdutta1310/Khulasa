import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface BranchSummaryProps {
  branch: Branch;
  variant?: 'default' | 'hero';
}

export function BranchSummary({
  branch,
  variant = 'default',
}: BranchSummaryProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const isHero = variant === 'hero';
  const displayName = isHindi ? branch.nameHi : branch.name;
  const displayAbout = isHindi
    ? (branch.aboutHi ?? branch.about)
    : branch.about;

  return (
    <section aria-labelledby="branch-heading" className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Badge variant={isHero ? 'signal' : 'secondary'}>
          {t(`branchLanding.type.${branch.type}`)}
        </Badge>
        <span
          className={cn(
            'font-mono text-[10px] tracking-[0.18em] uppercase',
            isHero ? 'text-band-muted' : 'text-muted-foreground',
          )}
        >
          {branch.district}, Uttar Pradesh
        </span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div className="min-w-0 flex-1 space-y-4">
          <h1
            id="branch-heading"
            className={cn(
              'display-xl break-words',
              isHero ? 'text-band-fg' : 'text-foreground',
            )}
          >
            {displayName}
          </h1>

          <p
            className={cn(
              'flex max-w-xl items-start gap-2 text-sm leading-relaxed',
              isHero ? 'text-band-fg/70' : 'text-muted-foreground',
            )}
          >
            <MapPin
              className={cn(
                'mt-0.5 size-4 shrink-0',
                isHero ? 'text-signal' : 'text-leaf',
              )}
              aria-hidden="true"
            />
            <span className="break-words">
              {branch.address}, {branch.city} –{' '}
              <span className="font-mono tabular">{branch.pincode}</span>,{' '}
              {branch.district}, Uttar Pradesh
            </span>
          </p>

          {displayAbout ? (
            <p
              className={cn(
                'max-w-2xl text-sm leading-relaxed text-pretty sm:text-[0.9375rem]',
                isHero ? 'text-band-fg/70' : 'text-muted-foreground',
              )}
            >
              {displayAbout}
            </p>
          ) : null}
        </div>

        {!isHero ? (
          <DateStamp
            daysAgo={branch.lastUpdatedDaysAgo}
            size="sm"
            className="shrink-0 sm:size-24"
          />
        ) : null}
      </div>
    </section>
  );
}
