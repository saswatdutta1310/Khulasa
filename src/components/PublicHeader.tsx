import type { ReactNode } from 'react';
import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useBranch } from '@/hooks/useBranch';
import { cn } from '@/lib/utils';

export interface PublicHeaderProps {
  branchSlug?: string;
  branchName?: string;
  actions?: ReactNode;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex shrink-0 items-center rounded-sm border-b-2 px-1 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    isActive
      ? 'border-primary text-primary'
      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
  );

export function PublicHeader({
  branchSlug,
  branchName,
  actions,
}: PublicHeaderProps) {
  const { i18n, t } = useTranslation('public');
  const branch = useBranch(branchSlug ?? '');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const resolvedBranchName =
    branchName ??
    (branch ? (isHindi ? branch.nameHi : branch.name) : branchSlug);

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={branchSlug ? `/b/${branchSlug}` : '/'}
            className="group flex min-w-0 items-center gap-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary">
              <ClipboardList className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-base leading-tight font-semibold tracking-tight break-words sm:text-lg">
                {branchSlug ? resolvedBranchName : t('brandName')}
              </span>
              <span className="text-xs break-words text-muted-foreground">
                {branchSlug
                  ? `${t('brandName')} · ${t('brandSubtitle')}`
                  : t('brandSubtitle')}
              </span>
            </span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {!branchSlug ? (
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
          ) : (
            <Link
              to="/"
              className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('nav.directory')}
            </Link>
          )}
          <div className="flex items-center gap-3">
            {actions}
            <LanguageToggle />
          </div>
        </div>
      </div>

      {branchSlug ? (
        <div className="hidden border-t border-border bg-background md:block">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-x-6 px-4 sm:px-6 lg:px-8">
            <nav
              aria-label={t('nav.branchLabel')}
              className="-mb-px flex flex-wrap items-center gap-x-4 gap-y-0.5 sm:gap-x-5"
            >
              <NavLink to={`/b/${branchSlug}`} end className={navLinkClass}>
                {t('nav.home')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/stock`} className={navLinkClass}>
                {t('nav.medicines')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/licence`} className={navLinkClass}>
                {t('nav.licence')}
              </NavLink>
              <NavLink
                to={`/b/${branchSlug}/pharmacist`}
                className={navLinkClass}
              >
                {t('nav.pharmacist')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/about`} className={navLinkClass}>
                {t('nav.about')}
              </NavLink>
              <NavLink to={`/b/${branchSlug}/contact`} className={navLinkClass}>
                {t('nav.contact')}
              </NavLink>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
