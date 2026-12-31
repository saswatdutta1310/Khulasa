import { useState, type FormEvent } from 'react';
import { Clock, Search, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getTodayHours, isBranchOpen } from '@/lib/hours';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface BranchOpenActionsProps {
  branch: Branch;
  now?: Date;
}

export function BranchOpenActions({ branch, now }: BranchOpenActionsProps) {
  const { t } = useTranslation('public');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const open = isBranchOpen(branch, now);
  const today = getTodayHours(branch, now);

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
    const target = trimmed
      ? `/b/${branch.slug}/stock?q=${encodeURIComponent(trimmed)}`
      : `/b/${branch.slug}/stock`;
    navigate(target);
  }

  return (
    <section
      aria-label={t('branchLanding.openNow')}
      className="space-y-4 border-b border-border pb-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-semibold',
            open
              ? 'border-primary/40 bg-accent text-accent-foreground'
              : 'border-border bg-secondary text-secondary-foreground',
          )}
        >
          <span
            className={cn(
              'size-2 rounded-full',
              open ? 'bg-primary' : 'bg-muted-foreground',
            )}
            aria-hidden="true"
          />
          {open ? t('branchLanding.openNow') : t('branchLanding.closedNow')}
        </span>

        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
          <Clock className="size-3.5" aria-hidden="true" />
          {hoursText}
        </span>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label={t('branchLanding.searchMedicines')}
        className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center sm:p-4"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('branchLanding.searchPlaceholder')}
            aria-label={t('branchLanding.searchMedicines')}
            className="h-12 pl-11 text-base"
          />
        </div>
        <Button type="submit" size="lg" className="h-12 px-6">
          {t('branchLanding.searchButton')}
        </Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild size="lg" variant="secondary" className="w-full">
          <Link to={`/b/${branch.slug}/stock`}>
            <Search className="size-4" aria-hidden="true" />
            {t('branchLanding.searchMedicines')}
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link to={`/b/${branch.slug}/licence`}>
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t('branchLanding.verifyLicence')}
          </Link>
        </Button>
      </div>
    </section>
  );
}
