import type { ReactNode } from 'react';
import { Inbox, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export interface PublicLoadingStateProps {
  label?: string;
  className?: string;
}

export function PublicLoadingState({
  label,
  className,
}: PublicLoadingStateProps) {
  const { t } = useTranslation('public');
  const message = label ?? t('loadingState');

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'space-y-5 rounded-2xl border border-rule bg-card p-6',
        className,
      )}
    >
      <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase">
        <Loader2
          className="size-4 animate-spin text-leaf motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
      <div className="space-y-3" aria-hidden="true">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-full animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export interface PublicEmptyStateProps {
  message: string;
  action?: ReactNode;
  className?: string;
}

export function PublicEmptyState({
  message,
  action,
  className,
}: PublicEmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-rule-strong bg-card px-5 py-10 text-center',
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-muted">
        <Inbox className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
