import type { IDemonDetails, IDemonOption, IFetchDemonOptionsParams, ISkillsetTag } from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_SKILLSET_TAGS } from './tags.mock';

export async function mockFetchDemonByLevelId(levelId: number): Promise<IDemonDetails> {
  await mockDelay(180);
  const demon = MOCK_DEMONS.find((item) => item.levelId === levelId);
  if (!demon) throw new Error('Demon not found.');
  return { ...demon };
}

export async function mockFetchSkillsetTags(): Promise<ISkillsetTag[]> {
  await mockDelay(120);
  return [...MOCK_SKILLSET_TAGS];
}

export async function mockFetchDemonOptions(
  params: IFetchDemonOptionsParams = {},
): Promise<IDemonOption[]> {
  await mockDelay(120);
  const { minPosition, maxPosition } = params;
  return MOCK_DEMONS.filter((d) => {
    if (minPosition !== undefined && d.position < minPosition) return false;
    if (maxPosition !== undefined && d.position > maxPosition) return false;
    return true;
  })
    .sort((a, b) => a.position - b.position)
    .map((d) => ({
      id: d.id,
      levelId: d.levelId,
      name: d.levelTitle,
      position: d.position,
    }));
}
