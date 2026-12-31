import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function BranchPage() {
  const { t } = useTranslation('public');
  const { slug } = useParams();
  return (
    <PublicLayout branchSlug={slug}>
      <section className="py-2">
        {t('branchTitle')}: {slug}
      </section>
    </PublicLayout>
  );
}
