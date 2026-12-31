import { useTranslation } from 'react-i18next';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function HomePage() {
  const { t } = useTranslation('public');
  return (
    <PublicLayout>
      <section className="py-2">{t('homeTitle')}</section>
    </PublicLayout>
  );
}
