import {
  RecordSubmissionStatus,
  type IPageResponse,
  type IRecordSubmission,
  type IRecordSubmissionRequest,
} from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_RECORDS } from './records.mock';

export interface IMockAdminRecordsParams {
  status?: RecordSubmissionStatus | null;
  search?: string;
  page?: number;
  size?: number;
}

export async function mockFetchAdminRecords(
  params: IMockAdminRecordsParams = {},
): Promise<IPageResponse<IRecordSubmission>> {
  await mockDelay(150);
  const { status = null, search = '', page = 1, size = 20 } = params;
  const q = search.trim().toLowerCase();

  const filtered = MOCK_RECORDS.filter((rec) => {
    if (status && rec.status !== status) return false;
    if (!q) return true;
    return (
      rec.holder.name.toLowerCase().includes(q) ||
      rec.demon.levelTitle.toLowerCase().includes(q) ||
      String(rec.recordNumber ?? '').includes(q)
    );
  }).sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tB - tA;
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

export async function mockCreateAcceptedRecord(
  request: IRecordSubmissionRequest,
): Promise<IRecordSubmission> {
  await mockDelay(220);
  const demon = MOCK_DEMONS.find((d) => d.id === request.demonId);
  const player = MOCK_PLAYERS.find((p) => p.id === request.playerId);
  if (!demon || !player) {
    throw new Error('Selected player or demon was not found.');
  }

  const nextNum =
    MOCK_RECORDS.reduce((max, r) => Math.max(max, r.recordNumber ?? 0), 350) + 1;
  const created: IRecordSubmission = {
    id: `rec-${nextNum}`,
    recordNumber: nextNum,
    progress: request.progress,
    youtubeUrl: request.youtubeUrl,
    rawFootageUrl: request.rawFootageUrl || null,
    description: request.description || '',
    status: RecordSubmissionStatus.ACCEPTED,
    holder: toPlayerSummary(player),
    demon: { id: demon.id, levelId: demon.levelId, levelTitle: demon.levelTitle },
    createdAt: new Date().toISOString(),
  };

  MOCK_RECORDS.unshift(created);
  return created;
}

export async function mockUpdateRecord(
  request: IRecordSubmissionRequest,
): Promise<IRecordSubmission> {
  await mockDelay(180);
  const target = MOCK_RECORDS.find((r) => r.id === request.id);
  if (!target) throw new Error('Record not found.');

  if (request.status) target.status = request.status;
  if (typeof request.progress === 'number') target.progress = request.progress;
  if (request.youtubeUrl) target.youtubeUrl = request.youtubeUrl;
  if (request.rawFootageUrl !== undefined) {
    target.rawFootageUrl = request.rawFootageUrl;
  }
  if (request.description !== undefined) target.description = request.description;
  return { ...target };
}

export async function mockDeleteRecord(id: string): Promise<void> {
  await mockDelay(160);
  const idx = MOCK_RECORDS.findIndex((r) => r.id === id);
  if (idx >= 0) MOCK_RECORDS.splice(idx, 1);
}
