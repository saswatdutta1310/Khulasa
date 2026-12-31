import { FileBadge2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import type { LicenseRecord } from '@/lib/types';

export interface LicenceCardProps {
  branchSlug?: string;
  licenses: LicenseRecord[];
}

export function LicenceCard({ licenses }: LicenceCardProps) {
  const { t } = useTranslation('public');

  return (
    <Reveal className="flex flex-col overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
      <div className="flex items-center gap-3 border-b border-rule px-6 py-5">
        <span className="flex size-9 items-center justify-center rounded-full bg-band text-signal">
          <FileBadge2 className="size-4" aria-hidden="true" />
        </span>
        <h2 className="title font-semibold">
          {t('branchLanding.licencesHeading')}
        </h2>
      </div>

      {licenses.length === 0 ? (
        <p className="px-6 py-8 text-sm text-muted-foreground">
          {t('branchLanding.noLicencesDisclosed')}
        </p>
      ) : (
        <ul className="flex-1 divide-y divide-rule">
          {licenses.map((license) => (
            <li
              key={license.licenseNumber}
              className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-6 py-5"
            >
              <div className="min-w-0 space-y-2">
                <Badge variant="outline">{license.formType}</Badge>
                <p className="font-mono text-[0.9375rem] font-medium tracking-tight tabular">
                  {license.licenseNumber}
                </p>
                <div className="space-y-0.5 text-xs text-muted-foreground">
                  {license.holderName ? (
                    <p className="text-foreground">{license.holderName}</p>
                  ) : null}
                  <p className="font-mono tabular">
                    {t('branchLanding.validUntil', {
                      date: license.validUntil,
                    })}
                  </p>
                </div>
              </div>
              <Badge
                variant={
                  license.status === 'renewal_pending' ? 'due' : 'signal'
                }
              >
                {t(`branchLanding.licenceStatus.${license.status}`)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Reveal>
  );
}
