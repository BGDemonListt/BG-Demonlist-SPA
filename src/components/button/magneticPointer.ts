import type { PointerEvent } from 'react';

const MAX_OFFSET = 8;

function reset(event: { currentTarget: HTMLElement }) {
  event.currentTarget.style.removeProperty('--magnetic-x');
  event.currentTarget.style.removeProperty('--magnetic-y');
}

export const magneticPointer = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = event.currentTarget;
    const { left, top, width, height } = target.getBoundingClientRect();
    const offset = (position: number, center: number) =>
      Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, (position - center) * 0.22));

    target.style.setProperty('--magnetic-x', `${offset(event.clientX, left + width / 2)}px`);
    target.style.setProperty('--magnetic-y', `${offset(event.clientY, top + height / 2)}px`);
  },
  onPointerLeave: reset,
  onPointerCancel: reset,
  onBlur: reset,
};
