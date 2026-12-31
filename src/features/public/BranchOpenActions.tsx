import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Clock, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getTodayHours, isBranchOpen } from '@/lib/hours';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface BranchOpenActionsProps {
  branch: Branch;
  now?: Date;
  variant?: 'default' | 'hero';
}

export function BranchOpenActions({
  branch,
  now,
  variant = 'default',
}: BranchOpenActionsProps) {
  const { t } = useTranslation('public');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const open = isBranchOpen(branch, now);
  const today = getTodayHours(branch, now);
  const isHero = variant === 'hero';

  let hoursText = t('branchLanding.closedToday');
  if (branch.is24Hours) {
    hoursText = t('branchLanding.open24Hours');
  } else if (today && !today.closed) {
    hoursText = t('branchLanding.todayHours', {
      open: today.open,
      close: today.close,
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(
      trimmed ? `/medicines?q=${encodeURIComponent(trimmed)}` : '/medicines',
    );
  }

  return (
    <section
      aria-label={t('branchLanding.openNow')}
      className={cn('space-y-6', isHero ? '' : 'border-b border-rule pb-6')}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] tracking-[0.08em] uppercase',
            isHero
              ? 'border-signal/40 text-signal'
              : 'border-leaf/40 text-leaf',
          )}
        >
          <span className="relative flex size-2 items-center justify-center">
            <span
              className={cn(
                'absolute inline-flex size-2 rounded-full',
                open ? 'animate-pulse-ring bg-signal' : 'bg-moss',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'relative inline-flex size-1.5 rounded-full',
                open ? 'bg-signal' : 'bg-moss',
              )}
              aria-hidden="true"
            />
          </span>
          {open ? t('branchLanding.openNow') : t('branchLanding.closedNow')}
        </span>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-mono text-xs tabular',
            isHero ? 'text-band-fg/70' : 'text-muted-foreground',
          )}
        >
          <Clock className="size-3.5" aria-hidden="true" />
          {hoursText}
        </span>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label={t('branchLanding.searchMedicines')}
        className={cn(
          'flex items-stretch gap-1.5 p-1.5 transition-shadow duration-200 focus-within:shadow-raise',
          isHero
            ? 'rounded-full border border-band-line bg-card shadow-card'
            : 'rounded-full border border-rule bg-card',
        )}
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('branchLanding.searchPlaceholder')}
            aria-label={t('branchLanding.searchMedicines')}
            className="h-12 w-full min-w-0 bg-transparent pr-3 pl-11 text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Button type="submit" size="lg" variant="signal" className="h-12">
          {t('branchLanding.searchButton')}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          asChild
          size="lg"
          className={cn(
            'h-11 px-5',
            isHero
              ? 'bg-paper text-ink hover:bg-paper/90'
              : 'bg-band text-band-fg',
          )}
        >
          <Link to="/medicines">
            <Search className="size-4" aria-hidden="true" />
            {t('branchLanding.searchMedicines')}
          </Link>
        </Button>
        {isHero ? (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 border-band-line-strong bg-transparent px-5 text-band-fg hover:border-band-fg hover:bg-band-fg hover:text-band"
          >
            <a href="#licence-pharmacist">
              {t('branchLanding.verifyLicenceAndPharmacist')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
