import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

export default function ReportPage() {
  const { t } = useTranslation('owner');
  const { slug } = useParams();
  return (
    <section className="p-6">
      {t('reportTitle')}: {slug}
    </section>
  );
}
