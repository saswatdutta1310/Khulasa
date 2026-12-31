import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { getFreshnessStatus, getIstDateFromDaysAgo } from '@/lib/freshness';
import type { FreshnessStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface DateStampProps {
  daysAgo: number;
  date?: string;
  size?: 'sm' | 'md';
  className?: string;
}

const STATUS_STYLES: Record<FreshnessStatus, string> = {
  current: 'border-primary text-primary',
  due: 'border-due text-due-foreground dark:text-due',
  overdue: 'border-overdue text-overdue',
};

const SIZE_STYLES = {
  sm: {
    outer: 'size-20',
    inner: 'px-1.5 py-1',
    top: 'text-[8px]',
    date: 'text-[10px]',
    bottom: 'text-[8px]',
  },
  md: {
    outer: 'size-24',
    inner: 'px-2 py-1.5',
    top: 'text-[9px]',
    date: 'text-[11px]',
    bottom: 'text-[9px]',
  },
} as const;

export function DateStamp({
  daysAgo,
  date,
  size = 'md',
  className,
}: DateStampProps) {
  const { t } = useTranslation('public');
  const shouldReduceMotion = useReducedMotion();

  const status = getFreshnessStatus(daysAgo);
  const displayDate = date ?? getIstDateFromDaysAgo(daysAgo);
  const statusLabel = t(`dateStamp.status.${status}`);
  const sizeTokens = SIZE_STYLES[size];

  return (
    <motion.div
      role="img"
      aria-label={t('dateStamp.ariaLabel', {
        date: displayDate,
        status: statusLabel,
      })}
      data-status={status}
      data-reduced-motion={shouldReduceMotion ? 'true' : 'false'}
      initial={shouldReduceMotion ? false : { scale: 1.18, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 420, damping: 24, mass: 0.8 }
      }
      className={cn(
        'relative inline-flex shrink-0 -rotate-3 items-center justify-center rounded-full border-2 bg-card p-1 select-none',
        sizeTokens.outer,
        STATUS_STYLES[status],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 animate-seal rounded-full border border-dashed border-current/30 motion-reduce:animate-none"
      />
      <div
        className={cn(
          'flex size-full flex-col items-center justify-center rounded-full border border-current/50 text-center',
          sizeTokens.inner,
        )}
      >
        <span
          className={cn(
            'leading-none font-semibold tracking-widest uppercase',
            sizeTokens.top,
          )}
        >
          {t('dateStamp.updated')}
        </span>
        <span
          className={cn(
            'my-1 border-y border-current/35 px-1 py-0.5 font-mono leading-none font-semibold tracking-tight tabular',
            sizeTokens.date,
          )}
        >
          {displayDate}
        </span>
        <span
          className={cn(
            'leading-none font-semibold tracking-wider uppercase',
            sizeTokens.bottom,
          )}
        >
          {statusLabel}
        </span>
      </div>
    </motion.div>
  );
}
