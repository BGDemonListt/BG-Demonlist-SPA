import { RecordSubmissionStatus, type IPageResponse } from '../types';
import type {
  IMapPack,
  IMapPackBonusPreviewRequest,
  IMapPackProgress,
  IMapPackRequest,
  IMapPackTier,
  IMapPackTierRequest,
  MapPackTierDirection,
} from '../types/interfaces/map-pack.interface';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_PLAYERS } from './players.mock';
import { MOCK_RECORDS } from './records.mock';

const tiers = new Map<string, IMapPackTier>([
  ['bronze', { id: 'bronze', name: 'Bronze', color: '#FDBA74', position: 1 }],
  ['silver', { id: 'silver', name: 'Silver', color: '#67E8F9', position: 2 }],
  ['gold', { id: 'gold', name: 'Gold', color: '#FDE047', position: 3 }],
]);
const packs = new Map<string, IMapPackRequest>([
  ['summit', { name: 'Summit Run', tierId: 'gold', demonIds: ['demon-1', 'demon-6', 'demon-7'] }],
  ['afterburn', { name: 'Afterburn', tierId: 'gold', demonIds: ['demon-3', 'demon-5', 'demon-6'] }],
  ['undertow', { name: 'Undertow', tierId: 'silver', demonIds: ['demon-51', 'demon-52', 'demon-64'] }],
]);
const recordedFixtureClears = new Set(MOCK_RECORDS.map(({ holder, demon }) => holder.id + '/' + demon.id));

function detail(id: string, entry: IMapPackRequest): IMapPack {
  const levels = entry.demonIds.map((demonId) => {
    const demon = MOCK_DEMONS.find(({ id: candidate }) => candidate === demonId);
    if (!demon) throw new Error('One of these levels is unavailable.');
    return { id: demon.id, levelId: demon.levelId, name: demon.levelTitle, position: demon.position, points: demon.points };
  });
  return {
    pack: {
      id,
      name: entry.name,
      tier: requireTier(entry.tierId),
      levelCount: levels.length,
      bonusPoints: 0.1 * levels.reduce((total, level) => total + level.points, 0),
    },
    levels,
  };
}

function paginate<T>(items: T[], page: number, size: number): IPageResponse<T> {
  return {
    content: items.slice((page - 1) * size, page * size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  };
}

function clearedIds(playerId?: string) {
  const player = MOCK_PLAYERS.find(({ id }) => id === playerId);
  const ids = new Set(player?.completedDemons.map(({ id }) => id)
    .filter((id) => !recordedFixtureClears.has(playerId + '/' + id)));
  for (const record of MOCK_RECORDS) {
    if (record.holder.id === playerId && record.status === RecordSubmissionStatus.ACCEPTED && record.progress === 100) {
      ids.add(record.demon.id);
    }
  }
  return ids;
}

function progress(cleared: Set<string>): IMapPackProgress[] {
  return [...packs].map(([id, entry]) => {
    const { pack } = detail(id, entry);
    const completedLevelCount = entry.demonIds.filter((levelId) => cleared.has(levelId)).length;
    return { pack, completedLevelCount, earnedBonusPoints: completedLevelCount === pack.levelCount ? pack.bonusPoints : 0 };
  }).filter((entry) => entry.completedLevelCount > 0);
}

function bonus(cleared: Set<string>) {
  return progress(cleared).reduce((total, entry) => total + entry.earnedBonusPoints, 0);
}

export function mockMapPackBonus(playerId: string) {
  return bonus(clearedIds(playerId));
}

export function mockPackNamesUsingLevel(demonId: string) {
  return [...packs.values()].filter((pack) => pack.demonIds.includes(demonId)).map((pack) => pack.name).sort();
}

export async function mockFetchMapPacks(name: string, page: number, size: number, tierId?: string) {
  await mockDelay(300);
  const search = name.trim().toLowerCase();
  const items = [...packs].filter(([, entry]) => entry.name.toLowerCase().includes(search) && (!tierId || entry.tierId === tierId))
    .map(([id, entry]) => detail(id, entry).pack)
    .sort((a, b) => a.tier.position - b.tier.position || a.name.localeCompare(b.name));
  return paginate(items, page, size);
}

export async function mockFetchMapPack(id: string) {
  await mockDelay(240);
  const entry = packs.get(id);
  if (!entry) throw new Error('Map pack not found.');
  return detail(id, entry);
}

export async function mockFetchMapPackProgress(playerId: string, page: number) {
  await mockDelay(240);
  const items = progress(clearedIds(playerId)).sort((a, b) =>
    Number(b.completedLevelCount === b.pack.levelCount) - Number(a.completedLevelCount === a.pack.levelCount)
    || a.pack.name.localeCompare(b.pack.name));
  return paginate(items, page, 20);
}

export async function mockPreviewMapPackBonus(request: IMapPackBonusPreviewRequest) {
  await mockDelay(120);
  const cleared = clearedIds(request.playerId);
  const currentBonusPoints = bonus(cleared);
  for (const id of request.removedDemonIds) cleared.delete(id);
  for (const id of request.addedDemonIds) cleared.add(id);
  return { currentBonusPoints, projectedBonusPoints: bonus(cleared) };
}

export async function mockSaveMapPack(id: string | undefined, request: IMapPackRequest) {
  await mockDelay(200);
  if (id && !packs.has(id)) throw new Error('Map pack not found.');
  if (!request.name.trim() || request.name.length > 100) {
    throw new Error('Provide a pack name.');
  }
  const levelCount = request.demonIds.length;
  if (levelCount < 3 || levelCount > 20 || new Set(request.demonIds).size !== levelCount) {
    throw new Error('Choose 3 to 20 different levels.');
  }
  const packId = id ?? crypto.randomUUID();
  const saved = detail(packId, request);
  packs.set(packId, request);
  return saved;
}

export async function mockDeleteMapPack(id: string) {
  await mockDelay(180);
  if (!packs.delete(id)) throw new Error('Map pack not found.');
}

function requireTier(id: string) {
  const tier = tiers.get(id);
  if (!tier) throw new Error('Map pack tier not found.');
  return tier;
}

function orderedTiers() {
  return [...tiers.values()].sort((a, b) => a.position - b.position);
}

export async function mockFetchTiers(page: number, size: number) {
  await mockDelay(200);
  return paginate(orderedTiers().map((tier) => ({
    tier, packCount: [...packs.values()].filter((pack) => pack.tierId === tier.id).length,
  })), page, size);
}

export async function mockSaveTier(id: string | undefined, request: IMapPackTierRequest) {
  await mockDelay(150);
  const name = request.name.trim();
  if (!name || name.length > 100 || !/^#[0-9a-f]{6}$/i.test(request.color)) throw new Error('Invalid tier.');
  if ([...tiers.values()].some((tier) => tier.id !== id && tier.name.toLowerCase() === name.toLowerCase())) {
    throw new Error('A map pack tier already uses this name.');
  }
  const position = id ? requireTier(id).position : (orderedTiers().at(-1)?.position ?? 0) + 1;
  const saved = { id: id ?? crypto.randomUUID(), name, color: request.color, position };
  tiers.set(saved.id, saved);
  return saved;
}

export async function mockMoveTier(id: string, direction: MapPackTierDirection) {
  await mockDelay(150);
  const ordered = orderedTiers();
  const tier = requireTier(id);
  const neighbor = ordered[ordered.indexOf(tier) + (direction === 'UP' ? -1 : 1)];
  if (neighbor) {
    tiers.set(tier.id, { ...tier, position: neighbor.position });
    tiers.set(neighbor.id, { ...neighbor, position: tier.position });
  }
}

export async function mockDeleteTier(id: string, replacementId?: string) {
  await mockDelay(150);
  requireTier(id);
  if (replacementId === id) throw new Error('The replacement must be a different tier.');
  const affected = [...packs].filter(([, pack]) => pack.tierId === id);
  if (replacementId) {
    requireTier(replacementId);
    for (const [packId, pack] of affected) packs.set(packId, { ...pack, tierId: replacementId });
  } else if (affected.length > 0) {
    throw new Error('Choose a replacement tier for the packs currently assigned to this tier.');
  }
  tiers.delete(id);
}
