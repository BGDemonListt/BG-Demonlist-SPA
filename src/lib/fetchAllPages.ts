import type { IPageResponse } from '../types';

export async function fetchAllPages<T extends { id: string }>(
  fetchPage: (page: number) => Promise<IPageResponse<T>>,
): Promise<T[]> {
  const first = await fetchPage(1);
  const unique = new Map(first.content.map((item) => [item.id, item]));
  for (let page = 2; page <= first.totalPages; page++) {
    const response = await fetchPage(page);
    for (const item of response.content) unique.set(item.id, item);
  }
  return [...unique.values()];
}
