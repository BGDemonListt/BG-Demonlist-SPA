import { MapPin, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import type { IRegion } from '../../../types';

interface MapStatusPillProps {
  displayRegion: IRegion | null;
  label: string;
  hasSelection: boolean;
  onReset: () => void;
}

export function MapStatusPill({
  displayRegion,
  label,
  hasSelection,
  onReset,
}: MapStatusPillProps) {
  const { t } = useTranslation();

  return (
    <div className="absolute bottom-2 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-4 py-2 rounded-full bg-box/95 border border-box-outline shadow-xl backdrop-blur-xs whitespace-nowrap">
      {displayRegion ? (
        <RegionFlag region={displayRegion} size="sm" />
      ) : (
        <MapPin size={15} className="text-red shrink-0" />
      )}

      <span className="text-xs sm:text-sm font-semibold text-white">
        {label}
      </span>

      {hasSelection && (
        <button
          type="button"
          onClick={onReset}
          title={t('leaderboard.resetRegion')}
          aria-label={t('leaderboard.resetRegion')}
          className="ml-1 pl-2 border-l border-box-outline text-xs font-semibold text-text-gray hover:text-red inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw size={12} />
          <span>{t('leaderboard.allShort')}</span>
        </button>
      )}
    </div>
  );
}

export default MapStatusPill;
