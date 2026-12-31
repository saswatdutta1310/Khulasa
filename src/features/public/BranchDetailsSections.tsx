import {
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  QrCode,
  History,
  Info,
  Phone,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Branch, ItemCategory } from '@/lib/types';

export interface BranchDetailsSectionsProps {
  branch: Branch;
}

const ITEM_CATEGORIES: readonly ItemCategory[] = [
  'medicine',
  'medical_device',
  'nutraceutical',
];

export function BranchDetailsSections({ branch }: BranchDetailsSectionsProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const services = isHindi
    ? (branch.servicesHi ?? branch.services ?? [])
    : (branch.services ?? []);

  const categoryCounts = ITEM_CATEGORIES.map((category) => ({
    category,
    count: branch.stock.filter(
      (item) => (item.category ?? 'medicine') === category,
    ).length,
  })).filter((entry) => entry.count > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="size-4 text-primary" aria-hidden="true" />
              <span>{t('branchLanding.categoriesHeading')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {categoryCounts.map(({ category, count }) => (
                <li key={category}>
                  <Link
                    to={`/b/${branch.slug}/stock`}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 text-sm transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="font-medium text-foreground">
                      {t(`branchLanding.categoryLabels.${category}`)}
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-mono tabular-nums"
                    >
                      {t('branchLanding.categoryItemsCount', { count })}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {services.length > 0 ? (
          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                <span>{t('branchLanding.servicesHeading')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ul className="space-y-2.5 text-sm text-foreground">
                {services.map((service) => (
                  <li key={service} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            <span>{t('branchLanding.hoursLocationHeading')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 pt-5 md:grid-cols-2">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t('branchLanding.weeklyHoursLabel')}
            </p>
            {branch.is24Hours ? (
              <p className="text-sm font-medium text-foreground">
                {t('branchLanding.open24Hours')}
              </p>
            ) : (
              <ul className="space-y-1 text-xs">
                {branch.hours.map((entry) => (
                  <li
                    key={entry.dayOfWeek}
                    className="flex items-center justify-between gap-4 border-b border-border/50 py-1 last:border-b-0"
                  >
                    <span className="font-medium text-foreground">
                      {t(`branchLanding.dayNames.${entry.dayOfWeek}`)}
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {entry.closed
                        ? t('branchLanding.closedToday')
                        : `${entry.open}–${entry.close} IST`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3 border-t border-border pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              <span>{t('branchLanding.locationLabel')}</span>
            </p>
            <address className="text-sm leading-relaxed text-foreground not-italic">
              <p>{branch.address}</p>
              <p>
                {branch.city} –{' '}
                <span className="font-mono tabular-nums">{branch.pincode}</span>
                , {branch.district}, Uttar Pradesh
              </p>
            </address>

            <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3 text-xs">
              <Link
                to={`/b/${branch.slug}/about`}
                className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Info className="size-3.5" aria-hidden="true" />
                {t('branchLanding.aboutBranchLink')}
              </Link>
              <Link
                to={`/b/${branch.slug}/contact`}
                className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                {t('branchLanding.contactHoursLink')}
              </Link>
              <Link
                to={`/b/${branch.slug}/updates`}
                className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <History className="size-3.5" aria-hidden="true" />
                {t('branchLanding.updatesHistoryLink')}
              </Link>
              <Link
                to={`/b/${branch.slug}/poster`}
                className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <QrCode className="size-3.5" aria-hidden="true" />
                {t('branchLanding.counterPosterLink')}
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
