import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { getBranchBySlug } from '@/data/branches';
import { AdrReportBuilder } from '@/features/adr/AdrReportBuilder';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function ReportPage() {
  const { i18n } = useTranslation('owner');
  const { slug = '' } = useParams<{ slug: string }>();
  const branch = getBranchBySlug(slug);
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = branch
    ? isHindi
      ? branch.nameHi
      : branch.name
    : undefined;

  return (
    <PublicLayout branchSlug={branch?.slug} branchName={branchName}>
      <AdrReportBuilder />
    </PublicLayout>
  );
}
