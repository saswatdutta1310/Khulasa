import { Home, Info, Phone, Pill } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const bottomLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[11px] leading-tight font-medium tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    isActive ? 'text-signal' : 'text-band-fg/70 hover:text-band-fg',
  );

export function PublicBottomBar() {
  const { t } = useTranslation('public');

  return (
    <nav
      role="navigation"
      aria-label={t('nav.mobileBottomLabel')}
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-band-line bg-band text-band-fg md:hidden"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-4 gap-x-0.5 px-1.5 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        <NavLink to="/" end className={bottomLinkClass}>
          <Home className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.home')}</span>
        </NavLink>
        <NavLink to="/medicines" className={bottomLinkClass}>
          <Pill className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.medicines')}</span>
        </NavLink>
        <NavLink to="/about" className={bottomLinkClass}>
          <Info className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.about')}</span>
        </NavLink>
        <NavLink to="/contact" className={bottomLinkClass}>
          <Phone className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.contact')}</span>
        </NavLink>
      </div>
    </nav>
  );
}
