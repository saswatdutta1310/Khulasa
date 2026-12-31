import { useState } from 'react';
import { ArrowLeft, ExternalLink, Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getBranchBySlug } from '@/data/branches';
import { CounterPoster, type PaperSize } from '@/features/owner/CounterPoster';

export default function PosterPage() {
  const { t } = useTranslation('owner');
  const { slug } = useParams<{ slug: string }>();
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const branch = slug ? getBranchBySlug(slug) : undefined;

  if (!branch) {
    return (
      <section className="mx-auto max-w-2xl p-6">
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <h1 className="text-lg font-semibold">
            {t('poster.branchNotFound')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('poster.branchNotFoundHint')}
          </p>
          <Button asChild className="mt-4" variant="outline">
            <Link to="/console">
              <ArrowLeft className="size-4" />
              {t('poster.backToConsole')}
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://khulasa';
  const branchUrl = `${origin}/b/${branch.slug}`;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div>
          <h1 className="text-lg font-semibold">{t('poster.toolbarTitle')}</h1>
          <p className="text-xs text-muted-foreground">
            {t('poster.toolbarSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t('poster.paperSizeLabel')}
            className="inline-flex rounded-lg border border-border bg-background p-0.5"
          >
            <Button
              type="button"
              size="sm"
              variant={paperSize === 'a4' ? 'default' : 'ghost'}
              aria-pressed={paperSize === 'a4'}
              onClick={() => setPaperSize('a4')}
            >
              {t('poster.paperA4')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={paperSize === 'a5' ? 'default' : 'ghost'}
              aria-pressed={paperSize === 'a5'}
              onClick={() => setPaperSize('a5')}
            >
              {t('poster.paperA5')}
            </Button>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/console">
              <ArrowLeft className="size-4" />
              {t('poster.backToConsole')}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>
              <ExternalLink className="size-4" />
              {t('poster.viewBranchPage')}
            </Link>
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" />
            {t('poster.printButton')}
          </Button>
        </div>
      </div>

      <CounterPoster
        branch={branch}
        branchUrl={branchUrl}
        paperSize={paperSize}
      />
    </section>
  );
}
