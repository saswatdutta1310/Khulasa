import { FileBadge2, Home, Info, Phone, Pill, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { useBranch } from '@/hooks/useBranch';
import { cn } from '@/lib/utils';

interface PublicBottomBarProps {
  branchSlug: string;
}

const bottomLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-sm px-0.5 py-1.5 text-[11px] leading-tight font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    isActive
      ? 'font-semibold text-primary'
      : 'text-muted-foreground hover:text-foreground',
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
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 md:hidden"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-6 gap-x-0.5 px-1 py-1">
        <NavLink to={`/b/${branchSlug}`} end className={bottomLinkClass}>
          <Home className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.home')}</span>
        </NavLink>
        <NavLink to={`/b/${branchSlug}/stock`} className={bottomLinkClass}>
          <Pill className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.medicines')}</span>
        </NavLink>
        <NavLink to={`/b/${branchSlug}/licence`} className={bottomLinkClass}>
          <FileBadge2 className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.licence')}</span>
        </NavLink>
        <NavLink to={`/b/${branchSlug}/pharmacist`} className={bottomLinkClass}>
          <UserCheck className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.pharmacist')}</span>
        </NavLink>
        <NavLink to={`/b/${branchSlug}/about`} className={bottomLinkClass}>
          <Info className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.about')}</span>
        </NavLink>
        <NavLink to={`/b/${branchSlug}/contact`} className={bottomLinkClass}>
          <Phone className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.contact')}</span>
        </NavLink>
      </div>
    </nav>
  );
}
