import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { PublicBottomBar } from '@/components/PublicBottomBar';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicLoadingState } from '@/components/PublicStatePanel';
import { SampleDataRibbon } from '@/components/SampleDataRibbon';
import { PageTransition, ScrollProgress } from '@/components/motion';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Container } from '@/layouts/container';
import { cn } from '@/lib/utils';

export { Container };

export interface PublicLayoutProps {
  children: ReactNode;
  branchSlug?: string;
  branchName?: string;
  showSampleRibbon?: boolean;
  isLoading?: boolean;
  className?: string;
}

/** In-page anchors keep working after a client-side route change. */
function useHashScroll() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) {
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (!target) {
      return;
    }
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [hash, pathname]);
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
  const { pathname } = useLocation();
  useHashScroll();

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <div className="flex min-h-full flex-col bg-background">
          <ScrollProgress />
          <a
            href="#page-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
          >
            {t('nav.skipToContent')}
          </a>
          {showSampleRibbon ? <SampleDataRibbon /> : null}
          <PublicHeader branchSlug={branchSlug} branchName={branchName} />
          <PublicBottomBar />
          <main
            id="page-content"
            tabIndex={-1}
            className={cn('flex-1 pb-28 focus:outline-none md:pb-0', className)}
          >
            {isLoading ? (
              <Container className="py-12">
                <PublicLoadingState />
              </Container>
            ) : (
              <PageTransition routeKey={pathname}>{children}</PageTransition>
            )}
          </main>
          <PublicFooter branchSlug={branchSlug} />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
