import { DEMONS_PAGE_SIZE, LIST_TIER_RANGES } from '../constants';
import {
  ListTier,
  RecordSubmissionStatus,
  type IDemonDetails,
  type IDemonSummary,
  type IDemonVictor,
  type IPageResponse,
  type ISkillsetTag,
} from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS, toDemonSummary } from './demons.mock';
import { MOCK_RECORDS } from './records.mock';
import { MOCK_SKILLSET_TAGS } from './tags.mock';

export interface FetchDemonsParams {
  tier?: ListTier;
  name?: string;
  tagIds?: string[];
  page?: number;
  pageSize?: number;
}

export function getTierRange(tier?: ListTier) {
  switch (tier) {
    case ListTier.MAIN:
      return LIST_TIER_RANGES.MAIN;
    case ListTier.EXTENDED:
      return LIST_TIER_RANGES.EXTENDED;
    case ListTier.BEGINNER:
      return LIST_TIER_RANGES.BEGINNER;
    default:
      return null;
  }
}

export async function mockFetchDemons(
  params: FetchDemonsParams = {},
): Promise<IPageResponse<IDemonSummary>> {
  await mockDelay(180);

  const {
    tier,
    name = '',
    tagIds = [],
    page = 1,
    pageSize = DEMONS_PAGE_SIZE,
  } = params;

  const range = getTierRange(tier);
  const normalizedQuery = name.trim().toLowerCase();

  const filtered = MOCK_DEMONS.filter((demon) => {
    if (range && (demon.position < range.min || demon.position > range.max)) {
      return false;
    }

    if (normalizedQuery) {
      const matchesTitle = demon.levelTitle
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesCreator = demon.creatorName
        .toLowerCase()
        .includes(normalizedQuery);
      if (!matchesTitle && !matchesCreator) {
        return false;
      }
    }

    if (tagIds.length > 0) {
      const demonTagIds = new Set(demon.skillsetTags.map((tag) => tag.id));
      const hasAllSelected = tagIds.every((id) => demonTagIds.has(id));
      if (!hasAllSelected) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => a.position - b.position);

  const safePage = Math.max(1, page);
  const totalElements = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));
  const start = (safePage - 1) * pageSize;
  const content = filtered.slice(start, start + pageSize).map(toDemonSummary);

  return {
    content,
    page: safePage,
    size: pageSize,
    totalElements,
    totalPages,
  };
}

export async function mockFetchDemonByLevelId(
  levelId: number,
): Promise<IDemonDetails> {
  await mockDelay(180);

  const demon = MOCK_DEMONS.find((item) => item.levelId === levelId);
  if (!demon) {
    throw new Error('Demon not found.');
  }

  const acceptedRecords = MOCK_RECORDS.filter(
    (record) =>
      record.demon.id === demon.id &&
      record.status === RecordSubmissionStatus.ACCEPTED,
  ).sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeA - timeB;
  });

  const victors: IDemonVictor[] = acceptedRecords.map((record, index) => ({
    id: record.id,
    player: record.holder,
    progress: record.progress,
    youtubeUrl: record.youtubeUrl,
    completedAt: record.createdAt || new Date().toISOString(),
    isFirstVictor: index === 0,
  }));

  return {
    ...demon,
    victors,
  };
}

export async function mockFetchSkillsetTags(): Promise<ISkillsetTag[]> {
  await mockDelay(120);
  return [...MOCK_SKILLSET_TAGS];
}
