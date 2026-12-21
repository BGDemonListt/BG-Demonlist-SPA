import {
  RecordSubmissionStatus,
  type IFetchMyRecordsParams,
  type IPageResponse,
  type IRecordSubmission,
  type IRecordSubmissionRequest,
} from '../types';
import { getStoredMockSession, mockUsersStore, setStoredMockSession } from './auth.store.mock';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { createMockPlayer, MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { mockRecordsStore } from './records.mock';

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
  const effectivePlayerId = playerId ?? session?.user.playerId;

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
  if (!session) {
    throw new Error('You must be signed in to submit a record.');
  }

  const account = mockUsersStore.find((user) => user.id === session.user.id);
  const player = session.user.playerId
    ? MOCK_PLAYERS.find((candidate) => candidate.id === session.user.playerId)
    : createMockPlayer({ name: session.user.name, region: null });
  if (!player) {
    throw new Error('The linked player was not found.');
  }
  const holder = toPlayerSummary(player);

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
  if (account) {
    account.playerId = holder.id;
  }
  setStoredMockSession({
    user: { ...session.user, playerId: holder.id },
    canRequestPlayerClaim: false,
  });
  return newRecord;
}
