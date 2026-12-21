import {
  RecordSubmissionStatus,
  type IDemonRecordsResponse,
  type IPublicRecord,
  type IRecordOrderPage,
  type IRecordOrderRequest,
  type IRecordSubmission,
} from '../types';
import { RecordOrderConflictError } from '../utils/recordOrder';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_RECORDS } from './records.mock';

interface MockOrder {
  ids: string[];
  revision: number;
  originalVictorId?: string;
}

const orders = new Map<number, MockOrder>();

function orderFor(levelId: number) {
  const existing = orders.get(levelId);
  if (existing) return existing;
  const records = MOCK_RECORDS.filter((record) =>
    record.demon.levelId === levelId && record.status === RecordSubmissionStatus.ACCEPTED,
  ).sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '') || a.id.localeCompare(b.id));
  const order = {
    ids: records.map(({ id }) => id),
    revision: 0,
    originalVictorId: records.find(({ progress }) => progress === 100)?.holder.id,
  };
  orders.set(levelId, order);
  return order;
}

function approvedRecords(levelId: number) {
  const records = new Map(MOCK_RECORDS.map((record) => [record.id, record]));
  return orderFor(levelId).ids.map((id) => records.get(id)!);
}

export function updateMockApprovalOrder(record: IRecordSubmission, accepted: boolean) {
  const order = orderFor(record.demon.levelId);
  const index = order.ids.indexOf(record.id);
  if (accepted && index < 0) {
    order.ids.push(record.id);
    order.revision++;
  } else if (!accepted && index >= 0) {
    order.ids.splice(index, 1);
    order.revision++;
  }
}

export function mockFirstVictorDelta(playerId: string) {
  let delta = 0;
  for (const [levelId, order] of orders) {
    const currentVictor = approvedRecords(levelId).find(({ progress }) => progress === 100)?.holder.id;
    if (currentVictor === playerId) delta++;
    if (order.originalVictorId === playerId) delta--;
  }
  return delta;
}

export async function mockGetRecordOrder(levelId: number, page: number, size: number): Promise<IRecordOrderPage> {
  await mockDelay(150);
  const records = approvedRecords(levelId);
  const start = (page - 1) * size;
  return {
    revision: orderFor(levelId).revision,
    records: {
      content: records.slice(start, start + size).map(({ id, holder, progress }) => ({
        id, playerName: holder.name, progress,
      })),
      page,
      size,
      totalElements: records.length,
      totalPages: Math.ceil(records.length / size),
    },
  };
}

export async function mockReplaceRecordOrder(levelId: number, { revision, recordIds }: IRecordOrderRequest) {
  await mockDelay(150);
  const order = orderFor(levelId);
  if (revision !== order.revision) throw new RecordOrderConflictError();
  const requested = new Set(recordIds);
  if (recordIds.length !== order.ids.length || requested.size !== recordIds.length
      || order.ids.some((id) => !requested.has(id))) {
    throw new Error('Include every approved record for this level exactly once.');
  }
  order.ids = [...recordIds];
  return ++order.revision;
}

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
  const accepted = approvedRecords(levelId);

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
