import {
  ArrowUpRight,
  Check,
  ClipboardList,
  FolderCheck,
  QrCode,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { PublicEmptyState } from '@/components/PublicStatePanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SAMPLE_BRANCHES, getBranchBySlug } from '@/data/branches';
import { HomePhonePreview } from '@/features/public/HomePhonePreview';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { i18n, t } = useTranslation('public');
  const [selectedSlug, setSelectedSlug] = useState(
    SAMPLE_BRANCHES[0]?.slug ?? '',
  );
  const selectedBranch = getBranchBySlug(selectedSlug) ?? SAMPLE_BRANCHES[0];
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');

  return (
    <PublicLayout>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-8">
          <header className="space-y-3 border-b border-border pb-6">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              {t('homeTitle')}
            </p>
            <h1 className="max-w-2xl text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-3xl">
              {t('home.headline')}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('home.subtitle')}
            </p>
          </header>

          <section
            aria-labelledby="branch-picker-heading"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2
                  id="branch-picker-heading"
                  className="text-base font-semibold text-foreground"
                >
                  {t('home.pickerHeading')}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t('home.pickerHint')}
                </p>
              </div>
              {selectedBranch ? (
                <Button asChild size="sm">
                  <Link to={`/b/${selectedBranch.slug}`}>
                    <span>{t('home.openBranchPage')}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              ) : null}
            </div>

            {SAMPLE_BRANCHES.length === 0 ? (
              <PublicEmptyState message={t('home.emptyBranches')} />
            ) : (
              <div className="grid gap-3">
                {SAMPLE_BRANCHES.map((branch) => {
                  const isSelected = branch.slug === selectedBranch?.slug;
                  const name = isHindi ? branch.nameHi : branch.name;

                  return (
                    <button
                      key={branch.slug}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSlug(branch.slug)}
                      className={cn(
                        'flex w-full items-start justify-between gap-4 rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        isSelected
                          ? 'border-primary bg-accent/60'
                          : 'border-border bg-card hover:bg-accent/30',
                      )}
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">
                            {t(`branchLanding.type.${branch.type}`)}
                          </Badge>
                          <span
                            className={cn(
                              'text-xs',
                              isSelected
                                ? 'text-accent-foreground/90'
                                : 'text-muted-foreground',
                            )}
                          >
                            {branch.city} ·{' '}
                            <span className="font-mono tabular-nums">
                              {branch.pincode}
                            </span>
                          </span>
                        </div>
                        <p className="text-sm font-semibold break-words text-foreground sm:text-base">
                          {name}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <DateStamp
                          daysAgo={branch.lastUpdatedDaysAgo}
                          size="sm"
                        />
                        <span
                          className={cn(
                            'flex size-6 items-center justify-center rounded-full border',
                            isSelected
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-transparent',
                          )}
                          aria-hidden="true"
                        >
                          <Check className="size-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {selectedBranch ? (
            <section
              aria-labelledby="owner-tools-heading"
              className="space-y-3"
            >
              <div className="space-y-1">
                <h2
                  id="owner-tools-heading"
                  className="text-base font-semibold text-foreground"
                >
                  {t('home.ownerToolsHeading')}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t('home.ownerToolsHint')}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Link
                  to="/console"
                  className="group flex flex-col justify-between gap-2 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="space-y-1.5">
                    <ClipboardList
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-foreground">
                      {t('home.consoleLinkTitle')}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t('home.consoleLinkDesc')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    <span>/console</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to={`/b/${selectedBranch.slug}/poster`}
                  className="group flex flex-col justify-between gap-2 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="space-y-1.5">
                    <QrCode
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-foreground">
                      {t('home.posterLinkTitle')}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t('home.posterLinkDesc')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] break-all text-primary">
                    <span>{`/b/${selectedBranch.slug}/poster`}</span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                </Link>

                <Link
                  to={`/b/${selectedBranch.slug}/inspection`}
                  className="group flex flex-col justify-between gap-2 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="space-y-1.5">
                    <FolderCheck
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-foreground">
                      {t('home.inspectionLinkTitle')}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t('home.inspectionLinkDesc')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] break-all text-primary">
                    <span>{`/b/${selectedBranch.slug}/inspection`}</span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </div>
            </section>
          ) : null}
        </div>

        {selectedBranch ? (
          <div className="lg:sticky lg:top-6">
            <HomePhonePreview branch={selectedBranch} />
          </div>
        ) : null}
      </div>
    </PublicLayout>
  );
}
