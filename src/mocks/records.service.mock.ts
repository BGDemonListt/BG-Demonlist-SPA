import {
  RecordSubmissionStatus,
  type IFetchMyRecordsParams,
  type IPageResponse,
  type IRecordSubmission,
  type IRecordSubmissionRequest,
} from '../types';
import { getStoredMockSession } from './auth.mock';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_RECORDS } from './records.mock';

const mockRecordsStore: IRecordSubmission[] = [...MOCK_RECORDS];

function getNextRecordNumber(): number {
  const maxNumber = mockRecordsStore.reduce(
    (max, r) => Math.max(max, r.recordNumber ?? 0),
    350,
  );
  return maxNumber + 1;
}

export async function mockFetchMyRecords(
  playerId: string | null,
  params: IFetchMyRecordsParams = {},
): Promise<IPageResponse<IRecordSubmission>> {
  await mockDelay(160);

  const { page = 1, size = 20 } = params;
  const session = getStoredMockSession();
  const effectivePlayerId = playerId ?? session?.user.playerId ?? session?.user.id;

  if (!effectivePlayerId) {
    return { content: [], page: 1, size, totalElements: 0, totalPages: 0 };
  }

  const filtered = mockRecordsStore
    .filter((rec) => rec.holder.id === effectivePlayerId)
    .sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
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

export async function mockCreateRecord(
  request: IRecordSubmissionRequest,
): Promise<IRecordSubmission> {
  await mockDelay(280);

  const demon = MOCK_DEMONS.find(
    (d) => d.id === request.demonId || String(d.levelId) === request.demonId,
  );
  if (!demon) {
    throw new Error('Selected demon was not found.');
  }

  const session = getStoredMockSession();
  const effectivePlayerId = request.playerId ?? session?.user.playerId ?? session?.user.id;
  const existingPlayer = MOCK_PLAYERS.find((p) => p.id === effectivePlayerId);

  const holder = existingPlayer
    ? toPlayerSummary(existingPlayer)
    : {
        id: effectivePlayerId || 'player-guest',
        name: session?.user.name ?? 'Player',
        points: session?.user.points ?? 0,
        position: null,
        region: session?.user.region ?? null,
      };

  const recordNumber = getNextRecordNumber();
  const newRecord: IRecordSubmission = {
    id: `rec-${recordNumber}`,
    recordNumber,
    progress: request.progress,
    youtubeUrl: request.youtubeUrl.trim(),
    rawFootageUrl: request.rawFootageUrl?.trim() || undefined,
    description: request.description?.trim() || undefined,
    status: RecordSubmissionStatus.PENDING,
    holder,
    demon: {
      id: demon.id,
      levelId: demon.levelId,
      levelTitle: demon.levelTitle,
    },
    createdAt: new Date().toISOString(),
  };

  mockRecordsStore.unshift(newRecord);
  return newRecord;
}
