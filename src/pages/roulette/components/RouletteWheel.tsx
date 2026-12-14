import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import type { IDemonSummary } from '../../../types';
import { cn, getYouTubeThumbnailUrl } from '../../../utils';
import { WHEEL_LANDING_INDEX } from '../utils/rouletteStorage';

const CARD_WIDTH = 280;
const CARD_GAP = 16;
const SLOT_STEP = CARD_WIDTH + CARD_GAP;

interface RouletteWheelProps {
  demons: IDemonSummary[];
  wheelStrip: IDemonSummary[];
  isSpinning: boolean;
  spinId: number;
  canSpin: boolean;
  onSpin: () => void;
}

export function RouletteWheel({
  demons,
  wheelStrip,
  isSpinning,
  spinId,
  canSpin,
  onSpin,
}: RouletteWheelProps) {
  const { t } = useTranslation();
  const [animateToTarget, setAnimateToTarget] = useState(false);

  const previewItems = useMemo(() => {
    if (wheelStrip.length > 0) return wheelStrip;
    return demons.slice(0, 8);
  }, [wheelStrip, demons]);

  useEffect(() => {
    if (spinId === 0) return;
    let frame2 = 0;
    const frame1 = window.requestAnimationFrame(() => {
      setAnimateToTarget(false);
      frame2 = window.requestAnimationFrame(() => {
        setAnimateToTarget(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(frame1);
      if (frame2) window.cancelAnimationFrame(frame2);
    };
  }, [spinId]);

  const targetOffsetPx = WHEEL_LANDING_INDEX * SLOT_STEP + CARD_WIDTH / 2;
  const idleOffsetPx = Math.min(1, Math.max(0, previewItems.length - 1)) * SLOT_STEP + CARD_WIDTH / 2;

  const translateX =
    wheelStrip.length === 0
      ? `calc(50% - ${idleOffsetPx}px)`
      : animateToTarget
        ? `calc(50% - ${targetOffsetPx}px)`
        : `calc(50% - ${CARD_WIDTH / 2}px)`;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full rounded-2xl bg-box border-2 border-box-outline py-5 overflow-hidden">
        {/* Top & bottom crimson pointer triangles matching Figma */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[16px] border-l-transparent border-r-transparent border-t-red"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-b-[16px] border-l-transparent border-r-transparent border-b-red"
        />

        {/* Left & right vignette edge masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-40 z-10 bg-gradient-to-r from-box via-box/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-40 z-10 bg-gradient-to-l from-box via-box/80 to-transparent"
        />

        {/* Horizontal Strip */}
        <div
          className={cn(
            'flex items-center',
            animateToTarget &&
              'transition-transform duration-[2800ms] ease-[cubic-bezier(0.12,0.85,0.18,1)]',
          )}
          style={{
            gap: `${CARD_GAP}px`,
            transform: `translateX(${translateX})`,
          }}
        >
          {previewItems.map((demon, idx) => {
            const thumb =
              demon.thumbnailUrl ||
              getYouTubeThumbnailUrl(demon.youtubeUrl, 'hqdefault');
            const isWinnerSlot =
              wheelStrip.length > 0 && idx === WHEEL_LANDING_INDEX && !isSpinning;

            return (
              <div
                key={`${demon.id}-${idx}`}
                style={{ width: `${CARD_WIDTH}px` }}
                className={cn(
                  'relative shrink-0 h-[92px] rounded-xl border-2 overflow-hidden bg-content-box flex items-center justify-center px-4 transition-colors',
                  isWinnerSlot ? 'border-red shadow-[0_0_24px_rgba(249,19,62,0.28)]' : 'border-box-outline',
                )}
              >
                {thumb && (
                  <img
                    src={thumb}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-dark-bg/85 via-dark-bg/45 to-dark-bg/55 pointer-events-none"
                />
                <span className="relative z-10 text-white font-semibold text-lg sm:text-xl text-center truncate drop-shadow">
                  {demon.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <Button
        type="button"
        variant="primary"
        size="md"
        disabled={!canSpin}
        isLoading={isSpinning}
        onClick={onSpin}
        className="min-w-[200px]"
      >
        {isSpinning ? t('roulette.spinning') : t('roulette.spinButton')}
      </Button>
    </div>
  );
}

export default RouletteWheel;
