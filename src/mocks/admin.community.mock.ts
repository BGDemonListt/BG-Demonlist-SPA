import {
  BadgeRule,
  type IBadge,
  type IBadgeRequest,
  type ICommunityEvent,
  type IEventRequest,
  type IFetchAdminEventsParams,
  type IPageResponse,
} from '../types';
import { MOCK_BADGES } from './badges.mock';
import { mockDelay } from './delay';
import { MOCK_EVENTS } from './events.mock';
import { MOCK_PLAYERS } from './players.mock';

export async function mockFetchAdminEvents(
  params: IFetchAdminEventsParams = {},
): Promise<IPageResponse<ICommunityEvent>> {
  await mockDelay(140);
  const { active = null, search = '', page = 1, size = 20 } = params;
  const q = search.trim().toLowerCase();
  const filtered = MOCK_EVENTS.filter((event) => {
    if (active !== null && event.active !== active) return false;
    if (!q) return true;
    return (
      event.titleEn.toLowerCase().includes(q) ||
      event.titleBg.toLowerCase().includes(q)
    );
  });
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

export async function mockCreateEvent(req: IEventRequest): Promise<ICommunityEvent> {
  await mockDelay(180);
  const created: ICommunityEvent = {
    id: `event-${Date.now()}`,
    titleBg: req.titleBg,
    titleEn: req.titleEn,
    descriptionBg: req.descriptionBg ?? null,
    descriptionEn: req.descriptionEn ?? null,
    demonId: req.demonId ?? null,
    badgeId: req.badgeId ?? null,
    bannerImage: req.bannerImage ?? undefined,
    badgeImage: req.badgeImage ?? undefined,
    startedAt: req.startedAt,
    endsAt: req.endsAt ?? null,
    active: req.active,
  };
  MOCK_EVENTS.unshift(created);
  return created;
}

export async function mockUpdateEvent(
  id: string,
  req: IEventRequest,
): Promise<ICommunityEvent> {
  await mockDelay(180);
  const index = MOCK_EVENTS.findIndex((e) => e.id === id);
  if (index === -1) throw new Error('Event not found.');
  const updated: ICommunityEvent = {
    ...MOCK_EVENTS[index],
    titleBg: req.titleBg,
    titleEn: req.titleEn,
    descriptionBg: req.descriptionBg ?? null,
    descriptionEn: req.descriptionEn ?? null,
    demonId: req.demonId ?? null,
    badgeId: req.badgeId ?? null,
    bannerImage: req.bannerImage ?? undefined,
    badgeImage: req.badgeImage ?? undefined,
    startedAt: req.startedAt,
    endsAt: req.endsAt ?? null,
    active: req.active,
  };
  MOCK_EVENTS[index] = updated;
  return updated;
}

export async function mockDeleteEvent(id: string): Promise<void> {
  await mockDelay(150);
  const index = MOCK_EVENTS.findIndex((e) => e.id === id);
  if (index !== -1) MOCK_EVENTS.splice(index, 1);
}

export async function mockCreateBadge(req: IBadgeRequest): Promise<IBadge> {
  await mockDelay(180);
  if (MOCK_BADGES.some((b) => b.code.toUpperCase() === req.code.toUpperCase())) {
    throw new Error('Badge code already exists.');
  }
  const created: IBadge = {
    id: `badge-${Date.now()}`,
    code: req.code,
    name: req.name,
    description: req.description ?? null,
    iconPath: req.iconPath ?? null,
    color: req.color ?? null,
    rule: BadgeRule.MANUAL,
    icon: 'medal',
  };
  MOCK_BADGES.push(created);
  return created;
}

export async function mockUpdateBadge(
  id: string,
  req: IBadgeRequest,
): Promise<IBadge> {
  await mockDelay(180);
  const index = MOCK_BADGES.findIndex((b) => b.id === id);
  if (index === -1) throw new Error('Badge not found.');
  const existing = MOCK_BADGES[index];
  if (
    existing.rule &&
    existing.rule !== BadgeRule.MANUAL &&
    req.code !== existing.code
  ) {
    throw new Error('Automatic badge codes cannot be changed.');
  }
  const updated: IBadge = {
    ...existing,
    code: req.code,
    name: req.name,
    description: req.description ?? null,
    iconPath: req.iconPath ?? null,
    color: req.color ?? null,
  };
  MOCK_BADGES[index] = updated;
  for (const player of MOCK_PLAYERS) {
    if (player.badges?.some((b) => b.id === id)) {
      player.badges = player.badges.map((b) => (b.id === id ? updated : b));
    }
  }
  return updated;
}

export async function mockDeleteBadge(id: string): Promise<void> {
  await mockDelay(150);
  const index = MOCK_BADGES.findIndex((b) => b.id === id);
  if (index !== -1) MOCK_BADGES.splice(index, 1);
  for (const player of MOCK_PLAYERS) {
    if (player.badges) {
      player.badges = player.badges.filter((b) => b.id !== id);
    }
  }
}

export async function mockAwardBadgeToPlayer(
  badgeId: string,
  playerId: string,
): Promise<void> {
  await mockDelay(150);
  const badge = MOCK_BADGES.find((b) => b.id === badgeId);
  const player = MOCK_PLAYERS.find((p) => p.id === playerId);
  if (!badge || !player) throw new Error('Badge or player not found.');
  if (badge.rule && badge.rule !== BadgeRule.MANUAL) {
    throw new Error('Automatic badges are computed from current standings and completions.');
  }
  const current = player.badges ?? [];
  if (!current.some((b) => b.id === badgeId)) {
    player.badges = [...current, badge];
  }
}

export async function mockRevokeBadgeFromPlayer(
  badgeId: string,
  playerId: string,
): Promise<void> {
  await mockDelay(150);
  const badge = MOCK_BADGES.find((b) => b.id === badgeId);
  const player = MOCK_PLAYERS.find((p) => p.id === playerId);
  if (!badge || !player) throw new Error('Badge or player not found.');
  if (badge.rule && badge.rule !== BadgeRule.MANUAL) {
    throw new Error('Automatic badges are computed from current standings and completions.');
  }
  player.badges = (player.badges ?? []).filter((b) => b.id !== badgeId);
}
