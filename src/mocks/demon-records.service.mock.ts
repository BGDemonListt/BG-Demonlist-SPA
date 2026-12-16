import { RecordSubmissionStatus, type IDemonRecordsResponse, type IPublicRecord } from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_RECORDS } from './records.mock';

export async function mockFetchDemonRecords(
  levelId: number,
  page = 1,
  size = 20,
): Promise<IDemonRecordsResponse> {
  await mockDelay(160);
  const demon = MOCK_DEMONS.find((item) => item.levelId === levelId);
  if (!demon) {
    throw new Error('Demon not found.');
  }
  const accepted = MOCK_RECORDS.filter(
    (record) =>
      record.demon.id === demon.id &&
      record.status === RecordSubmissionStatus.ACCEPTED,
  ).sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeA - timeB;
  });

  const rows: IPublicRecord[] = accepted.map((r) => ({
    id: r.id,
    progress: r.progress,
    youtubeUrl: r.youtubeUrl,
    createdAt: r.createdAt ?? new Date().toISOString(),
    holder: r.holder,
  }));

  const safePage = Math.max(1, page);
  const start = (safePage - 1) * size;
  const fullCompletions = rows.filter((r) => r.progress === 100);
  const distinctVictors = new Set(fullCompletions.map((r) => r.holder.id));

  return {
    records: {
      content: rows.slice(start, start + size),
      page: safePage,
      size,
      totalElements: rows.length,
      totalPages: Math.max(1, Math.ceil(rows.length / size)),
    },
    totalVictors: distinctVictors.size,
    firstVictor: fullCompletions[0]?.holder ?? null,
  };
}
