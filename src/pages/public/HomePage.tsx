import { Building2, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BranchDetailsSections } from '@/features/public/BranchDetailsSections';
import { BranchOpenActions } from '@/features/public/BranchOpenActions';
import { BranchSummary } from '@/features/public/BranchSummary';
import { ContactGrievanceStrip } from '@/features/public/ContactGrievanceStrip';
import { LicenceCard } from '@/features/public/LicenceCard';
import { PharmacistCard } from '@/features/public/PharmacistCard';
import { useActiveBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { i18n, t } = useTranslation('public');
  const { branch, sampleType, setSampleType } = useActiveBranch();
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <div
          role="group"
          aria-label={t('home.sampleSwitchLabel')}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
        >
          <div className="space-y-0.5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t('home.sampleSwitchLabel')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('home.sampleSwitchHint')}
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-border bg-background p-1">
            <button
              type="button"
              aria-pressed={sampleType === 'retail'}
              onClick={() => setSampleType('retail')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                sampleType === 'retail'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Store className="size-3.5" aria-hidden="true" />
              <span>{t('branchLanding.type.retail')}</span>
            </button>
            <button
              type="button"
              aria-pressed={sampleType === 'hospital'}
              onClick={() => setSampleType('hospital')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                sampleType === 'hospital'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Building2 className="size-3.5" aria-hidden="true" />
              <span>{t('branchLanding.type.hospital')}</span>
            </button>
          </div>
        </div>

        <BranchSummary branch={branch} />
        <BranchOpenActions branch={branch} />
        <div className="grid gap-6 md:grid-cols-2">
          <LicenceCard licenses={branch.licenses} />
          <PharmacistCard pharmacist={branch.pharmacist} />
        </div>
        <BranchDetailsSections branch={branch} />
        <ContactGrievanceStrip branchSlug={branch.slug} phone={branch.phone} />
      </div>
    </PublicLayout>
  );
}
