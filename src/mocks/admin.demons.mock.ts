import {
  DemonDifficulty,
  LevelLength,
  type IDemonDetails,
  type IDemonRequest,
  type ISkillsetTag,
} from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_SKILLSET_TAGS } from './tags.mock';

export interface IGDLevelLookup {
  id: number;
  name: string;
  creatorPlayerId: number;
  description: string;
  demonDifficulty?: DemonDifficulty | null;
  length?: LevelLength | null;
  gameVersion?: number | null;
  creatorName?: string | null;
  songId?: number | null;
  song?: {
    id?: number;
    name?: string;
    authorName?: string;
    downloadUrl?: string;
  } | null;
}

export async function mockLookupGdLevel(levelId: string): Promise<IGDLevelLookup> {
  await mockDelay(250);
  const numId = Number(levelId);
  const existing = MOCK_DEMONS.find((d) => d.levelId === numId);
  if (existing) {
    return {
      id: existing.levelId,
      name: existing.levelTitle,
      creatorPlayerId: existing.creatorId,
      creatorName: existing.creatorName,
      description: existing.description,
      demonDifficulty: existing.difficulty,
      length: existing.length ?? LevelLength.LONG,
      gameVersion: typeof existing.gameVersion === 'number' ? existing.gameVersion : 22,
      songId: existing.musicId,
      song: {
        id: existing.musicId,
        name: existing.musicName,
        authorName: existing.musicCreatorName,
        downloadUrl: existing.musicUrl,
      },
    };
  }

  return {
    id: Number.isFinite(numId) && numId > 0 ? numId : 99999999,
    name: `GD Level #${levelId}`,
    creatorPlayerId: 123456,
    creatorName: 'GDCreator',
    description: 'Auto-filled from Geometry Dash servers (mock).',
    demonDifficulty: DemonDifficulty.EXTREME,
    length: LevelLength.LONG,
    gameVersion: 22,
    songId: 467339,
    song: {
      id: 467339,
      name: 'At the Speed of Light',
      authorName: 'Dimrain47',
      downloadUrl: 'https://www.newgrounds.com/audio/listen/467339',
    },
  };
}

export async function mockCreateDemon(
  request: IDemonRequest,
): Promise<IDemonDetails> {
  await mockDelay(220);
  const tags = MOCK_SKILLSET_TAGS.filter((t) =>
    request.skillsetTagIds.includes(t.id),
  );
  const created: IDemonDetails = {
    id: `demon-${Date.now()}`,
    levelId: request.levelId,
    levelTitle: request.levelTitle,
    creatorName: request.creatorName,
    creatorId: request.creatorId,
    description: request.description,
    levelPassword: request.levelPassword ?? '',
    youtubeUrl: request.youtubeUrl,
    overrideThumbnail: request.overrideThumbnail ?? null,
    overrideThumbnailEnabled: Boolean(request.overrideThumbnailEnabled),
    musicName: request.musicName,
    musicId: request.musicId,
    musicCreatorName: request.musicCreatorName,
    musicUrl: request.musicUrl,
    requirement: request.requirement,
    position: request.position,
    points: request.points ?? Math.max(10, Math.round((350 / request.position) * 100) / 100),
    difficulty: request.difficulty,
    length: request.length ?? LevelLength.LONG,
    durationLabel: request.durationLabel ?? '',
    gameVersion: request.gameVersion ?? 22,
    skillsetTags: tags,
    victors: [],
  };
  MOCK_DEMONS.push(created);
  return created;
}

export async function mockUpdateDemon(
  levelId: number,
  request: IDemonRequest,
): Promise<IDemonDetails> {
  await mockDelay(200);
  const target = MOCK_DEMONS.find((d) => d.levelId === levelId);
  if (!target) throw new Error('Demon not found.');

  const tags = MOCK_SKILLSET_TAGS.filter((t) =>
    request.skillsetTagIds.includes(t.id),
  );
  Object.assign(target, { ...request, skillsetTags: tags });
  return { ...target };
}

export async function mockToggleDemonThumbnail(
  levelId: number,
  enabled: boolean,
): Promise<IDemonDetails> {
  await mockDelay(150);
  const target = MOCK_DEMONS.find((d) => d.levelId === levelId);
  if (!target) throw new Error('Demon not found.');
  if (enabled && !target.overrideThumbnail) {
    throw new Error('An enabled thumbnail override requires an overrideThumbnail URL.');
  }
  target.overrideThumbnailEnabled = enabled;
  return { ...target };
}

export async function mockDeleteDemon(id: string): Promise<void> {
  await mockDelay(180);
  const idx = MOCK_DEMONS.findIndex((d) => d.id === id);
  if (idx >= 0) MOCK_DEMONS.splice(idx, 1);
}

export async function mockCreateSkillsetTag(name: string): Promise<ISkillsetTag> {
  await mockDelay(160);
  const created: ISkillsetTag = { id: `tag-${Date.now()}`, name: name.trim() };
  MOCK_SKILLSET_TAGS.push(created);
  return created;
}

export async function mockUpdateSkillsetTag(
  id: string,
  name: string,
): Promise<ISkillsetTag> {
  await mockDelay(160);
  const target = MOCK_SKILLSET_TAGS.find((t) => t.id === id);
  if (!target) throw new Error('Tag not found.');
  target.name = name.trim();
  return { ...target };
}

export async function mockDeleteSkillsetTag(id: string): Promise<void> {
  await mockDelay(160);
  const idx = MOCK_SKILLSET_TAGS.findIndex((t) => t.id === id);
  if (idx >= 0) MOCK_SKILLSET_TAGS.splice(idx, 1);
}
