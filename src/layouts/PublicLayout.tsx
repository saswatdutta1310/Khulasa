import type { ReactNode } from 'react';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicHeader } from '@/components/PublicHeader';
import { SampleDataRibbon } from '@/components/SampleDataRibbon';
import { cn } from '@/lib/utils';

export interface PublicLayoutProps {
  children: ReactNode;
  branchSlug?: string;
  branchName?: string;
  showSampleRibbon?: boolean;
  className?: string;
}

export function PublicLayout({
  children,
  branchSlug,
  branchName,
  showSampleRibbon = false,
  className,
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-full flex-col">
      {showSampleRibbon ? <SampleDataRibbon /> : null}
      <PublicHeader branchSlug={branchSlug} branchName={branchName} />
      <div
        className={cn(
          'mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8',
          className,
        )}
      >
        {children}
      </div>
      <PublicFooter branchSlug={branchSlug} />
    </div>
  );
}
