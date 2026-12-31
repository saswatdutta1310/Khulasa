import { useState } from 'react';
import { Check, Info, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  loadOwnerEdits,
  resetOwnerEdits,
  saveOwnerEdits,
  setActiveSampleSlug,
  useBranches,
} from '@/hooks/useBranch';
import { getBranchBySlug } from '@/data/branches';
import { OwnerSetupPhoto } from './OwnerSetupPhoto';
import { OwnerSetupPreview } from './OwnerSetupPreview';
import { buildBranchEdits } from './ownerSetupSave';
import type { LicenseRecord, OpeningHours } from '@/lib/types';
import {
  branchToDraft,
  dayLabel,
  validateOwnerSetupDraft,
  type OwnerSetupDraft,
  type OwnerSetupErrors,
} from './ownerSetupValidation';

const LICENCE_FORMS: readonly LicenseRecord['formType'][] = [
  'Form 20',
  'Form 21',
  'Form 20F',
  'Form 20B',
  'Form 21B',
  'Form 20C',
];

const DAYS: readonly OpeningHours['dayOfWeek'][] = [0, 1, 2, 3, 4, 5, 6];

export interface OwnerSetupFormProps {
  onOpenStockTab?: () => void;
}

export function OwnerSetupForm({ onOpenStockTab }: OwnerSetupFormProps) {
  const { t } = useTranslation('owner');
  const branches = useBranches();
  const [selectedSlug, setSelectedSlug] = useState(
    branches[0]?.slug ?? 'gomti-hospital-pharmacy',
  );
  const selectedBranch =
    branches.find((b) => b.slug === selectedSlug) ?? branches[0]!;

  const [draft, setDraft] = useState<OwnerSetupDraft>(() =>
    branchToDraft(selectedBranch),
  );
  const [errors, setErrors] = useState<OwnerSetupErrors>({});
  const [checked, setChecked] = useState(false);
  const [complete, setComplete] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [saveState, setSaveState] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle');

  const updateField = <K extends keyof OwnerSetupDraft>(
    key: K,
    value: OwnerSetupDraft[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setComplete(false);
    setSaveState('idle');
  };

  const updateLicence = (index: number, patch: Partial<LicenseRecord>) => {
    setDraft((prev) => ({
      ...prev,
      licenses: prev.licenses.map((licence, i) =>
        i === index ? { ...licence, ...patch } : licence,
      ),
    }));
    setComplete(false);
    setSaveState('idle');
  };

  const addLicence = () => {
    setDraft((prev) => ({
      ...prev,
      licenses: [
        ...prev.licenses,
        {
          formType: 'Form 20',
          licenseNumber: '',
          holderName: prev.ownerName || prev.name,
          premisesAddress: `${prev.address} ${prev.pincode}`.trim(),
          issueDate: '',
          validUntil: '',
          status: 'active',
        },
      ],
    }));
    setComplete(false);
    setSaveState('idle');
  };

  const removeLicence = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      licenses: prev.licenses.filter((_, i) => i !== index),
    }));
    setComplete(false);
    setSaveState('idle');
  };

  const updateHour = (
    day: OpeningHours['dayOfWeek'],
    patch: Partial<OpeningHours>,
  ) => {
    setDraft((prev) => {
      const existing = prev.hours.findIndex((entry) => entry.dayOfWeek === day);
      if (existing === -1) {
        return {
          ...prev,
          hours: [
            ...prev.hours,
            { dayOfWeek: day, open: '09:00', close: '18:00', ...patch },
          ],
        };
      }
      return {
        ...prev,
        hours: prev.hours.map((entry) =>
          entry.dayOfWeek === day ? { ...entry, ...patch } : entry,
        ),
      };
    });
    setComplete(false);
    setSaveState('idle');
  };

  const handleBranchChange = (slug: string) => {
    const next = branches.find((b) => b.slug === slug);
    setSelectedSlug(slug);
    if (next) {
      setDraft(branchToDraft(next));
      setErrors({});
      setChecked(false);
      setComplete(false);
      setSaveState('idle');
    }
  };

  const handleCheck = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateOwnerSetupDraft(draft, t);
    setErrors(nextErrors);
    setChecked(true);
    setComplete(Object.keys(nextErrors).length === 0);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateOwnerSetupDraft(draft, t);
    setErrors(nextErrors);
    setChecked(true);

    if (Object.keys(nextErrors).length > 0) {
      setComplete(false);
      setSaveState('idle');
      return;
    }

    setSaveState('saving');
    const edits = buildBranchEdits(draft, selectedBranch);
    saveOwnerEdits(selectedBranch.slug, edits);
    const persisted = loadOwnerEdits(selectedBranch.slug);
    const firstEntry = edits.history?.[0];

    if (
      !persisted ||
      !firstEntry ||
      persisted.history?.[0]?.id !== firstEntry.id
    ) {
      setSaveState('error');
      return;
    }

    setComplete(true);
    setSaveState('saved');
  };

  const handleReset = () => {
    if (!window.confirm(t('setup.resetDemoConfirm'))) return;
    resetOwnerEdits(selectedBranch.slug);
    const sample = getBranchBySlug(selectedBranch.slug);
    if (sample) {
      setDraft(branchToDraft(sample));
    }
    setErrors({});
    setChecked(false);
    setComplete(false);
    setSaveState('idle');
  };

  const errorCount = Object.keys(errors).length;
  const selectedType = selectedBranch.type;

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{t('setup.demoBadge')}</Badge>
            <Badge variant="outline">{selectedType}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('setup.pageTitle')}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {t('setup.pageSubtitle')}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
          >
            <Link
              to="/"
              onClick={() => setActiveSampleSlug(selectedBranch.slug)}
            >
              {t('setup.openPublicSite')}
            </Link>
          </Button>
          {onOpenStockTab ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={onOpenStockTab}
            >
              {t('setup.openStockConsole')}
            </Button>
          ) : null}
          <LanguageToggle />
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Label htmlFor="owner-branch-select" className="text-sm font-medium">
          {t('setup.selectBranchLabel')}
        </Label>
        <select
          id="owner-branch-select"
          value={selectedBranch.slug}
          onChange={(event) => handleBranchChange(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {branches.map((branch) => (
            <option key={branch.slug} value={branch.slug}>
              {branch.name}
            </option>
          ))}
        </select>
      </div>

      {checked && errorCount > 0 ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
        >
          {t('setup.validationSummary')}
        </p>
      ) : null}

      {checked && complete && saveState !== 'saved' ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-md border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm text-foreground"
        >
          <Check
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          {t('setup.completeMessage')}
        </p>
      ) : null}

      <form onSubmit={handleSave} noValidate className="space-y-6">
        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-base">
              {t('setup.sectionAHeading')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="setup-name"
                label={t('setup.pharmacyNameLabel')}
                value={draft.name}
                onChange={(value) => updateField('name', value)}
                error={errors.name}
                required
              />
              <TextField
                id="setup-name-hi"
                label={t('setup.pharmacyNameHiLabel')}
                value={draft.nameHi}
                onChange={(value) => updateField('nameHi', value)}
              />
              <TextField
                id="setup-district"
                label={t('setup.districtLabel')}
                value={draft.district}
                onChange={(value) => updateField('district', value)}
                error={errors.district}
                required
              />
              <TextField
                id="setup-city"
                label={t('setup.cityLabel')}
                value={draft.city}
                onChange={(value) => updateField('city', value)}
                error={errors.city}
                required
              />
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="setup-address">{t('setup.addressLabel')}</Label>
                <Input
                  id="setup-address"
                  value={draft.address}
                  onChange={(event) =>
                    updateField('address', event.target.value)
                  }
                />
                {errors.address ? (
                  <p className="text-xs text-destructive">{errors.address}</p>
                ) : null}
              </div>
              <TextField
                id="setup-pincode"
                label={t('setup.pincodeLabel')}
                value={draft.pincode}
                onChange={(value) => updateField('pincode', value)}
                error={errors.pincode}
                inputMode="numeric"
                maxLength={6}
                required
              />
              <TextField
                id="setup-phone"
                label={t('setup.phoneLabel')}
                value={draft.phone}
                onChange={(value) => updateField('phone', value)}
                error={errors.phone}
                inputMode="tel"
                required
              />
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {t('setup.licencesHeading')}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addLicence}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>{t('setup.addLicence')}</span>
                </Button>
              </div>

              {errors.licenses ? (
                <p className="text-xs text-destructive">{errors.licenses}</p>
              ) : null}

              <div className="space-y-3">
                {draft.licenses.map((licence, index) => (
                  <div
                    key={`${index}-${licence.formType}`}
                    className="grid gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-3"
                  >
                    <div className="space-y-1">
                      <Label htmlFor={`lic-form-${index}`}>
                        {t('setup.formTypeLabel')}
                      </Label>
                      <select
                        id={`lic-form-${index}`}
                        value={licence.formType}
                        onChange={(event) =>
                          updateLicence(index, {
                            formType: event.target
                              .value as LicenseRecord['formType'],
                          })
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                      >
                        {LICENCE_FORMS.map((form) => (
                          <option key={form} value={form}>
                            {form}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`lic-number-${index}`}>
                        {t('setup.licenceNumberLabel')}
                      </Label>
                      <Input
                        id={`lic-number-${index}`}
                        value={licence.licenseNumber}
                        onChange={(event) =>
                          updateLicence(index, {
                            licenseNumber: event.target.value,
                          })
                        }
                      />
                      {errors[`licenseNumber_${index}`] ? (
                        <p className="text-xs text-destructive">
                          {errors[`licenseNumber_${index}`]}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`lic-holder-${index}`}>
                        {t('setup.holderNameLabel')}
                      </Label>
                      <Input
                        id={`lic-holder-${index}`}
                        value={licence.holderName ?? ''}
                        onChange={(event) =>
                          updateLicence(index, {
                            holderName: event.target.value,
                          })
                        }
                      />
                      {errors[`licenseHolder_${index}`] ? (
                        <p className="text-xs text-destructive">
                          {errors[`licenseHolder_${index}`]}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`lic-issue-${index}`}>
                        {t('setup.issueDateLabel')}
                      </Label>
                      <Input
                        id={`lic-issue-${index}`}
                        type="date"
                        value={licence.issueDate ?? ''}
                        onChange={(event) =>
                          updateLicence(index, {
                            issueDate: event.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`lic-valid-${index}`}>
                        {t('setup.validUntilLabel')}
                      </Label>
                      <Input
                        id={`lic-valid-${index}`}
                        type="date"
                        value={licence.validUntil}
                        onChange={(event) =>
                          updateLicence(index, {
                            validUntil: event.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="flex-1 space-y-1">
                        <Label htmlFor={`lic-status-${index}`}>
                          {t('setup.statusLabel')}
                        </Label>
                        <select
                          id={`lic-status-${index}`}
                          value={licence.status}
                          onChange={(event) =>
                            updateLicence(index, {
                              status: event.target
                                .value as LicenseRecord['status'],
                            })
                          }
                          className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                        >
                          <option value="active">
                            {t('setup.statusActive')}
                          </option>
                          <option value="renewal_pending">
                            {t('setup.statusRenewalPending')}
                          </option>
                        </select>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`${t('setup.removeLicence')} ${licence.formType}`}
                        onClick={() => removeLicence(index)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <TextField
                id="setup-pharmacist-name"
                label={t('setup.pharmacistNameLabel')}
                value={draft.pharmacistName}
                onChange={(value) => updateField('pharmacistName', value)}
                error={errors.pharmacistName}
                required
              />
              <TextField
                id="setup-pharmacist-reg"
                label={t('setup.pharmacistRegLabel')}
                value={draft.pharmacistRegistrationNumber}
                onChange={(value) =>
                  updateField('pharmacistRegistrationNumber', value)
                }
                error={errors.pharmacistRegistrationNumber}
                required
              />
              <div className="sm:col-span-2">
                <OwnerSetupPhoto
                  value={draft.pharmacistPhotoUrl}
                  onChange={(value) => updateField('pharmacistPhotoUrl', value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-base">
              {t('setup.sectionBHeading')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-5">
            <p className="text-xs text-muted-foreground">
              {t('setup.hospitalOnlyNote')}
            </p>
            <div className="flex flex-wrap gap-6">
              <label
                htmlFor="setup-ptr"
                className="flex items-center gap-2.5 text-sm font-medium"
              >
                <input
                  id="setup-ptr"
                  type="checkbox"
                  checked={draft.hasPTR}
                  onChange={(event) =>
                    updateField('hasPTR', event.target.checked)
                  }
                  className="size-4 accent-primary"
                />
                <span>{t('setup.hasPTRLabel')}</span>
              </label>
              <label
                htmlFor="setup-ptc"
                className="flex items-center gap-2.5 text-sm font-medium"
              >
                <input
                  id="setup-ptc"
                  type="checkbox"
                  checked={draft.hasPTC}
                  onChange={(event) =>
                    updateField('hasPTC', event.target.checked)
                  }
                  className="size-4 accent-primary"
                />
                <span>{t('setup.hasPTCLabel')}</span>
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              {t('setup.pricesNote')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-base">
              {t('setup.sectionCHeading')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="setup-qualification"
                label={t('setup.qualificationLabel')}
                value={draft.pharmacistQualification}
                onChange={(value) =>
                  updateField('pharmacistQualification', value)
                }
                error={errors.pharmacistQualification}
                required
              />
              <TextField
                id="setup-duty-hours"
                label={t('setup.dutyHoursLabel')}
                value={draft.pharmacistDutyHours}
                onChange={(value) => updateField('pharmacistDutyHours', value)}
              />
              <TextField
                id="setup-owner-name"
                label={t('setup.ownerNameLabel')}
                value={draft.ownerName}
                onChange={(value) => updateField('ownerName', value)}
              />
              <TextField
                id="setup-gstin"
                label={t('setup.gstinLabel')}
                value={draft.gstin}
                onChange={(value) => updateField('gstin', value)}
                error={errors.gstin}
                maxLength={15}
              />
            </div>

            <fieldset className="space-y-3 rounded-lg border border-border p-3">
              <legend className="px-1 text-sm font-semibold text-foreground">
                {t('setup.hoursHeading')}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {DAYS.map((day) => {
                  const entry = draft.hours.find(
                    (item) => item.dayOfWeek === day,
                  );
                  return (
                    <div
                      key={day}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-border px-2 py-1.5"
                    >
                      <label
                        htmlFor={`hour-closed-${day}`}
                        className="flex min-w-24 flex-1 items-center gap-2 text-sm"
                      >
                        <input
                          id={`hour-closed-${day}`}
                          type="checkbox"
                          checked={entry?.closed ?? false}
                          onChange={(event) =>
                            updateHour(day, { closed: event.target.checked })
                          }
                          className="size-4 accent-primary"
                        />
                        {t(`setup.days.${day}`)}
                      </label>
                      <Input
                        id={`hour-open-${day}`}
                        type="time"
                        value={entry?.open ?? ''}
                        disabled={entry?.closed}
                        onChange={(event) =>
                          updateHour(day, { open: event.target.value })
                        }
                        className="h-8 w-28"
                        aria-label={`${t('setup.openTimeLabel')} ${dayLabel(day, t)}`}
                      />
                      <Input
                        id={`hour-close-${day}`}
                        type="time"
                        value={entry?.close ?? ''}
                        disabled={entry?.closed}
                        onChange={(event) =>
                          updateHour(day, { close: event.target.value })
                        }
                        className="h-8 w-28"
                        aria-label={`${t('setup.closeTimeLabel')} ${dayLabel(day, t)}`}
                      />
                    </div>
                  );
                })}
              </div>
              {errors.hours ? (
                <p className="text-xs text-destructive">{errors.hours}</p>
              ) : null}
              {DAYS.filter((day) => errors[`hour_${day}`]).map((day) => (
                <p key={day} role="alert" className="text-xs text-destructive">
                  {errors[`hour_${day}`]}
                </p>
              ))}
            </fieldset>

            <div className="flex flex-wrap items-center gap-6">
              <label
                htmlFor="setup-onduty"
                className="flex items-center gap-2.5 text-sm font-medium"
              >
                <input
                  id="setup-onduty"
                  type="checkbox"
                  checked={draft.pharmacistOnDuty}
                  onChange={(event) =>
                    updateField('pharmacistOnDuty', event.target.checked)
                  }
                  className="size-4 accent-primary"
                />
                <span>{t('setup.onDutyLabel')}</span>
              </label>
              <label
                htmlFor="setup-24h"
                className="flex items-center gap-2.5 text-sm font-medium"
              >
                <input
                  id="setup-24h"
                  type="checkbox"
                  checked={draft.is24Hours}
                  onChange={(event) =>
                    updateField('is24Hours', event.target.checked)
                  }
                  className="size-4 accent-primary"
                />
                <span>{t('setup.is24HoursLabel')}</span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="setup-grievance-name"
                label={t('setup.grievanceNameLabel')}
                value={draft.grievanceOfficer.name}
                onChange={(value) =>
                  updateField('grievanceOfficer', {
                    ...draft.grievanceOfficer,
                    name: value,
                  })
                }
              />
              <TextField
                id="setup-grievance-designation"
                label={t('setup.grievanceDesignationLabel')}
                value={draft.grievanceOfficer.designation}
                onChange={(value) =>
                  updateField('grievanceOfficer', {
                    ...draft.grievanceOfficer,
                    designation: value,
                  })
                }
              />
              <TextField
                id="setup-grievance-phone"
                label={t('setup.grievancePhoneLabel')}
                value={draft.grievanceOfficer.phone}
                onChange={(value) =>
                  updateField('grievanceOfficer', {
                    ...draft.grievanceOfficer,
                    phone: value,
                  })
                }
                error={errors.grievancePhone}
                inputMode="tel"
              />
              <TextField
                id="setup-grievance-email"
                label={t('setup.grievanceEmailLabel')}
                value={draft.grievanceOfficer.email}
                onChange={(value) =>
                  updateField('grievanceOfficer', {
                    ...draft.grievanceOfficer,
                    email: value,
                  })
                }
                error={errors.grievanceEmail}
                type="email"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextAreaField
                id="setup-about"
                label={t('setup.aboutLabel')}
                value={draft.about}
                onChange={(value) => updateField('about', value)}
                rows={3}
              />
              <TextAreaField
                id="setup-about-hi"
                label={t('setup.aboutHiLabel')}
                value={draft.aboutHi}
                onChange={(value) => updateField('aboutHi', value)}
                rows={3}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setup-services">{t('setup.servicesLabel')}</Label>
              <Textarea
                id="setup-services"
                rows={3}
                value={draft.servicesText}
                onChange={(event) =>
                  updateField('servicesText', event.target.value)
                }
              />
              <p className="text-xs text-muted-foreground">
                {t('setup.servicesHint')}
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Info className="size-3.5" aria-hidden="true" />
                {t('setup.pvpiHeading')}
              </p>
              <p>{t('setup.pvpiText')}</p>
              <p>
                {t('setup.prescriptionHeading')} {t('setup.prescriptionText')}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saveState === 'saving'}>
            {saveState === 'saving' ? t('setup.saving') : t('setup.saveButton')}
          </Button>
          <Button type="button" variant="outline" onClick={handleCheck}>
            {t('setup.checkButton')}
          </Button>
          <Button type="button" variant="ghost" onClick={handleReset}>
            {t('setup.resetDemo')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            aria-expanded={previewOpen}
            onClick={() => setPreviewOpen((open) => !open)}
          >
            {previewOpen ? t('setup.hidePreview') : t('setup.showPreview')}
          </Button>
        </div>

        {saveState === 'saved' ? (
          <p
            role="status"
            className="rounded-md border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm text-foreground"
          >
            {t('setup.savedMessage')}
          </p>
        ) : null}

        {saveState === 'error' ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
          >
            {t('setup.saveError')}
          </p>
        ) : null}
      </form>

      {previewOpen ? (
        <div className="lg:sticky lg:top-4">
          <OwnerSetupPreview base={selectedBranch} draft={draft} />
        </div>
      ) : null}
    </section>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'email';
  maxLength?: number;
  required?: boolean;
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  inputMode,
  maxLength,
  required,
}: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </Label>
      <Input
        id={id}
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  rows = 3,
}: TextAreaFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
