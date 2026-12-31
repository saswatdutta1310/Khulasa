import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { useActiveBranch } from '@/hooks/useBranch';
import { cn } from '@/lib/utils';

const MAX_RESULTS = 7;

export interface SearchPaletteProps {
  className?: string;
}

/**
 * Register search. The results are ordinary links with real focus, so the
 * arrow keys move focus rather than faking an active descendant — every
 * result stays reachable by keyboard, touch and screen reader alike.
 */
export function SearchPalette({ className }: SearchPaletteProps) {
  const { t } = useTranslation('public');
  const { branch } = useActiveBranch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? branch.stock.filter(
        (item) =>
          item.brandName.toLowerCase().includes(trimmed) ||
          item.genericName.toLowerCase().includes(trimmed),
      )
    : [];
  const results = matches.slice(0, MAX_RESULTS);
  const registerHref = trimmed
    ? `/medicines?q=${encodeURIComponent(query.trim())}`
    : '/medicines';

  function focusResult(index: number) {
    const items = listRef.current?.querySelectorAll<HTMLAnchorElement>('a');
    if (!items || items.length === 0) {
      return;
    }
    const bounded = Math.max(0, Math.min(index, items.length - 1));
    items[bounded]?.focus();
  }

  function handleListKeys(event: ReactKeyboardEvent<HTMLUListElement>) {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [],
    );
    const current = items.indexOf(document.activeElement as HTMLAnchorElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusResult(current + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (current <= 0) {
        inputRef.current?.focus();
        return;
      }
      focusResult(current - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusResult(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusResult(items.length - 1);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('nav.quickSearch')}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-rule-strong bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          className,
        )}
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline">{t('searchPalette.trigger')}</span>
        <kbd
          aria-hidden="true"
          className="ms-1 hidden items-center gap-0.5 rounded-md border border-rule bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground lg:inline-flex"
        >
          <CornerDownLeft className="size-2.5" />K
        </kbd>
      </button>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-band/45 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            data-slot="search-palette"
            className="fixed top-[12vh] left-1/2 z-50 flex w-[min(94vw,40rem)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl glass-strong data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <DialogPrimitive.Title className="sr-only">
              {t('nav.quickSearch')}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              {t('searchPalette.hint')}
            </DialogPrimitive.Description>

            <div className="flex items-center gap-3 border-b border-rule px-5 py-4">
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    focusResult(0);
                  }
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    navigate(registerHref);
                    setOpen(false);
                  }
                }}
                placeholder={t('searchPalette.hint')}
                aria-label={t('searchPalette.hint')}
                className="h-8 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {trimmed.length === 0 ? (
                <p className="px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  {t('searchPalette.resultsHeading')}
                </p>
              ) : results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  {t('searchPalette.noResults', { query: query.trim() })}
                </p>
              ) : (
                <ul
                  ref={listRef}
                  onKeyDown={handleListKeys}
                  className="space-y-1"
                >
                  {results.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/medicines/${item.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span className="min-w-0 space-y-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold">
                              {item.brandName}
                            </span>
                            <ScheduleBadge schedule={item.schedule} />
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.genericName} · {item.strength}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-sm tabular">
                          ₹{item.mrpInr.toFixed(2)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {trimmed.length > 0 ? (
                <Link
                  to={registerHref}
                  onClick={() => setOpen(false)}
                  className="mt-1 flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-leaf transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span>{t('searchPalette.viewAll')}</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
