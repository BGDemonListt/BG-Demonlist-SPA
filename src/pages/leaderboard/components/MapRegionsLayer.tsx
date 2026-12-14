import { BulgarianRegion, type IRegion } from '../../../types';
import { BULGARIA_MAP_PATHS } from './bulgariaMapPaths';

interface MapRegionsLayerProps {
  regionMap: Map<BulgarianRegion, IRegion>;
  selectedRegion: BulgarianRegion | null;
  hoveredRegion: BulgarianRegion | null;
  getRegionLabel: (region: IRegion | null) => string;
  onHoverChange: (region: BulgarianRegion | null) => void;
  onRegionClick: (region: BulgarianRegion) => void;
}

export function MapRegionsLayer({
  regionMap,
  selectedRegion,
  hoveredRegion,
  getRegionLabel,
  onHoverChange,
  onRegionClick,
}: MapRegionsLayerProps) {
  return (
    <g>
      {BULGARIA_MAP_PATHS.map((oblast) => {
        const isSelected = selectedRegion === oblast.region;
        const isHovered = hoveredRegion === oblast.region;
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
            aria-label={getRegionLabel(regionMap.get(oblast.region) ?? null)}
            aria-pressed={isSelected}
            onMouseEnter={() => onHoverChange(oblast.region)}
            onMouseLeave={() => onHoverChange(null)}
            onFocus={() => onHoverChange(oblast.region)}
            onBlur={() => onHoverChange(null)}
            onClick={() => onRegionClick(oblast.region)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onRegionClick(oblast.region);
              }
            }}
            className="cursor-pointer transition-colors duration-200 focus:outline-none"
          />
        );
      })}
    </g>
  );
}

export default MapRegionsLayer;
