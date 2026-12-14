import { BulgarianRegion } from '../../../types';
import type { IBulgariaMapPath } from './bulgariaMapPaths';

interface MapBorderOverlayProps {
  activeOblast: IBulgariaMapPath | null;
  hoveredOblast: IBulgariaMapPath | null;
  sofiaCityPath: IBulgariaMapPath | null;
}

export function MapBorderOverlay({
  activeOblast,
  hoveredOblast,
  sofiaCityPath,
}: MapBorderOverlayProps) {
  return (
    <>
      {/* Layer 2: Active & hovered crimson borders drawn above all neighboring oblasts */}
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
            {hoveredOblast.region === BulgarianRegion.SOFIA && sofiaCityPath && (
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
            {activeOblast.region === BulgarianRegion.SOFIA && sofiaCityPath && (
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

      {/* Focused circular spotlight on selected oblast */}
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
    </>
  );
}

export default MapBorderOverlay;
