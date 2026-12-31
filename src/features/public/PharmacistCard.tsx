import { UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PharmacistInfo } from '@/lib/types';

export interface PharmacistCardProps {
  pharmacist: PharmacistInfo;
}

export function PharmacistCard({ pharmacist }: PharmacistCardProps) {
  const { t } = useTranslation('public');

  return (
    <Card>
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="size-4 text-primary" aria-hidden="true" />
          <span>{t('branchLanding.pharmacistHeading')}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-4 pt-5">
        <div
          role="img"
          aria-label={t('branchLanding.portraitPlaceholder')}
          className="flex size-16 shrink-0 flex-col items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
        >
          <UserRound className="size-7" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-foreground">{pharmacist.name}</p>
            <Badge variant={pharmacist.onDuty ? 'outline' : 'secondary'}>
              {pharmacist.onDuty
                ? t('branchLanding.onDuty')
                : t('branchLanding.offDuty')}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {pharmacist.qualification}
          </p>
          <p className="font-mono text-xs text-muted-foreground tabular-nums">
            {t('branchLanding.registrationLabel')}{' '}
            <span className="text-foreground">
              {pharmacist.registrationNumber}
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
