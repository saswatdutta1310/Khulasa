import { Clock, Search, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getTodayHours, isBranchOpen } from '@/lib/hours';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface BranchOpenActionsProps {
  branch: Branch;
  now?: Date;
}

export function BranchOpenActions({ branch, now }: BranchOpenActionsProps) {
  const { t } = useTranslation('public');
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

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild size="lg" className="w-full">
          <Link to={`/b/${branch.slug}/stock`}>
            <Search className="size-4" aria-hidden="true" />
            {t('branchLanding.searchMedicines')}
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link to={`/b/${branch.slug}/proof`}>
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t('branchLanding.verifyLicence')}
          </Link>
        </Button>
      </div>
    </section>
  );
}
