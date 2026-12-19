import { useLayoutEffect, useMemo, useRef } from 'react';
import { useDemonThumbnail } from '../../../hooks/demons/useDemonThumbnail';
import type { IDemonSummary } from '../../../types';
import { cn } from '../../../utils';
import { WHEEL_LANDING_INDEX } from '../utils/rouletteStorage';

const CARD_WIDTH = 240;
const CARD_GAP = 14;
const SLOT_STEP = CARD_WIDTH + CARD_GAP;
const SPIN_ANIMATION_MS = 2150;

function RouletteWheelCard({
  demon,
  isWinner,
}: {
  demon: IDemonSummary;
  isWinner: boolean;
}) {
  const { imgSrc, handleImageError, handleImageLoad } = useDemonThumbnail(demon);

  return (
    <div
      style={{ width: `${CARD_WIDTH}px` }}
      className={cn(
        'relative shrink-0 h-[84px] rounded-xl border-2 overflow-hidden bg-content-box flex items-center justify-center px-3 transition-colors',
        isWinner
          ? 'border-red shadow-[0_0_20px_rgba(249,19,62,0.28)]'
          : 'border-box-outline',
      )}
    >
      {imgSrc && (
        <img
          src={imgSrc}
          alt=""
          aria-hidden="true"
          onLoad={handleImageLoad}
          onError={handleImageError}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-dark-bg/85 via-dark-bg/45 to-dark-bg/55 pointer-events-none"
      />
      <span className="relative z-10 text-white font-semibold text-base sm:text-lg text-center truncate drop-shadow">
        {demon.name}
      </span>
    </div>
  );
}

interface RouletteWheelProps {
  demons: IDemonSummary[];
  wheelStrip: IDemonSummary[];
  isSpinning: boolean;
  spinId: number;
}

export function RouletteWheel({
  demons,
  wheelStrip,
  isSpinning,
  spinId,
}: RouletteWheelProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  const previewItems = useMemo(
    () => (wheelStrip.length > 0 ? wheelStrip : demons.slice(0, 8)),
    [wheelStrip, demons],
  );

  const startOffsetPx = CARD_WIDTH / 2;
  const targetOffsetPx = WHEEL_LANDING_INDEX * SLOT_STEP + CARD_WIDTH / 2;
  const idleOffsetPx =
    Math.min(1, Math.max(0, previewItems.length - 1)) * SLOT_STEP +
    CARD_WIDTH / 2;

  const restingOffsetPx = wheelStrip.length > 0 ? targetOffsetPx : idleOffsetPx;
  const restingTransform = `translate3d(${-restingOffsetPx}px, -50%, 0)`;

  useLayoutEffect(() => {
    const el = stripRef.current;
    if (!el || spinId === 0 || !isSpinning || wheelStrip.length === 0) {
      return;
    }

    if (typeof el.animate !== 'function') {
      return;
    }

    const anim = el.animate(
      [
        { transform: `translate3d(${-startOffsetPx}px, -50%, 0)` },
        { transform: `translate3d(${-targetOffsetPx}px, -50%, 0)` },
      ],
      {
        duration: SPIN_ANIMATION_MS,
        easing: 'cubic-bezier(0.12, 0.85, 0.18, 1)',
        fill: 'forwards',
      },
    );

    return () => {
      anim.cancel();
    };
  }, [spinId, isSpinning, wheelStrip.length, startOffsetPx, targetOffsetPx]);

  return (
    <div className="relative w-full max-w-full min-w-0 h-[116px] rounded-2xl bg-box border-2 border-box-outline overflow-hidden bgdl-skeleton-reveal">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[11px] border-r-[11px] border-t-[14px] border-l-transparent border-r-transparent border-t-red"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[11px] border-r-[11px] border-b-[14px] border-l-transparent border-r-transparent border-b-red"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-box via-box/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-box via-box/80 to-transparent"
      />

      {/* Absolutely positioned strip contributes 0px intrinsic width and centers on left: 50% */}
      <div
        ref={stripRef}
        className="absolute top-1/2 left-1/2 flex items-center will-change-transform"
        style={{
          gap: `${CARD_GAP}px`,
          transform: restingTransform,
        }}
      >
        {previewItems.map((demon, idx) => {
          const isWinner =
            wheelStrip.length > 0 && idx === WHEEL_LANDING_INDEX && !isSpinning;

          return (
            <RouletteWheelCard
              key={`${demon.id}-${idx}`}
              demon={demon}
              isWinner={isWinner}
            />
          );
        })}
      </div>
    </div>
  );
}

export default RouletteWheel;
