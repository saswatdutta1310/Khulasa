import { FileWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  formatInr,
  getHospitalPrices,
  isHospitalPriceDisclosed,
} from '@/features/public/stockPricing';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { DrugSchedule } from '@/lib/types';

const SCHEDULE_NOTICE_KEY: Record<DrugSchedule, string> = {
  H: 'policies.scheduleHBody',
  H1: 'policies.scheduleH1Body',
  X: 'policies.scheduleXBody',
  OTC: 'medicineDetail.scheduleOtcBody',
};

export default function MedicineDetailPage() {
  const { i18n, t } = useTranslation('public');
  const { slug, id = '' } = useParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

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
  const item = branch.stock.find((entry) => entry.id === id);

  if (!item) {
    return (
      <PublicLayout branchSlug={branch.slug} branchName={branchName}>
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
          <h1 className="text-xl font-semibold text-foreground">
            {t('medicineDetail.notFoundHeading')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('medicineDetail.notFoundBody')}
          </p>
          <Button asChild variant="outline">
            <Link to="/medicines">{t('medicineDetail.backToStock')}</Link>
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const prices = isHospitalPriceDisclosed(branch)
    ? getHospitalPrices(item)
    : null;
  const normalizedSalt = item.genericName.trim().toLowerCase();
  const sameSaltItems = branch.stock
    .filter(
      (entry) =>
        entry.id !== item.id &&
        entry.genericName.trim().toLowerCase() === normalizedSalt,
    )
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {item.brandName}
            </h1>
            <p className="text-sm text-muted-foreground">{item.genericName}</p>
          </div>
          <DateStamp daysAgo={item.updatedDaysAgo} size="sm" />
        </header>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex flex-wrap items-center gap-2 text-base">
              <ScheduleBadge schedule={item.schedule} />
              <Badge variant="outline">
                {t(`stock.status.${item.status}`)}
              </Badge>
              {item.category ? (
                <Badge variant="secondary">
                  {t(`branchLanding.categoryLabels.${item.category}`)}
                </Badge>
              ) : null}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('stock.columns.generic')}
                </dt>
                <dd className="font-medium text-foreground">
                  {item.genericName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('stock.columns.brand')}
                </dt>
                <dd className="font-medium text-foreground">
                  {item.brandName}
                </dd>
              </div>
              {item.composition ? (
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('medicineDetail.composition')}
                  </dt>
                  <dd className="text-foreground">{item.composition}</dd>
                </div>
              ) : null}
              {item.manufacturer ? (
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('medicineDetail.manufacturer')}
                  </dt>
                  <dd className="text-foreground">{item.manufacturer}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('medicineDetail.strength')}
                </dt>
                <dd className="text-foreground">{item.strength}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('medicineDetail.form')}
                </dt>
                <dd className="text-foreground">{item.form}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('medicineDetail.pack')}
                </dt>
                <dd className="text-foreground">{item.pack ?? item.unit}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t('stock.columns.mrp')}
                </dt>
                <dd className="font-mono tabular-nums">
                  {formatInr(item.mrpInr)}
                </dd>
              </div>
              {prices ? (
                <>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      {t('stock.columns.ptr')}
                    </dt>
                    <dd className="font-mono tabular-nums">
                      {formatInr(prices.ptrInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      {t('stock.columns.ptc')}
                    </dt>
                    <dd className="font-mono tabular-nums">
                      {formatInr(prices.ptcInr)}
                    </dd>
                  </div>
                  {item.priceUnit ? (
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        {t('medicineDetail.priceUnit')}
                      </dt>
                      <dd className="text-foreground">{item.priceUnit}</dd>
                    </div>
                  ) : null}
                </>
              ) : null}
            </dl>
            <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
              {t('medicineDetail.disclosureNote')}
            </p>
          </CardContent>
        </Card>

        <Alert>
          <FileWarning aria-hidden="true" />
          <AlertTitle>{t('medicineDetail.scheduleNoticeHeading')}</AlertTitle>
          <AlertDescription>
            {t(SCHEDULE_NOTICE_KEY[item.schedule])}
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-base">
              {t('medicineDetail.sameSaltHeading')}
            </CardTitle>
            <p className="text-xs font-medium text-muted-foreground">
              {t('medicineDetail.askBeforeChanging')}
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {sameSaltItems.length === 0 ? (
              <p className="px-6 py-4 text-sm text-muted-foreground">
                {t('medicineDetail.noSameSaltItems')}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {sameSaltItems.map((entry) => {
                  const entryPrices = isHospitalPriceDisclosed(branch)
                    ? getHospitalPrices(entry)
                    : null;
                  return (
                    <li key={entry.id}>
                      <Link
                        to={`/medicines/${entry.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-sm transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <div className="space-y-0.5">
                          <p className="font-medium text-foreground">
                            {entry.brandName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {entry.strength} · {entry.form} ·{' '}
                            {entry.pack ?? entry.unit}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {entryPrices ? (
                            <span className="font-mono text-xs text-muted-foreground tabular-nums">
                              {t('stock.columns.ptc')}{' '}
                              {formatInr(entryPrices.ptcInr)}
                            </span>
                          ) : null}
                          <Badge variant="outline">
                            {t(`stock.status.${entry.status}`)}
                          </Badge>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div>
          <Button asChild variant="outline" size="sm">
            <Link to="/medicines">{t('medicineDetail.backToStock')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
