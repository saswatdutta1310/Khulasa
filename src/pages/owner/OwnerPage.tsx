import { useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CounterPoster, type PaperSize } from '@/features/owner/CounterPoster';
import { OwnerDataControls } from '@/features/owner/OwnerDataControls';
import { OwnerSetupForm } from '@/features/owner/OwnerSetupForm';
import { OwnerStockManager } from '@/features/owner/OwnerStockManager';
import { useBranches } from '@/hooks/useBranch';

export default function OwnerPage() {
  const { t } = useTranslation('owner');
  const branches = useBranches();
  const [dataRevision, setDataRevision] = useState(0);
  const [activeTab, setActiveTab] = useState('setup');
  const [posterSlug, setPosterSlug] = useState(
    branches[0]?.slug ?? 'gomti-hospital-pharmacy',
  );
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');

  const posterBranch =
    branches.find((b) => b.slug === posterSlug) ?? branches[0]!;
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://khulasa';
  const branchUrl = `${origin}/`;

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <header className="border-b border-band-line bg-band text-band-fg">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-signal font-display text-base font-bold text-ink">
              ख
            </span>
            <div className="space-y-0.5">
              <p className="title font-semibold">
                {t('console.workspaceTitle')}
              </p>
              <p className="font-mono text-[10px] tracking-[0.16em] text-band-muted uppercase">
                {t('poster.backToConsole')}
              </p>
            </div>
          </div>
          <Button
            asChild
            size="sm"
            className="bg-signal text-ink hover:bg-signal-soft"
          >
            <Link to="/">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>{t('poster.viewBranchPage')}</span>
            </Link>
          </Button>
        </div>
      </header>
      <OwnerDataControls
        onDataChanged={() => setDataRevision((prev) => prev + 1)}
      />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
          <TabsList>
            <TabsTrigger value="setup">
              {t('stockManager.tabSetup')}
            </TabsTrigger>
            <TabsTrigger value="stock">
              {t('stockManager.tabStock')}
            </TabsTrigger>
            <TabsTrigger value="poster">
              {t('stockManager.tabPoster')}
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="setup">
          <OwnerSetupForm
            key={`setup-${dataRevision}`}
            onOpenStockTab={() => setActiveTab('stock')}
          />
        </TabsContent>
        <TabsContent value="stock">
          <OwnerStockManager key={`stock-${dataRevision}`} />
        </TabsContent>
        <TabsContent value="poster">
          <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rule bg-card p-5 shadow-card">
              <div>
                <h2 className="title font-semibold">
                  {t('poster.toolbarTitle')}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t('poster.toolbarSubtitle')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={t('dataControls.branchLabel')}
                  value={posterBranch.slug}
                  onChange={(e) => setPosterSlug(e.target.value)}
                  className="h-9 rounded-full border border-input bg-card px-3.5 text-xs text-foreground transition-colors hover:border-rule-strong focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {branches.map((branch) => (
                    <option key={branch.slug} value={branch.slug}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                <div
                  role="group"
                  aria-label={t('poster.paperSizeLabel')}
                  className="inline-flex rounded-full border border-rule-strong bg-card p-0.5"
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
                <Button type="button" size="sm" onClick={() => window.print()}>
                  <Printer className="size-4" aria-hidden="true" />
                  {t('poster.printButton')}
                </Button>
              </div>
            </div>
            <CounterPoster
              branch={posterBranch}
              branchUrl={branchUrl}
              paperSize={paperSize}
            />
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}
