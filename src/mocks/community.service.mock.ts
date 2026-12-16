import type {
  IBadge,
  ICommunityEvent,
  IFetchEventsParams,
  IPageResponse,
} from '../types';
import { MOCK_BADGES } from './badges.mock';
import { mockDelay } from './delay';
import { MOCK_EVENTS } from './events.mock';

export async function mockFetchBadges(): Promise<IBadge[]> {
  await mockDelay(120);
  return [...MOCK_BADGES];
}

export async function mockFetchEvents(
  params: IFetchEventsParams = {},
): Promise<IPageResponse<ICommunityEvent>> {
  await mockDelay(140);
  const { search = '', page = 1, size = 20 } = params;
  const q = search.trim().toLowerCase();
  const filtered = MOCK_EVENTS.filter(
    (e) =>
      !q ||
      e.titleEn.toLowerCase().includes(q) ||
      e.titleBg.toLowerCase().includes(q),
  );
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * size;
  return {
    content: filtered.slice(start, start + size),
    page: safePage,
    size,
    totalElements: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / size)),
  };
}

export async function mockFetchEventById(id: string): Promise<ICommunityEvent> {
  await mockDelay(120);
  const found = MOCK_EVENTS.find((e) => e.id === id);
  if (!found) {
    throw new Error('Event not found.');
  }
  return found;
}
