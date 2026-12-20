import { useTranslation } from 'react-i18next';

export default function SkeletonLoading() {
  const { t } = useTranslation();

  return <span className="sr-only" role="status">{t('common.loading')}</span>;
}
