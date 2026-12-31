import { useTranslation } from 'react-i18next';

export default function NotFoundPage() {
  const { t } = useTranslation('public');
  return <section className="p-6">{t('notFoundTitle')}</section>;
}
