import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { useBranch } from '@/hooks/useBranch';
import { cn } from '@/lib/utils';

interface PublicBottomBarProps {
  branchSlug: string;
}

const bottomLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex flex-col items-center gap-1 px-2 py-1.5 text-xs font-medium transition-colors',
    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
  );

export function PublicBottomBar({ branchSlug }: PublicBottomBarProps) {
  const { t } = useTranslation('public');
  const branch = useBranch(branchSlug);

  if (!branch) {
    return null;
  }

  return (
    <nav
      role="navigation"
      aria-label={t('nav.mobileBottomLabel')}
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 md:hidden"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-6 gap-x-2 px-2 py-1.5">
        <NavLink to={`/b/${branchSlug}`} end className={bottomLinkClass}>
          {t('nav.home')}
        </NavLink>
        <NavLink to={`/b/${branchSlug}/stock`} className={bottomLinkClass}>
          {t('nav.medicines')}
        </NavLink>
        <NavLink to={`/b/${branchSlug}/licence`} className={bottomLinkClass}>
          {t('nav.licence')}
        </NavLink>
        <NavLink to={`/b/${branchSlug}/pharmacist`} className={bottomLinkClass}>
          {t('nav.pharmacist')}
        </NavLink>
        <NavLink to={`/b/${branchSlug}/about`} className={bottomLinkClass}>
          {t('nav.about')}
        </NavLink>
        <NavLink to={`/b/${branchSlug}/contact`} className={bottomLinkClass}>
          {t('nav.contact')}
        </NavLink>
      </div>
    </nav>
  );
}
