import { useTranslation } from 'react-i18next';
import Button from '../button/Button';

interface QueryErrorProps {
  onRetry: () => void;
}

export default function QueryError({ onRetry }: QueryErrorProps) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="p-6 flex flex-col items-center gap-4 text-center">
      <p className="text-sm text-text-gray">{t('errors.loadFailed')}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t('errors.retry')}
      </Button>
    </div>
  );
}
