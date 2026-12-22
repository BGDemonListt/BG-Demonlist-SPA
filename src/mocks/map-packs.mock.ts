import { RecordSubmissionStatus, type IPageResponse } from '../types';
import type {
  IMapPack,
  IMapPackBonusPreviewRequest,
  IMapPackProgress,
  IMapPackRequest,
} from '../types/interfaces/map-pack.interface';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_PLAYERS } from './players.mock';
import { MOCK_RECORDS } from './records.mock';

const packs = new Map<string, IMapPackRequest>([
  ['summit', { name: 'Summit Run', color: '#FB7185', demonIds: ['demon-1', 'demon-6', 'demon-7'] }],
  ['afterburn', { name: 'Afterburn', color: '#FDBA74', demonIds: ['demon-3', 'demon-5', 'demon-6'] }],
  ['undertow', { name: 'Undertow', color: '#67E8F9', demonIds: ['demon-51', 'demon-52', 'demon-64'] }],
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
      color: entry.color,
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

export async function mockFetchMapPacks(name: string, page: number, size: number) {
  await mockDelay(300);
  const search = name.trim().toLowerCase();
  const items = [...packs].filter(([, entry]) => entry.name.toLowerCase().includes(search))
    .map(([id, entry]) => detail(id, entry).pack).sort((a, b) => a.name.localeCompare(b.name));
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
  if (!request.name.trim() || request.name.length > 100 || !/^#[0-9a-f]{6}$/i.test(request.color)) {
    throw new Error('Provide a pack name and a valid hex color.');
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
