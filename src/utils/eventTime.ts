import type { TFunction } from 'i18next';
import type { ICommunityEvent } from '../types';

export function formatEventTimeLabel(
  event: ICommunityEvent,
  nowMs: number,
  t: TFunction,
): string {
  if (event.endsAt) {
    const remainingMs = Math.max(0, new Date(event.endsAt).getTime() - nowMs);
    if (remainingMs === 0) {
      return t('events.ended');
    }
    const totalMinutes = Math.floor(remainingMs / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
    return t('events.timeRemaining', { days, hours, minutes });
  }

  const elapsedMs = Math.max(0, nowMs - new Date(event.startedAt).getTime());
  const elapsedDays = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  if (elapsedDays >= 30) {
    const months = Math.max(1, Math.floor(elapsedDays / 30));
    return t('events.activeForMonths', { count: months });
  }
  return t('events.activeForDays', { count: Math.max(1, elapsedDays) });
}

export function getEventProgressPercent(
  event: ICommunityEvent,
  nowMs: number,
): number {
  if (typeof event.progressPercent === 'number') {
    return Math.min(100, Math.max(0, event.progressPercent));
  }
  if (!event.endsAt) return 100;
  const start = new Date(event.startedAt).getTime();
  const end = new Date(event.endsAt).getTime();
  if (end <= start) return 100;
  const pct = ((nowMs - start) / (end - start)) * 100;
  return Math.min(100, Math.max(5, Math.round(pct)));
}
