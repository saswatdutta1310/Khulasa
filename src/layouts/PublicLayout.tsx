import type { ReactNode } from 'react';
import { PublicHeader } from '@/components/PublicHeader';
import { cn } from '@/lib/utils';

export interface PublicLayoutProps {
  children: ReactNode;
  branchSlug?: string;
  branchName?: string;
  className?: string;
}

export function PublicLayout({
  children,
  branchSlug,
  branchName,
  className,
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-full flex-col">
      <PublicHeader branchSlug={branchSlug} branchName={branchName} />
      <div
        className={cn(
          'mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8',
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
