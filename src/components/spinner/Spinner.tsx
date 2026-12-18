import { useTranslation } from 'react-i18next';
import { cn } from '../../utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-7 h-7 border-2',
  lg: 'w-11 h-11 border-[3px]',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const { t } = useTranslation();

  return (
    <span
      role="status"
      aria-label={t('common.loading')}
      className={cn(
        'inline-block rounded-full border-box-outline border-t-red animate-spin',
        SIZE_CLASSES[size],
        className,
      )}
    />
  );
}

export default Spinner;
