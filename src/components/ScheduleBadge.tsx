import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { DrugSchedule } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface ScheduleBadgeProps {
  schedule: DrugSchedule;
  showDescription?: boolean;
  className?: string;
}

const RESTRICTED_SCHEDULES = new Set<DrugSchedule>(['H', 'H1', 'X']);

export function ScheduleBadge({
  schedule,
  showDescription = false,
  className,
}: ScheduleBadgeProps) {
  const { t } = useTranslation('public');
  const isRestricted = RESTRICTED_SCHEDULES.has(schedule);
  const code = t(`schedule.${schedule}.code`);
  const label = t(`schedule.${schedule}.label`);

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Badge
        variant={isRestricted ? 'schedule' : 'outline'}
        aria-label={label}
        title={label}
        className="font-mono text-[11px] font-semibold tracking-wider uppercase tabular-nums"
      >
        {code}
      </Badge>
      {showDescription ? (
        <span className="text-xs text-muted-foreground">{label}</span>
      ) : null}
    </span>
  );
}
