import { useTranslation } from 'react-i18next';

export default function ConsolePage() {
  const { t } = useTranslation('owner');
  return <section className="p-6">{t('consoleTitle')}</section>;
}
