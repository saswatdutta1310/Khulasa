import { ArrowRight, CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { RegisterSnapshotRow } from '@/features/public/RegisterSnapshotRow';
import type { Branch } from '@/lib/types';

export interface HeroDisclosureSnapshotProps {
  branch: Branch;
}

export function HeroDisclosureSnapshot({
  branch,
}: HeroDisclosureSnapshotProps) {
  const { t } = useTranslation('public');
  const previewItems = branch.stock.slice(0, 3);
  const primaryLicence = branch.licenses[0];

  return (
    <aside
      aria-label={t('branchLanding.snapshot.eyebrow')}
      className="relative"
    >
      <div className="relative rounded-3xl border border-band-line bg-card text-card-foreground shadow-raise">
        <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {t('branchLanding.snapshot.eyebrow')}
            </p>
            {primaryLicence ? (
              <p className="font-mono text-sm text-foreground tabular">
                {primaryLicence.formType} ·{' '}
                {t(`branchLanding.licenceStatus.${primaryLicence.status}`)}
              </p>
            ) : null}
          </div>
          <DateStamp
            daysAgo={branch.lastUpdatedDaysAgo}
            size="sm"
            className="-mt-1 -mr-1"
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-band text-signal">
              <UserCheck className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {t('branchLanding.pharmacistHeading')}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {branch.pharmacist.qualification} ·{' '}
                {branch.pharmacist.registrationNumber}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-leaf uppercase">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {branch.pharmacist.onDuty
              ? t('branchLanding.onDuty')
              : t('branchLanding.offDuty')}
          </span>
        </div>

        <div className="space-y-1 px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              {t('branchLanding.snapshot.stockHeading')}
            </p>
            <Link
              to="/medicines"
              className="inline-flex items-center gap-1 text-xs font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>
                {t('branchLanding.snapshot.viewAll', {
                  count: branch.stock.length,
                })}
              </span>
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-rule/70">
            {previewItems.map((item) => (
              <RegisterSnapshotRow key={item.id} item={item} />
            ))}
          </ul>
        </div>

        <p className="rounded-b-3xl border-t border-rule bg-muted px-5 py-3 text-center font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          {t('branchLanding.snapshot.disclosureOnlyTag')}
        </p>
      </div>
    </aside>
  );
}
