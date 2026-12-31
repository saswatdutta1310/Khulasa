import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Button } from '@/components/ui/button';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { StockDisclosureTable } from '@/features/public/StockDisclosureTable';
import { PublicLayout, Container } from '@/layouts/PublicLayout';

export default function StockPage() {
  const { i18n, t } = useTranslation('public');
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

  if (!branch) {
    return (
      <PublicLayout>
        <Container className="py-16">
          <section className="space-y-4 rounded-3xl border border-rule bg-card p-8 shadow-card">
            <h1 className="headline">{t('branchLanding.notFoundHeading')}</h1>
            <p className="text-sm text-muted-foreground">
              {t('branchLanding.notFoundBody')}
            </p>
            <Button asChild variant="outline">
              <Link to="/">{t('branchLanding.backToDirectory')}</Link>
            </Button>
          </section>
        </Container>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <section className="border-b border-band-line bg-band text-band-fg">
        <Container
          size="wide"
          className="flex flex-wrap items-end justify-between gap-8 py-12"
        >
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
              {t('brandSubtitle')}
            </p>
            <h1 className="display-md text-band-fg">{t('stock.heading')}</h1>
            <p className="font-mono text-xs text-band-muted tabular">
              {branchName} · {branch.city}, {branch.district}
            </p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="md" />
        </Container>
      </section>

      <Container size="wide" className="py-12">
        <StockDisclosureTable key={searchParams.toString()} branch={branch} />
      </Container>
    </PublicLayout>
  );
}
