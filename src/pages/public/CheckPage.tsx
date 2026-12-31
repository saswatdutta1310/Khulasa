import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getBranchBySlug } from '@/data/branches';
import { PublicLayout } from '@/layouts/PublicLayout';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import { cn } from '@/lib/utils';

type StepAnswer = 'yes' | 'no' | 'unsure' | null;

interface StepOption {
  value: Exclude<StepAnswer, null>;
  label: string;
}

function StepButtonGroup({
  groupLabel,
  value,
  options,
  onChange,
}: {
  groupLabel: string;
  value: StepAnswer;
  options: StepOption[];
  onChange: (next: Exclude<StepAnswer, null>) => void;
}) {
  return (
    <div
      role="group"
      aria-label={groupLabel}
      className="grid gap-2.5 sm:grid-cols-3"
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Button
            key={option.value}
            type="button"
            size="lg"
            variant={selected ? 'default' : 'outline'}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn('h-auto min-h-12 justify-start px-4 py-3 text-left')}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

export default function CheckPage() {
  const { i18n, t } = useTranslation('public');
  const { slug = '' } = useParams();
  const branch = getBranchBySlug(slug);

  const [licenceAnswer, setLicenceAnswer] = useState<StepAnswer>(null);
  const [pharmacistAnswer, setPharmacistAnswer] = useState<StepAnswer>(null);
  const [dateAnswer, setDateAnswer] = useState<StepAnswer>(null);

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
  const updatedDate = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('check.heading')}
            </h1>
            <p className="text-sm text-muted-foreground">{branchName}</p>
            <p className="max-w-prose text-sm text-muted-foreground">
              {t('check.subtitle')}
            </p>
          </div>
          <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
        </header>

        <div className="space-y-5">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t('check.stepLabel', { number: 1 })}
              </p>
              <CardTitle className="text-lg">{t('check.step1Title')}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {t('check.step1Hint')}
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <ul className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3 text-sm">
                {branch.licenses.map((license) => (
                  <li
                    key={`${license.formType}-${license.licenseNumber}`}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-medium text-foreground">
                      {license.formType}
                    </span>
                    <span className="font-mono text-foreground tabular-nums">
                      {license.licenseNumber}
                    </span>
                  </li>
                ))}
              </ul>
              <StepButtonGroup
                groupLabel={t('check.step1Title')}
                value={licenceAnswer}
                onChange={setLicenceAnswer}
                options={[
                  { value: 'yes', label: t('check.options.yes') },
                  { value: 'no', label: t('check.options.no') },
                  { value: 'unsure', label: t('check.options.unsure') },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t('check.stepLabel', { number: 2 })}
              </p>
              <CardTitle className="text-lg">{t('check.step2Title')}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {t('check.step2Hint')}
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/30 p-3 text-sm">
                <div>
                  <p className="font-medium text-foreground">
                    {branch.pharmacist.name}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    {branch.pharmacist.registrationNumber} ·{' '}
                    {branch.pharmacist.qualification}
                  </p>
                </div>
                <Badge variant="outline">
                  {branch.pharmacist.onDuty
                    ? t('branchLanding.onDuty')
                    : t('branchLanding.offDuty')}
                </Badge>
              </div>
              <StepButtonGroup
                groupLabel={t('check.step2Title')}
                value={pharmacistAnswer}
                onChange={setPharmacistAnswer}
                options={[
                  { value: 'yes', label: t('check.options.pharmacistYes') },
                  { value: 'no', label: t('check.options.pharmacistNo') },
                  { value: 'unsure', label: t('check.options.unsure') },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t('check.stepLabel', { number: 3 })}
              </p>
              <CardTitle className="text-lg">{t('check.step3Title')}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {t('check.step3Hint', { date: updatedDate })}
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center gap-4 rounded-md border border-border bg-muted/30 p-3">
                <DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="sm" />
                <div className="text-sm">
                  <p className="font-mono font-medium text-foreground tabular-nums">
                    {updatedDate}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(
                      `dateStamp.status.${branch.lastUpdatedDaysAgo <= 7 ? 'current' : branch.lastUpdatedDaysAgo <= 14 ? 'due' : 'overdue'}`,
                    )}
                  </p>
                </div>
              </div>
              <StepButtonGroup
                groupLabel={t('check.step3Title')}
                value={dateAnswer}
                onChange={setDateAnswer}
                options={[
                  { value: 'yes', label: t('check.options.recentYes') },
                  { value: 'no', label: t('check.options.recentNo') },
                  { value: 'unsure', label: t('check.options.unsure') },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
