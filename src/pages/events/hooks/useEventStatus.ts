import { useEffect, useState } from 'react';
import type { ICommunityEvent } from '../../../types';

export function useEventStatus(event: ICommunityEvent) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  if (now < new Date(event.startedAt).getTime()) return 'upcoming';
  if (event.endsAt && now > new Date(event.endsAt).getTime()) return 'ended';
  return 'ongoing';
}
