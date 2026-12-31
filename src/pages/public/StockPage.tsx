import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Button } from '@/components/ui/button';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { StockDisclosureTable } from '@/features/public/StockDisclosureTable';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function StockPage() {
  const { i18n, t } = useTranslation('public');
  const { slug } = useParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

  if (!branch) {
    return (
      <PublicLayout>
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
          <h1 className="text-xl font-semibold text-foreground">
            {t('branchLanding.notFoundHeading')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('branchLanding.notFoundBody')}
          </p>
          <Button asChild variant="outline">
            <Link to="/">{t('branchLanding.backToDirectory')}</Link>
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('stock.heading')}
            </h1>
            <p className="text-sm text-muted-foreground">{branchName}</p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        <StockDisclosureTable branch={branch} />
      </div>
    </PublicLayout>
  );
}
