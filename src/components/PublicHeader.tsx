import type { ReactNode } from 'react';
import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { cn } from '@/lib/utils';

export interface PublicHeaderProps {
  branchSlug?: string;
  branchName?: string;
  actions?: ReactNode;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex items-center rounded-sm border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    isActive
      ? 'border-primary text-primary'
      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
  );

export function PublicHeader({
  branchSlug,
  branchName,
  actions,
}: PublicHeaderProps) {
  const { t } = useTranslation('public');

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary">
            <ClipboardList className="size-4" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-lg leading-tight font-semibold tracking-tight">
              {t('brandName')}
            </span>
            <span className="text-xs break-words text-muted-foreground">
              {t('brandSubtitle')}
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <nav
            aria-label={t('nav.mainLabel')}
            className="flex flex-wrap items-center gap-3.5 sm:gap-5"
          >
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.directory')}
            </NavLink>
            <NavLink to="/policies" className={navLinkClass}>
              {t('nav.policies')}
            </NavLink>
          </nav>
          <div className="flex items-center gap-3">
            {actions}
            <LanguageToggle />
          </div>
        </div>
      </div>

      {branchSlug ? (
        <div className="border-t border-border bg-background">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-wrap items-center gap-2 py-2 text-xs text-muted-foreground">
              <span className="shrink-0 font-medium tracking-wider uppercase">
                {t('nav.activeRegister')}
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-medium break-words text-foreground">
                {branchName ?? branchSlug}
              </span>
            </div>
            <nav
              aria-label={t('nav.branchLabel')}
              className="-mb-px flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5"
            >
              <NavLink to={`/b/${branchSlug}`} end className={navLinkClass}>
                {t('nav.overview')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/stock`} className={navLinkClass}>
                {t('nav.stock')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/proof`} className={navLinkClass}>
                {t('nav.proof')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/check`} className={navLinkClass}>
                {t('nav.check')}
              </NavLink>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
