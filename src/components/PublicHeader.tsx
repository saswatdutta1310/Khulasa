import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Cross, Menu, Phone, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useScrolled } from '@/components/motion-hooks';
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
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Tied to the route, so navigating away closes the panel without an effect.
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpenPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function submitQuickSearch() {
    const trimmed = query.trim();
    navigate(
      trimmed ? `/medicines?q=${encodeURIComponent(trimmed)}` : '/medicines',
    );
  }

  // The register page carries its own full search, so the header keeps quiet there.
  const showQuickSearch = !pathname.startsWith('/medicines');

  const brandMark = (
    <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-band text-signal transition-transform duration-200 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100">
      <Cross className="size-4.5" aria-hidden="true" />
    </span>
  );

  return (
    <header
      role="banner"
      className={cn(
        'sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300',
        scrolled
          ? 'border-rule bg-paper/85 shadow-[0_1px_0_rgb(10_33_26/0.06)] backdrop-blur-xl'
          : 'border-transparent bg-paper',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[88rem] items-center gap-3 px-4 sm:px-6 lg:h-20 lg:gap-6 lg:px-8">
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {brandMark}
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

        {showQuickSearch ? (
          <div
            role="search"
            aria-label={t('nav.quickSearch')}
            className="ml-2 hidden items-center gap-1 rounded-full border border-rule bg-card p-1 pl-3 focus-within:border-ink xl:flex"
          >
            <Search
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  submitQuickSearch();
                }
              }}
              placeholder={t('nav.quickSearchPlaceholder')}
              aria-label={t('nav.quickSearch')}
              className="w-44 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground xl:w-52"
            />
            <button
              type="button"
              onClick={submitQuickSearch}
              aria-label={t('nav.quickSearch')}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-band text-band-fg transition-colors hover:bg-band-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Search className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-2.5 md:ml-0">
          {actions}
          <Link
            to="/#licence-pharmacist"
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:border-ink hover:bg-ink hover:text-primary-foreground xl:inline-flex"
          >
            {t('branchLanding.verifyLicence')}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setMenuOpenPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="register-menu"
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.menu')}
            className="inline-flex size-10 items-center justify-center rounded-full border border-rule-strong text-foreground transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
          >
            {menuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen ? (
          <motion.nav
            key="register-menu"
            id="register-menu"
            aria-label={t('nav.mobilePanelLabel')}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-rule bg-band text-band-fg md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4 sm:px-6">
              {NAV_ITEMS.map(({ to, end, labelKey }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-xl px-3 py-3 font-display text-xl font-bold tracking-tight transition-colors',
                      isActive
                        ? 'bg-band-2 text-signal'
                        : 'text-band-fg hover:bg-band-2',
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
              <a
                href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                className="mt-2 flex items-center gap-2 rounded-xl border border-band-line-strong px-3 py-3 text-sm"
              >
                <Phone className="size-4 text-signal" aria-hidden="true" />
                <span className="font-mono tabular">{branch.phone}</span>
                <span className="ml-auto text-xs text-band-muted">
                  {t('branchLanding.notForOrders')}
                </span>
              </a>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
