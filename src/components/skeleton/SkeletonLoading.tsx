import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';

export default function SkeletonLoading({ children, label }: PropsWithChildren<{ label?: string }>) {
  const { t } = useTranslation();

  return (
    <>
      <span className="sr-only" role="status">{label ?? t('common.loading')}</span>
      {children}
    </>
  );
}
