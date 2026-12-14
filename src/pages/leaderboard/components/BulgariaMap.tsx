import { MapPin, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { BulgarianRegion, Locale, type IRegion } from '../../../types';
import { BULGARIA_MAP_PATHS } from '../data/bulgariaMapPaths';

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

  const isBg = !i18n.language?.toLowerCase().startsWith(Locale.EN);

  const regionMap = useMemo(() => {
    const map = new Map<BulgarianRegion, IRegion>();
    regions.forEach((r) => map.set(r.code, r));
    return map;
  }, [regions]);

  const activeOblast = useMemo(() => {
    if (!selectedRegion) return null;
    return BULGARIA_MAP_PATHS.find((p) => p.region === selectedRegion) ?? null;
  }, [selectedRegion]);

  const hoveredOblast = useMemo(() => {
    if (!hoveredRegion || hoveredRegion === selectedRegion) return null;
    return BULGARIA_MAP_PATHS.find((p) => p.region === hoveredRegion) ?? null;
  }, [hoveredRegion, selectedRegion]);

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

  const getRegionLabel = (region: IRegion | null) => {
    if (!region) return t('leaderboard.allBulgaria');
    return isBg ? region.nameBg : region.name;
  };

  const handleRegionClick = (region: BulgarianRegion) => {
    onSelectRegion(selectedRegion === region ? null : region);
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center select-none">
      {/* Interactive SVG Map inside Dashed Radar Spotlight */}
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

          {/* Subtle ambient dark radar backdrop */}
          <circle cx="280" cy="182" r="332" fill="url(#bgdl-radar-glow)" />

          {/* Outer dashed radar circle (full Bulgaria mode) */}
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

          {/* Layer 1: Interactive 28 oblast fills & base borders (Sofia-city sits on top of Sofia Province) */}
          <g>
            {BULGARIA_MAP_PATHS.map((oblast) => {
              const isSelected = selectedRegion === oblast.region;
              const isHovered = hoveredRegion === oblast.region;
              const meta = regionMap.get(oblast.region) ?? null;
              const label = getRegionLabel(meta);

              const fill = isSelected
                ? 'rgba(249, 19, 62, 0.36)'
                : isHovered
                  ? 'rgba(249, 19, 62, 0.18)'
                  : '#14141a';

              return (
                <path
                  key={oblast.id}
                  d={oblast.d}
                  fill={fill}
                  stroke="#313140"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredRegion(oblast.region)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onFocus={() => setHoveredRegion(oblast.region)}
                  onBlur={() => setHoveredRegion(null)}
                  onClick={() => handleRegionClick(oblast.region)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleRegionClick(oblast.region);
                    }
                  }}
                  className="cursor-pointer transition-colors duration-200 focus:outline-none"
                />
              );
            })}
          </g>

          {/* Layer 2: Active & hovered crimson border overlay drawn above all neighboring oblasts */}
          <g className="pointer-events-none">
            {hoveredOblast && (
              <>
                <path
                  d={hoveredOblast.d}
                  fill="none"
                  stroke="#f9133e"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={0.85}
                />
                {hoveredOblast.region === BulgarianRegion.SOFIA &&
                  sofiaCityPath && (
                    <path
                      d={sofiaCityPath.d}
                      fill="none"
                      stroke="#f9133e"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity={0.75}
                    />
                  )}
              </>
            )}

            {activeOblast && (
              <>
                <path
                  d={activeOblast.d}
                  fill="none"
                  stroke="#f9133e"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {activeOblast.region === BulgarianRegion.SOFIA &&
                  sofiaCityPath && (
                    <path
                      d={sofiaCityPath.d}
                      fill="none"
                      stroke="#f9133e"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
              </>
            )}
          </g>

          {/* Focused circular spotlight on selected oblast (matching Figma map Variants 2 & 3) */}
          {activeOblast && (
            <g className="pointer-events-none">
              <circle
                cx={activeOblast.cx}
                cy={activeOblast.cy}
                r="76"
                fill="url(#bgdl-spotlight-glow)"
                stroke="#403131"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="transition-all duration-300"
              />
              <circle
                cx={activeOblast.cx}
                cy={activeOblast.cy}
                r="4"
                fill="#f9133e"
              />
            </g>
          )}
        </svg>

        {/* Active / Hovered Region Status Pill */}
        <div className="absolute bottom-2 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-4 py-2 rounded-full bg-box/95 border border-box-outline shadow-xl backdrop-blur-xs whitespace-nowrap">
          {displayRegion ? (
            <RegionFlag region={displayRegion} size="sm" />
          ) : (
            <MapPin size={15} className="text-red shrink-0" />
          )}

          <span className="text-xs sm:text-sm font-semibold text-white">
            {getRegionLabel(displayRegion)}
          </span>

          {selectedRegion && (
            <button
              type="button"
              onClick={() => onSelectRegion(null)}
              title={t('leaderboard.resetRegion')}
              aria-label={t('leaderboard.resetRegion')}
              className="ml-1 pl-2 border-l border-box-outline text-xs font-semibold text-text-gray hover:text-red inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>{t('leaderboard.allShort')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default BulgariaMap;
