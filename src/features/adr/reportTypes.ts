export const PVPI_HELPLINE = '1800-180-3024';
export const PVPI_HELPLINE_TEL = 'tel:18001803024';

export const WHEN_STARTED_OPTIONS = [
  'today',
  'yesterday',
  'few_days',
  'about_week',
  'over_week',
] as const;

export type WhenStartedOption = (typeof WHEN_STARTED_OPTIONS)[number];

export const AGE_GROUP_OPTIONS = [
  'child',
  'teen',
  'adult',
  'older_adult',
] as const;

export type AgeGroupOption = (typeof AGE_GROUP_OPTIONS)[number];

export interface AdrFormValues {
  medicine: string;
  whatHappened: string;
  whenStarted: WhenStartedOption | '';
  ageGroup: AgeGroupOption | '';
}

export const INITIAL_ADR_FORM_VALUES: AdrFormValues = {
  medicine: '',
  whatHappened: '',
  whenStarted: '',
  ageGroup: '',
};
