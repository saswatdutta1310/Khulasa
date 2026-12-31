import { useTranslation } from 'react-i18next';

export default function HomePage() {
  const { t } = useTranslation('public');
  return <section className="p-6">{t('homeTitle')}</section>;
}
