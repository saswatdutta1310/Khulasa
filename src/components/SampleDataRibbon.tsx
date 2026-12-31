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
        'border-b border-rule bg-secondary px-4 py-1.5 text-center font-mono text-[10px] font-medium tracking-[0.16em] text-secondary-foreground uppercase',
        className,
      )}
    >
      {t('sampleDataRibbon')}
    </div>
  );
}
