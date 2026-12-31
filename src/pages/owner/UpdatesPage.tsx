import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getBranchBySlug } from '@/data/branches';
import { UpdateTimeline } from '@/features/owner/UpdateTimeline';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function UpdatesPage() {
  const { i18n, t } = useTranslation('owner');
  const { slug = '' } = useParams<{ slug: string }>();
  const branch = getBranchBySlug(slug);

  if (!branch) {
    return (
      <PublicLayout>
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h1 className="text-xl font-semibold text-foreground">
            {t('updates.branchNotFound')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('updates.branchNotFoundHint')}
          </p>
          <Button asChild variant="outline">
            <Link to="/">{t('updates.backToDirectory')}</Link>
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <UpdateTimeline branch={branch} />
    </PublicLayout>
  );
}
