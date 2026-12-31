import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
            className={cn(
              'h-auto min-h-12 justify-start px-4 py-3 text-left whitespace-normal',
            )}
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
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  const hasMismatchOrUnsure =
    licenceAnswer === 'no' ||
    licenceAnswer === 'unsure' ||
    pharmacistAnswer === 'no' ||
    pharmacistAnswer === 'unsure' ||
    dateAnswer === 'no' ||
    dateAnswer === 'unsure';

  const allMatched =
    licenceAnswer === 'yes' &&
    pharmacistAnswer === 'yes' &&
    dateAnswer === 'yes';

  const prefillLines: string[] = [
    t('check.prefillIntro', { branchName, date: updatedDate }),
  ];
  if (licenceAnswer === 'no') {
    prefillLines.push(t('check.prefillLicenceMismatch'));
  } else if (licenceAnswer === 'unsure') {
    prefillLines.push(t('check.prefillLicenceUnsure'));
  }
  if (pharmacistAnswer === 'no') {
    prefillLines.push(t('check.prefillPharmacistMismatch'));
  } else if (pharmacistAnswer === 'unsure') {
    prefillLines.push(t('check.prefillPharmacistUnsure'));
  }
  if (dateAnswer === 'no') {
    prefillLines.push(t('check.prefillDateMismatch'));
  } else if (dateAnswer === 'unsure') {
    prefillLines.push(t('check.prefillDateUnsure'));
  }
  prefillLines.push(t('check.prefillOutro'));

  const defaultMessage = prefillLines.join('\n');
  const messageValue = customMessage ?? defaultMessage;

  function formatAnswer(
    answer: StepAnswer,
    yesKey: string,
    noKey: string,
  ): string {
    if (answer === 'yes') return t(yesKey);
    if (answer === 'no') return t(noKey);
    if (answer === 'unsure') return t('check.options.unsure');
    return t('check.notAnswered');
  }

  async function handleCopyMessage() {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(messageValue);
      setCopied(true);
    }
  }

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

        <section aria-labelledby="check-summary-heading" className="space-y-4">
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle id="check-summary-heading" className="text-lg">
                {t('check.summaryHeading')}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {t('check.summaryNote')}
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <dl className="divide-y divide-border text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="font-medium text-foreground">
                    {t('check.summaryLicenceLabel')}
                  </dt>
                  <dd className="text-muted-foreground">
                    {formatAnswer(
                      licenceAnswer,
                      'check.options.yes',
                      'check.options.no',
                    )}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="font-medium text-foreground">
                    {t('check.summaryPharmacistLabel')}
                  </dt>
                  <dd className="text-muted-foreground">
                    {formatAnswer(
                      pharmacistAnswer,
                      'check.options.pharmacistYes',
                      'check.options.pharmacistNo',
                    )}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="font-medium text-foreground">
                    {t('check.summaryDateLabel')}
                  </dt>
                  <dd className="text-muted-foreground">
                    {formatAnswer(
                      dateAnswer,
                      'check.options.recentYes',
                      'check.options.recentNo',
                    )}
                  </dd>
                </div>
              </dl>

              {allMatched ? (
                <p className="rounded-md border border-primary/30 bg-accent/50 p-3 text-sm text-foreground">
                  {t('check.allMatchedNote')}
                </p>
              ) : null}

              {hasMismatchOrUnsure ? (
                <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-foreground">
                      {t('check.grievanceHeading')}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {t('check.grievanceNote')}
                    </p>
                  </div>

                  <div className="space-y-1 rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
                    <p className="font-medium text-foreground">
                      {t('policies.grievanceOfficerName')} ·{' '}
                      {t('policies.grievanceOfficerDesignation')}
                    </p>
                    <p className="font-mono tabular-nums">
                      {t('policies.grievanceOfficerEmail')} ·{' '}
                      {t('policies.grievanceOfficerPhone')}
                    </p>
                    <p className="font-mono tabular-nums">
                      {t('branchLanding.enquiryHeading')}: {branch.phone}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mismatch-message">
                      {t('check.messageLabel')}
                    </Label>
                    <Textarea
                      id="mismatch-message"
                      rows={5}
                      value={messageValue}
                      onChange={(event) => {
                        setCustomMessage(event.target.value);
                        setCopied(false);
                      }}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleCopyMessage}
                      >
                        {copied ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copied
                            ? t('check.copiedMessage')
                            : t('check.copyMessage')}
                        </span>
                      </Button>
                      {customMessage !== null ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setCustomMessage(null);
                            setCopied(false);
                          }}
                        >
                          {t('check.resetMessage')}
                        </Button>
                      ) : null}
                      <Button asChild size="sm" variant="link">
                        <Link to={`/b/${branch.slug}/report`}>
                          {t('branchLanding.reportGrievance')}
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="link">
                        <Link to="/policies#grievance">
                          {t('branchLanding.grievancePolicy')}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </section>
      </div>
    </PublicLayout>
  );
}
