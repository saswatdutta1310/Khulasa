import { useTranslation } from 'react-i18next';

export default function PoliciesPage() {
  const { t } = useTranslation('public');
  return <section className="p-6">{t('policiesTitle')}</section>;
}
