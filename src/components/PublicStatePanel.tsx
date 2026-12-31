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
        'space-y-4 rounded-lg border border-border bg-card p-6',
        className,
      )}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium text-foreground">
        <Loader2
          className="size-4 animate-spin text-primary motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
      <div className="space-y-2.5" aria-hidden="true">
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-muted motion-reduce:animate-none" />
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
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-4 py-8 text-center',
        className,
      )}
    >
      <Inbox className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
