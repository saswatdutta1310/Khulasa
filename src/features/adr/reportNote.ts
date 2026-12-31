import type {
  AdrFormValues,
  AgeGroupOption,
  WhenStartedOption,
} from './reportTypes';

export type NoteLanguage = 'en' | 'hi';

const WHEN_LABELS: Record<NoteLanguage, Record<WhenStartedOption, string>> = {
  en: {
    today: 'Today',
    yesterday: 'Yesterday',
    few_days: '2–3 days ago',
    about_week: 'About a week ago',
    over_week: 'More than a week ago',
  },
  hi: {
    today: 'आज',
    yesterday: 'कल',
    few_days: '2–3 दिन पहले',
    about_week: 'लगभग एक सप्ताह पहले',
    over_week: 'एक सप्ताह से अधिक पहले',
  },
};

const AGE_LABELS: Record<NoteLanguage, Record<AgeGroupOption, string>> = {
  en: {
    child: 'Child (under 12)',
    teen: 'Teen (12–17)',
    adult: 'Adult (18–59)',
    older_adult: 'Older adult (60+)',
  },
  hi: {
    child: 'बच्चा (12 से कम)',
    teen: 'किशोर (12–17)',
    adult: 'वयस्क (18–59)',
    older_adult: 'वरिष्ठ (60+)',
  },
};

export function buildPvpiReadoutNote(
  values: AdrFormValues,
  lang: NoteLanguage,
): string {
  const parts: string[] = [];
  const medicine = values.medicine.trim();
  const whatHappened = values.whatHappened.trim();

  if (lang === 'hi') {
    parts.push(
      'नमस्ते, मैं दवा के संभावित दुष्प्रभाव की जानकारी साझा करने के लिए कॉल कर रहा/रही हूँ।',
    );
    if (medicine) {
      parts.push(`दवा: ${medicine}।`);
    }
    if (whatHappened) {
      parts.push(`क्या हुआ: ${whatHappened}।`);
    }
    if (values.whenStarted) {
      parts.push(`कब शुरू हुआ: ${WHEN_LABELS.hi[values.whenStarted]}।`);
    }
    if (values.ageGroup) {
      parts.push(`आयु वर्ग: ${AGE_LABELS.hi[values.ageGroup]}।`);
    }
    if (parts.length === 1) {
      parts.push('मैं विवरण कॉल पर बताऊँगा/बताऊँगी।');
    }
    return parts.join(' ');
  }

  parts.push(
    'Hello, I am calling to share a suspected medicine side-effect note.',
  );
  if (medicine) {
    parts.push(`Medicine: ${medicine}.`);
  }
  if (whatHappened) {
    parts.push(`What happened: ${whatHappened}.`);
  }
  if (values.whenStarted) {
    parts.push(`Started: ${WHEN_LABELS.en[values.whenStarted]}.`);
  }
  if (values.ageGroup) {
    parts.push(`Age group: ${AGE_LABELS.en[values.ageGroup]}.`);
  }
  if (parts.length === 1) {
    parts.push('I will share the details on the call.');
  }
  return parts.join(' ');
}
