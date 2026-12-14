import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BulgarianRegion, type IRegion } from '../../../types';
import { getRegionDisplayName } from '../../../utils';
import { BULGARIA_MAP_PATHS } from './bulgariaMapPaths';
import MapBorderOverlay from './MapBorderOverlay';
import MapRegionsLayer from './MapRegionsLayer';
import MapStatusPill from './MapStatusPill';

interface BulgariaMapProps {
  regions: IRegion[];
  selectedRegion: BulgarianRegion | null;
  onSelectRegion: (region: BulgarianRegion | null) => void;
}

export function BulgariaMap({
  regions,
  selectedRegion,
  onSelectRegion,
}: BulgariaMapProps) {
  const { t, i18n } = useTranslation();
  const [hoveredRegion, setHoveredRegion] = useState<BulgarianRegion | null>(
    null,
  );

  const regionMap = useMemo(() => {
    const map = new Map<BulgarianRegion, IRegion>();
    regions.forEach((r) => map.set(r.code, r));
    return map;
  }, [regions]);

  const activeOblast = useMemo(
    () =>
      selectedRegion
        ? BULGARIA_MAP_PATHS.find((p) => p.region === selectedRegion) ?? null
        : null,
    [selectedRegion],
  );

  const hoveredOblast = useMemo(
    () =>
      hoveredRegion && hoveredRegion !== selectedRegion
        ? BULGARIA_MAP_PATHS.find((p) => p.region === hoveredRegion) ?? null
        : null,
    [hoveredRegion, selectedRegion],
  );

  const sofiaCityPath = useMemo(
    () =>
      BULGARIA_MAP_PATHS.find(
        (p) => p.region === BulgarianRegion.SOFIA_CITY,
      ) ?? null,
    [],
  );

  const displayRegionCode = hoveredRegion ?? selectedRegion;
  const displayRegion = displayRegionCode
    ? regionMap.get(displayRegionCode) ?? null
    : null;

  const getRegionLabel = (region: IRegion | null) =>
    region
      ? getRegionDisplayName(region, i18n.language)
      : t('leaderboard.allBulgaria');

  const handleRegionClick = (region: BulgarianRegion) => {
    onSelectRegion(selectedRegion === region ? null : region);
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center select-none">
      <div className="relative w-full max-w-[580px] xl:max-w-[660px] aspect-square flex items-center justify-center">
        <svg
          viewBox="-70 -168 700 700"
          className="w-full h-full overflow-visible"
          role="group"
          aria-label={t('leaderboard.mapAriaLabel')}
        >
          <defs>
            <radialGradient id="bgdl-radar-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1f1f2b" stopOpacity="0.65" />
              <stop offset="70%" stopColor="#14141a" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0c0d0f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="bgdl-spotlight-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f9133e" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#14141a" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0c0d0f" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="280" cy="182" r="332" fill="url(#bgdl-radar-glow)" />
          <circle
            cx="280"
            cy="182"
            r="332"
            fill="none"
            stroke="#313140"
            strokeWidth="1.5"
            strokeDasharray="10 10"
            className="transition-opacity duration-300"
            style={{ opacity: selectedRegion ? 0.25 : 0.8 }}
          />

          <MapRegionsLayer
            regionMap={regionMap}
            selectedRegion={selectedRegion}
            hoveredRegion={hoveredRegion}
            getRegionLabel={getRegionLabel}
            onHoverChange={setHoveredRegion}
            onRegionClick={handleRegionClick}
          />

          <MapBorderOverlay
            activeOblast={activeOblast}
            hoveredOblast={hoveredOblast}
            sofiaCityPath={sofiaCityPath}
          />
        </svg>

        <MapStatusPill
          displayRegion={displayRegion}
          label={getRegionLabel(displayRegion)}
          hasSelection={selectedRegion !== null}
          onReset={() => onSelectRegion(null)}
        />
      </div>
    </div>
  );
}

export default BulgariaMap;
