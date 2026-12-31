import { useState } from 'react';
import { AlertTriangle, Phone, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { buildPvpiReadoutNote, type NoteLanguage } from './reportNote';
import {
  AGE_GROUP_OPTIONS,
  INITIAL_ADR_FORM_VALUES,
  PVPI_HELPLINE_TEL,
  WHEN_STARTED_OPTIONS,
  type AdrFormValues,
} from './reportTypes';

export function AdrReportBuilder() {
  const { i18n, t } = useTranslation('owner');
  const [values, setValues] = useState<AdrFormValues>(INITIAL_ADR_FORM_VALUES);
  const defaultNoteLang: NoteLanguage = (
    i18n.resolvedLanguage ?? i18n.language
  ).startsWith('hi')
    ? 'hi'
    : 'en';
  const [noteLangOverride, setNoteLangOverride] = useState<NoteLanguage | null>(
    null,
  );
  const noteLang = noteLangOverride ?? defaultNoteLang;
  const readoutNote = buildPvpiReadoutNote(values, noteLang);

  const hasAnyAnswer =
    values.medicine.trim().length > 0 ||
    values.whatHappened.trim().length > 0 ||
    values.whenStarted !== '' ||
    values.ageGroup !== '';

  return (
    <section aria-label={t('report.pageTitle')} className="space-y-6">
      <div
        role="alert"
        className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive"
      >
        <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
        <span>{t('report.emergencyBanner')}</span>
      </div>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t('report.pageTitle')}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t('report.pageSubtitle')}
        </p>
        <p className="text-xs font-medium text-muted-foreground">
          {t('report.privacyNotice')}
        </p>
      </header>

      <div className="space-y-6 rounded-xl border border-border bg-card p-5">
        <div className="space-y-2">
          <Label htmlFor="adr-medicine" className="text-base font-semibold">
            {t('report.medicineLabel')}
          </Label>
          <Input
            id="adr-medicine"
            type="text"
            autoComplete="off"
            value={values.medicine}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, medicine: e.target.value }))
            }
            placeholder={t('report.medicinePlaceholder')}
            className="h-12 text-base"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="adr-what-happened"
            className="text-base font-semibold"
          >
            {t('report.whatHappenedLabel')}
          </Label>
          <Textarea
            id="adr-what-happened"
            rows={3}
            value={values.whatHappened}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, whatHappened: e.target.value }))
            }
            placeholder={t('report.whatHappenedPlaceholder')}
            className="min-h-24 text-base"
          />
        </div>

        <fieldset className="space-y-2.5">
          <legend className="text-base font-semibold text-foreground">
            {t('report.whenStartedLabel')}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {WHEN_STARTED_OPTIONS.map((option) => {
              const selected = values.whenStarted === option;
              return (
                <Button
                  key={option}
                  type="button"
                  variant={selected ? 'default' : 'outline'}
                  aria-pressed={selected}
                  className="h-12 justify-start px-4 text-base"
                  onClick={() =>
                    setValues((prev) => ({
                      ...prev,
                      whenStarted: selected ? '' : option,
                    }))
                  }
                >
                  {t(`report.whenOptions.${option}`)}
                </Button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="text-base font-semibold text-foreground">
            {t('report.ageGroupLabel')}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {AGE_GROUP_OPTIONS.map((option) => {
              const selected = values.ageGroup === option;
              return (
                <Button
                  key={option}
                  type="button"
                  variant={selected ? 'default' : 'outline'}
                  aria-pressed={selected}
                  className="h-12 justify-start px-4 text-base"
                  onClick={() =>
                    setValues((prev) => ({
                      ...prev,
                      ageGroup: selected ? '' : option,
                    }))
                  }
                >
                  {t(`report.ageOptions.${option}`)}
                </Button>
              );
            })}
          </div>
        </fieldset>

        {hasAnyAnswer && (
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setValues(INITIAL_ADR_FORM_VALUES)}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('report.clearButton')}
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-lg font-semibold text-foreground">
              {t('report.noteHeading')}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t('report.noteSubheading')}
            </p>
          </div>

          <div
            role="group"
            aria-label={t('report.noteHeading')}
            className="flex items-center gap-1.5"
          >
            <Button
              type="button"
              size="sm"
              variant={noteLang === 'en' ? 'default' : 'outline'}
              aria-pressed={noteLang === 'en'}
              onClick={() => setNoteLangOverride('en')}
            >
              {t('report.noteLangEn')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={noteLang === 'hi' ? 'default' : 'outline'}
              aria-pressed={noteLang === 'hi'}
              onClick={() => setNoteLangOverride('hi')}
            >
              {t('report.noteLangHi')}
            </Button>
          </div>
        </div>

        <p
          data-testid="adr-readout-note"
          className="rounded-lg border border-border bg-muted/40 p-4 text-base leading-relaxed text-foreground"
        >
          {readoutNote}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild size="lg" className="h-12 text-base">
            <a href={PVPI_HELPLINE_TEL}>
              <Phone className="size-4" aria-hidden="true" />
              {t('report.callButton')}
            </a>
          </Button>
          <p className="text-xs text-muted-foreground">
            {t('report.noMedicalAdviceNotice')}
          </p>
        </div>
      </div>
    </section>
  );
}
