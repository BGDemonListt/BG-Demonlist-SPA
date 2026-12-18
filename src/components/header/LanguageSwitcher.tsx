import { useTranslation } from 'react-i18next';
import { Locale } from '../../types';
import { cn } from '../../utils';

interface LanguageSwitcherProps {
  currentLang: Locale;
  onChange: (lang: Locale) => void;
  compact?: boolean;
}

export function LanguageSwitcher({
  currentLang,
  onChange,
  compact = false,
}: LanguageSwitcherProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'flex items-center font-semibold select-none',
        compact ? 'gap-1 text-xs' : 'gap-1.5 text-sm',
      )}
      aria-label={t('common.languageSwitcher')}
    >
      <button
        type="button"
        onClick={() => onChange(Locale.BG)}
        aria-pressed={currentLang === Locale.BG}
        className={cn(
          'cursor-pointer transition-colors',
          compact && 'px-1',
          currentLang === Locale.BG
            ? 'text-white'
            : 'text-text-gray hover:text-white',
        )}
      >
        BG
      </button>
      <span className="text-text-gray">/</span>
      <button
        type="button"
        onClick={() => onChange(Locale.EN)}
        aria-pressed={currentLang === Locale.EN}
        className={cn(
          'cursor-pointer transition-colors',
          compact && 'px-1',
          currentLang === Locale.EN
            ? 'text-white'
            : 'text-text-gray hover:text-white',
        )}
      >
        EN
      </button>
    </div>
  );
}

export default LanguageSwitcher;
