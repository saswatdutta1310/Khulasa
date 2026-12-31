import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export interface LanguageToggleProps {
  className?: string;
}

const LANGUAGES = [
  { code: 'en', labelKey: 'language.en', titleKey: 'language.switchToEn' },
  { code: 'hi', labelKey: 'language.hi', titleKey: 'language.switchToHi' },
] as const;

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { i18n, t } = useTranslation('public');
  const activeLang = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi')
    ? 'hi'
    : 'en';

  useEffect(() => {
    document.documentElement.lang = activeLang;
  }, [activeLang]);

  const handleSelect = (code: 'en' | 'hi') => {
    if (code === activeLang) {
      return;
    }
    void i18n.changeLanguage(code);
  };

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={cn(
        'inline-flex items-center rounded-md border border-border bg-background p-0.5',
        className,
      )}
    >
      {LANGUAGES.map(({ code, labelKey, titleKey }) => {
        const isActive = activeLang === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={isActive}
            aria-label={t(titleKey)}
            onClick={() => handleSelect(code)}
            className={cn(
              'rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t(labelKey)}
          </button>
        );
      })}
    </div>
  );
}
