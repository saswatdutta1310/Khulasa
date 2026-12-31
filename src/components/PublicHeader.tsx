import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Cross, Menu, Phone, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SearchPalette } from '@/components/SearchPalette';
import { useScrolled } from '@/components/motion-hooks';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { cn } from '@/lib/utils';

export interface PublicHeaderProps {
  branchSlug?: string;
  branchName?: string;
  actions?: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', end: true, labelKey: 'nav.home' },
  { to: '/medicines', end: false, labelKey: 'nav.medicines' },
  { to: '/about', end: false, labelKey: 'nav.about' },
  { to: '/contact', end: false, labelKey: 'nav.contact' },
] as const;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative inline-flex shrink-0 items-center rounded-full px-3.5 py-2 text-sm font-medium tracking-tight whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:rounded-full after:bg-signal after:transition-transform after:duration-300 hover:after:scale-x-100 motion-reduce:after:transition-none',
    isActive
      ? 'text-ink after:scale-x-100'
      : 'text-muted-foreground hover:text-ink',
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
  const scrolled = useScrolled(16);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // The register page carries its own full search, so the header stays quiet there.
  const showSearch = !pathname.startsWith('/medicines');

  return (
    <header
      role="banner"
      className={cn(
        'sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300',
        scrolled
          ? 'border-rule bg-[var(--glass-surface)] shadow-[var(--glass-sheen)] backdrop-blur-xl backdrop-saturate-150'
          : 'border-transparent bg-background',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[88rem] items-center gap-3 px-4 sm:px-6 lg:h-20 lg:gap-6 lg:px-8">
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-band text-signal transition-transform duration-200 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100">
            <Cross className="size-4.5" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[0.95rem] leading-tight font-bold tracking-tight sm:text-base">
              {resolvedBranchName}
            </span>
            <span className="truncate font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              {t('brandName')} · {branch.city}
            </span>
          </span>
        </Link>

        <nav
          aria-label={t('nav.mainLabel')}
          className="ml-auto hidden items-center gap-0.5 md:flex"
        >
          {NAV_ITEMS.map(({ to, end, labelKey }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              {t(labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5 md:ml-3">
          {actions}
          {showSearch ? <SearchPalette /> : null}
          <Link
            to="/#licence-pharmacist"
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:border-ink hover:bg-ink hover:text-primary-foreground xl:inline-flex"
          >
            {t('branchLanding.verifyLicence')}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          <LanguageToggle />

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label={menuOpen ? t('nav.closeMenu') : t('nav.menu')}
                className="inline-flex size-10 items-center justify-center rounded-full border border-rule-strong text-foreground transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
              >
                {menuOpen ? (
                  <X className="size-4" aria-hidden="true" />
                ) : (
                  <Menu className="size-4" aria-hidden="true" />
                )}
              </button>
            </SheetTrigger>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>{t('nav.mobilePanelLabel')}</SheetTitle>
                <SheetDescription>
                  {t('brandSubtitle')} · {branch.city}
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label={t('nav.mobilePanelLabel')}
                className="flex flex-col gap-1"
              >
                {NAV_ITEMS.map(({ to, end, labelKey }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-bold tracking-tight transition-colors',
                        isActive
                          ? 'bg-band text-band-fg'
                          : 'text-foreground hover:bg-accent',
                      )
                    }
                  >
                    {t(labelKey)}
                    <ArrowUpRight
                      className="size-4 opacity-60"
                      aria-hidden="true"
                    />
                  </NavLink>
                ))}
              </nav>

              <Separator />

              <a
                href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 rounded-2xl border border-rule px-4 py-3.5 text-sm"
              >
                <Phone className="size-4 text-leaf" aria-hidden="true" />
                <span className="font-mono tabular">{branch.phone}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {t('branchLanding.notForOrders')}
                </span>
              </a>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
