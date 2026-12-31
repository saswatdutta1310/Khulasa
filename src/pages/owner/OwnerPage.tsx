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
    <div className="w-full pb-10">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-6 lg:px-8">
        <Button asChild variant="outline" size="sm">
          <Link to="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>{t('poster.viewBranchPage')}</span>
          </Link>
        </Button>
      </div>
      <OwnerDataControls
        onDataChanged={() => setDataRevision((prev) => prev + 1)}
      />
      <Tabs defaultValue="setup" className="w-full">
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
          <OwnerSetupForm key={`setup-${dataRevision}`} />
        </TabsContent>
        <TabsContent value="stock">
          <OwnerStockManager key={`stock-${dataRevision}`} />
        </TabsContent>
        <TabsContent value="poster">
          <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
              <div>
                <h2 className="text-lg font-semibold">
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
                  className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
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
