import { useLayoutEffect, useRef, useState, type CSSProperties, type PropsWithChildren, type ReactNode } from 'react';
import { cn } from '../../utils';
import SkeletonLoading from './SkeletonLoading';

const SHOW_DELAY_MS = 100;
const FADE_IN_MS = 100;
const HANDOFF_MS = 200;
const PLACEHOLDER_TIMING = {
  '--skeleton-delay': `${SHOW_DELAY_MS}ms`,
  '--skeleton-fade-in': `${FADE_IN_MS}ms`,
} as CSSProperties;

interface SkeletonHandoffProps extends PropsWithChildren {
  fallback: ReactNode;
  isLoading: boolean;
  className?: string;
  announce?: boolean;
}

export default function SkeletonHandoff({ fallback, isLoading, className, announce = true, children }: SkeletonHandoffProps) {
  const [phase, setPhase] = useState<'pending' | 'reveal' | 'ready'>(isLoading ? 'pending' : 'ready');
  const frame = useRef<HTMLDivElement>(null);
  const placeholder = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const pendingSince = useRef(0);

  if (isLoading && phase !== 'pending') setPhase('pending');
  if (!isLoading && phase === 'pending') setPhase('reveal');

  useLayoutEffect(() => {
    if (phase === 'pending') {
      pendingSince.current = performance.now();
      return;
    }
    if (phase !== 'reveal' || !frame.current || !placeholder.current || !content.current) return;

    const elapsed = performance.now() - pendingSince.current - SHOW_DELAY_MS;
    const opacity = Math.max(0, Math.min(1, elapsed / FADE_IN_MS));
    if (!opacity || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const cleanupFrame = requestAnimationFrame(() => setPhase('ready'));
      return () => cancelAnimationFrame(cleanupFrame);
    }

    const previousHeight = placeholder.current.offsetHeight;
    const nextHeight = content.current.offsetHeight;
    const timing: KeyframeAnimationOptions = { duration: HANDOFF_MS, easing: 'ease-out', fill: 'both' };
    const fade = placeholder.current.animate([{ opacity }, { opacity: 0 }], timing);
    const reveal = content.current.animate([{ opacity: 1 - opacity * 0.65 }, { opacity: 1 }], timing);
    // Let taller content take its full space immediately. Release extra placeholder space gradually.
    const resize = previousHeight > nextHeight
      ? frame.current.animate([{ minHeight: `${previousHeight}px` }, { minHeight: `${nextHeight}px` }], timing)
      : undefined;
    fade.onfinish = () => setPhase('ready');

    return () => {
      fade.onfinish = null;
      fade.cancel();
      reveal.cancel();
      resize?.cancel();
    };
  }, [phase]);

  return (
    <div ref={frame} className={cn('bgdl-handoff', className)} data-handoff={phase}>
      {isLoading && announce && <SkeletonLoading />}
      <div ref={content} className="bgdl-handoff-content" hidden={isLoading}>
        {children}
      </div>
      {phase !== 'ready' && (
        <div ref={placeholder} className="bgdl-handoff-placeholder" style={PLACEHOLDER_TIMING} aria-hidden="true" inert>
          {fallback}
        </div>
      )}
    </div>
  );
}
