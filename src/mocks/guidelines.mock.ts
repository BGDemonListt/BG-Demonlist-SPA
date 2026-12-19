import type { IGuidelines, IGuidelinesRequest } from '../types';
import { mockDelay } from './delay';
import markdownBg from './fixtures/guidelines.bg.md?raw';
import markdownEn from './fixtures/guidelines.en.md?raw';

let guidelines: IGuidelines = { markdownBg, markdownEn, updatedAt: '2026-12-19T00:00:00' };

export async function mockFetchGuidelines(): Promise<IGuidelines> {
  await mockDelay(140);
  return { ...guidelines };
}

export async function mockUpdateGuidelines(data: IGuidelinesRequest): Promise<IGuidelines> {
  await mockDelay(180);
  guidelines = { ...data, updatedAt: new Date().toISOString() };
  return { ...guidelines };
}
