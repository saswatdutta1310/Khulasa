import { Clock, FileBadge2, MapPin, Search, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTodayHours, isBranchOpen } from '@/lib/hours';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface HomePhonePreviewProps {
  branch: Branch;
  now?: Date;
}

export function HomePhonePreview({ branch, now }: HomePhonePreviewProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const displayName = isHindi ? branch.nameHi : branch.name;
  const open = isBranchOpen(branch, now);
  const today = getTodayHours(branch, now);

  let hoursText = t('branchLanding.closedToday');
  if (branch.is24Hours) {
    hoursText = t('branchLanding.open24Hours');
  } else if (today && !today.closed) {
    hoursText = t('branchLanding.todayHours', {
      open: today.open,
      close: today.close,
    });
  }

  return (
    <aside
      aria-label={t('home.phonePreviewLabel')}
      className="mx-auto w-full max-w-[360px] lg:mx-0"
    >
      <div className="mb-2 flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
        <span>{t('home.phonePreviewLabel')}</span>
        <span className="font-mono">{`/b/${branch.slug}`}</span>
      </div>

      <div className="overflow-hidden rounded-[2rem] border-2 border-border bg-card shadow-sm">
        <div className="flex items-center justify-center border-b border-border bg-muted/50 px-4 py-2">
          <div className="h-1.5 w-16 rounded-full bg-border" />
        </div>

        <div className="border-b border-border bg-secondary/60 px-4 py-1.5 text-center font-mono text-[11px] text-muted-foreground">
          {t('home.phonePreviewUrl', { slug: branch.slug })}
        </div>

        <div className="space-y-4 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[11px]">
                  {t(`branchLanding.type.${branch.type}`)}
                </Badge>
                <span className="text-[11px] font-medium text-muted-foreground uppercase">
                  {branch.district}
                </span>
              </div>
              <h3 className="text-base leading-snug font-semibold text-foreground">
                {displayName}
              </h3>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <MapPin
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  {branch.address}, {branch.city} ·{' '}
                  <span className="font-mono tabular-nums">
                    {branch.pincode}
                  </span>
                </span>
              </p>
            </div>
            <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-y border-border py-2.5">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                open
                  ? 'border-primary/40 bg-accent text-accent-foreground'
                  : 'border-border bg-secondary text-secondary-foreground',
              )}
            >
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  open ? 'bg-primary' : 'bg-muted-foreground',
                )}
                aria-hidden="true"
              />
              {open ? t('branchLanding.openNow') : t('branchLanding.closedNow')}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
              <Clock className="size-3" aria-hidden="true" />
              {hoursText}
            </span>
          </div>

          <div className="space-y-2 rounded-md border border-border bg-background p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <FileBadge2
                className="size-3.5 text-primary"
                aria-hidden="true"
              />
              <span>{t('home.previewLicencesLabel')}</span>
            </div>
            <ul className="space-y-1 text-xs">
              {branch.licenses.map((license) => (
                <li
                  key={`${license.formType}-${license.licenseNumber}`}
                  className="flex items-center justify-between gap-2 text-muted-foreground"
                >
                  <span>{license.formType}</span>
                  <span className="font-mono text-[11px] text-foreground tabular-nums">
                    {license.licenseNumber}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 rounded-md border border-border bg-background p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <UserRound
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>{t('home.previewPharmacistLabel')}</span>
              </span>
              <Badge variant="outline" className="text-[10px]">
                {branch.pharmacist.onDuty
                  ? t('branchLanding.onDuty')
                  : t('branchLanding.offDuty')}
              </Badge>
            </div>
            <p className="text-xs font-medium text-foreground">
              {branch.pharmacist.name}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {branch.pharmacist.registrationNumber} ·{' '}
              {branch.pharmacist.qualification}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button asChild size="sm" className="w-full text-xs">
              <Link to={`/b/${branch.slug}/stock`}>
                <Search className="size-3.5" aria-hidden="true" />
                <span>{t('nav.stock')}</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full text-xs"
            >
              <Link to={`/b/${branch.slug}/proof`}>
                <span>{t('nav.proof')}</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
