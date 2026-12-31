import { PhoneCall } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export interface PublicFooterProps {
  branchSlug?: string;
}

export function PublicFooter({ branchSlug }: PublicFooterProps) {
  const { t } = useTranslation('public');

  return (
    <footer className="border-t border-border bg-card text-sm text-muted-foreground">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[1.3fr_1fr] lg:px-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-semibold text-foreground">
              {t('brandName')}
            </span>
            <span className="text-xs break-words text-muted-foreground">
              {t('brandSubtitle')}
            </span>
          </div>
          <p className="max-w-prose text-xs leading-relaxed">
            {t('footer.disclaimer')}
          </p>
          <nav
            aria-label={t('footer.linksLabel')}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs"
          >
            <Link
              to="/"
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('nav.directory')}
            </Link>
            <Link
              to="/policies"
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('nav.policies')}
            </Link>
          </nav>
        </div>

        <div className="rounded-md border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
            <PhoneCall className="size-3.5 text-primary" aria-hidden="true" />
            <span>{t('footer.adrHeading')}</span>
          </div>
          <p className="mt-2 font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
            <a
              href="tel:18001803024"
              className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t('footer.adrHelplineNumber')}
            </a>
          </p>
          <p className="mt-1 text-xs leading-relaxed">
            {t('footer.adrDescription')}
          </p>
          {branchSlug ? (
            <p className="mt-3 border-t border-border pt-2.5 text-xs">
              <Link
                to={`/b/${branchSlug}/report`}
                className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t('footer.reportAdrLink')}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
