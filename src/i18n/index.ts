import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { ownerTranslations } from './owner';
import { publicTranslations } from './public';

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      public: publicTranslations.en,
      owner: ownerTranslations.en,
    },
    hi: {
      public: publicTranslations.hi,
      owner: ownerTranslations.hi,
    },
  },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'public',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
