import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export interface SampleDataRibbonProps {
  className?: string;
}

export function SampleDataRibbon({ className }: SampleDataRibbonProps) {
  const { t } = useTranslation('public');

  return (
    <div
      role="status"
      className={cn(
        'border-b border-border bg-secondary px-4 py-1.5 text-center text-xs font-medium tracking-wide text-secondary-foreground',
        className,
      )}
    >
      {t('sampleDataRibbon')}
    </div>
  );
}
