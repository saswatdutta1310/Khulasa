import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useBranch } from '@/hooks/useBranch';
import { BranchDetailsSections } from '@/features/public/BranchDetailsSections';
import { BranchListenButton } from '@/features/public/BranchListenButton';
import { BranchOpenActions } from '@/features/public/BranchOpenActions';
import { BranchSummary } from '@/features/public/BranchSummary';
import { ContactGrievanceStrip } from '@/features/public/ContactGrievanceStrip';
import { LicenceCard } from '@/features/public/LicenceCard';
import { PharmacistCard } from '@/features/public/PharmacistCard';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function BranchPage() {
  const { i18n, t } = useTranslation('public');
  const { slug = '' } = useParams();
  const branch = useBranch(slug);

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
        <BranchSummary branch={branch} />
        <div className="flex justify-end">
          <BranchListenButton branch={branch} />
        </div>
        <BranchOpenActions branch={branch} />
        <div className="grid gap-6 md:grid-cols-2">
          <LicenceCard branchSlug={branch.slug} licenses={branch.licenses} />
          <PharmacistCard
            pharmacist={branch.pharmacist}
            branchSlug={branch.slug}
          />
        </div>
        <BranchDetailsSections branch={branch} />
        <ContactGrievanceStrip branchSlug={branch.slug} phone={branch.phone} />
      </div>
    </PublicLayout>
  );
}
