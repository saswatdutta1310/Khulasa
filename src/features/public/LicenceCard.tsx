import { FileBadge2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LicenseRecord } from '@/lib/types';

export interface LicenceCardProps {
  branchSlug?: string;
  licenses: LicenseRecord[];
}

export function LicenceCard({ licenses }: LicenceCardProps) {
  const { t } = useTranslation('public');

  return (
    <Card>
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileBadge2 className="size-4 text-primary" aria-hidden="true" />
          <span>{t('branchLanding.licencesHeading')}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {licenses.length === 0 ? (
          <p className="px-6 py-6 text-sm text-muted-foreground">
            {t('branchLanding.noLicencesDisclosed')}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {licenses.map((license) => (
              <li
                key={license.licenseNumber}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {license.formType}
                  </p>
                  <p className="font-mono text-sm font-medium text-foreground tabular-nums">
                    {license.licenseNumber}
                  </p>
                  {license.holderName ? (
                    <p className="text-xs text-foreground">
                      {license.holderName}
                    </p>
                  ) : null}
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    {t('branchLanding.validUntil', {
                      date: license.validUntil,
                    })}
                  </p>
                </div>
                <Badge
                  variant={
                    license.status === 'renewal_pending' ? 'due' : 'outline'
                  }
                >
                  {t(`branchLanding.licenceStatus.${license.status}`)}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
