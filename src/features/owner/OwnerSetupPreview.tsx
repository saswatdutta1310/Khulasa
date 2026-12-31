import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { isBranchOpen } from '@/lib/hours';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';
import type { OwnerSetupDraft } from './ownerSetupValidation';
import { buildPreviewBranch } from './ownerSetupSave';

interface OwnerSetupPreviewProps {
  base: Branch;
  draft: OwnerSetupDraft;
}

export function OwnerSetupPreview({ base, draft }: OwnerSetupPreviewProps) {
  const { t } = useTranslation('owner');
  const branch = buildPreviewBranch(base, draft);
  const open = isBranchOpen(branch);
  const lastUpdated = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);

  return (
    <Card className="border-primary/30">
      <CardHeader className="border-b border-border pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">
            {t('setup.preview.heading')}
          </CardTitle>
          <Badge variant="outline">{t('setup.preview.live')}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {t('setup.preview.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="space-y-1.5">
          <p className="text-lg leading-tight font-semibold text-foreground">
            {branch.name}
          </p>
          <p className="text-sm text-muted-foreground">{branch.nameHi}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant={open ? 'outline' : 'secondary'}>
              {open ? t('setup.preview.open') : t('setup.preview.closed')}
            </Badge>
            <Badge variant="secondary">
              {branch.type === 'hospital'
                ? t('setup.preview.hospital')
                : t('setup.preview.retail')}
            </Badge>
            {branch.is24Hours ? (
              <Badge variant="secondary">{t('setup.preview.24h')}</Badge>
            ) : null}
          </div>
        </div>

        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">
              {t('setup.preview.address')}
            </dt>
            <dd className="text-foreground">{formatAddress(branch)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t('setup.preview.phone')}
            </dt>
            <dd className="text-foreground">{branch.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t('setup.preview.lastUpdated')}
            </dt>
            <dd className="text-foreground">{lastUpdated}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t('setup.preview.website')}
            </dt>
            <dd className="text-foreground">/b/{branch.slug}</dd>
          </div>
        </dl>

        <div className="space-y-2 rounded-lg border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              {t('setup.preview.pharmacist')}
            </p>
            <Badge variant={branch.pharmacist.onDuty ? 'outline' : 'secondary'}>
              {branch.pharmacist.onDuty
                ? t('setup.preview.onDuty')
                : t('setup.preview.offDuty')}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            {branch.pharmacist.photoUrl ? (
              <img
                src={branch.pharmacist.photoUrl}
                alt={branch.pharmacist.name}
                className="size-14 shrink-0 rounded-md border border-border object-cover"
              />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-xs text-muted-foreground">
                {t('setup.preview.noPhoto')}
              </div>
            )}
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                {branch.pharmacist.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {branch.pharmacist.qualification}
              </p>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {branch.pharmacist.registrationNumber}
              </p>
              {branch.pharmacist.dutyHours ? (
                <p className="text-xs text-muted-foreground">
                  {branch.pharmacist.dutyHours}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              {t('setup.preview.licences')}
            </p>
            {branch.hasPTR || branch.hasPTC ? (
              <span className="flex gap-1.5">
                {branch.hasPTR ? <Badge variant="secondary">PTR</Badge> : null}
                {branch.hasPTC ? <Badge variant="secondary">PTC</Badge> : null}
              </span>
            ) : null}
          </div>
          {branch.licenses.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t('setup.preview.noLicences')}
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {branch.licenses.map((licence) => (
                <li
                  key={`${licence.formType}-${licence.licenseNumber}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                >
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {licence.formType}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground tabular-nums">
                      {licence.licenseNumber}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {licence.validUntil || '—'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-secondary-foreground">
          {t('setup.preview.saveHint')}
        </div>
      </CardContent>
    </Card>
  );
}

function formatAddress(branch: Branch): string {
  const address = branch.address.trim();
  const city = branch.city.trim();
  const district = branch.district.trim();
  const lower = address.toLowerCase();
  const parts = [address];
  if (city && !lower.includes(city.toLowerCase())) parts.push(city);
  if (district && !lower.includes(district.toLowerCase())) parts.push(district);
  parts.push(`PIN ${branch.pincode}`);
  return parts.join(', ');
}
