import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

export default function ProofPage() {
  const { t } = useTranslation('public');
  const { slug } = useParams();
  return (
    <section className="p-6">
      {t('proofTitle')}: {slug}
    </section>
  );
}
