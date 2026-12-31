import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import type { Branch } from '@/lib/types';

export interface BranchSummaryProps {
  branch: Branch;
}

export function BranchSummary({ branch }: BranchSummaryProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const displayName = isHindi ? branch.nameHi : branch.name;
  const displayAbout = isHindi
    ? (branch.aboutHi ?? branch.about)
    : branch.about;

  return (
    <section
      aria-labelledby="branch-heading"
      className="border-b border-border pb-6"
    >
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {t(`branchLanding.type.${branch.type}`)}
            </Badge>
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {branch.district}
            </span>
          </div>

          <h1
            id="branch-heading"
            className="text-2xl leading-tight font-semibold tracking-tight break-words text-foreground sm:text-3xl"
          >
            {displayName}
          </h1>

          <p className="flex items-start gap-2 text-sm leading-relaxed break-words text-muted-foreground">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              {branch.address}, {branch.city} · {t('branchLanding.pinLabel')}{' '}
              <span className="font-mono tabular-nums">{branch.pincode}</span>
            </span>
          </p>

          {displayAbout ? (
            <p className="max-w-3xl text-sm leading-relaxed text-foreground/90">
              {displayAbout}
            </p>
          ) : null}
        </div>

        <DateStamp
          daysAgo={branch.lastUpdatedDaysAgo}
          size="sm"
          className="sm:size-24"
        />
      </div>
    </section>
  );
}
