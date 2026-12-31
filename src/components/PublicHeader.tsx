import type { ReactNode } from 'react';
import { Cross } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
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
  const { branch: activeBranch } = useActiveBranch();
  const explicitBranch = useBranch(branchSlug ?? '');
  const branch = explicitBranch ?? activeBranch;
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const resolvedBranchName =
    branchName ?? (isHindi ? branch.nameHi : branch.name);

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <Cross className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-base leading-tight font-semibold tracking-tight break-words sm:text-lg">
                {resolvedBranchName}
              </span>
              <span className="text-xs break-words text-muted-foreground">
                {branch.city}, {branch.district}
              </span>
            </span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <nav
            aria-label={t('nav.mainLabel')}
            className="hidden items-center gap-x-5 md:flex"
          >
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/medicines" className={navLinkClass}>
              {t('nav.medicines')}
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              {t('nav.about')}
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              {t('nav.contact')}
            </NavLink>
          </nav>
          <div className="flex items-center gap-3">
            {actions}
            <LanguageToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
