import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicBottomBar } from '@/components/PublicBottomBar';
import { PublicLoadingState } from '@/components/PublicStatePanel';
import { SampleDataRibbon } from '@/components/SampleDataRibbon';
import { cn } from '@/lib/utils';

export interface PublicLayoutProps {
  children: ReactNode;
  branchSlug?: string;
  branchName?: string;
  showSampleRibbon?: boolean;
  isLoading?: boolean;
  className?: string;
}

export function PublicLayout({
  children,
  branchSlug,
  branchName,
  showSampleRibbon = false,
  isLoading = false,
  className,
}: PublicLayoutProps) {
  const { t } = useTranslation('public');

  return (
    <div className="flex min-h-full flex-col">
      <a
        href="#page-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        {t('nav.skipToContent')}
      </a>
      {showSampleRibbon ? <SampleDataRibbon /> : null}
      <PublicHeader branchSlug={branchSlug} branchName={branchName} />
      {branchSlug ? <PublicBottomBar branchSlug={branchSlug} /> : null}
      <div
        id="page-content"
        tabIndex={-1}
        className={cn(
          'mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-20 focus:outline-none sm:px-6 md:pb-8 lg:px-8',
          className,
        )}
      >
        {isLoading ? <PublicLoadingState /> : children}
      </div>
      <PublicFooter branchSlug={branchSlug} />
    </div>
  );
}
