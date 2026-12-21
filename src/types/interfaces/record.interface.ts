import type { RecordSubmissionStatus } from '../enums';
import type { IDemonBase } from './demon.interface';
import type { IPageResponse } from './common.interface';
import type { IPlayerSummary } from './player.interface';

export interface IFetchMyRecordsParams {
  page?: number;
  size?: number;
}

export interface IRecordSubmission {
  id: string;
  recordNumber?: number;
  progress: number;
  youtubeUrl: string;
  rawFootageUrl?: string | null;
  description?: string | null;
  status: RecordSubmissionStatus;
  holder: IPlayerSummary;
  demon: IDemonBase;
  createdAt?: string;
}

export interface IRecordSubmissionRequest {
  id?: string;
  playerId?: string;
  demonId: string;
  progress: number;
  youtubeUrl: string;
  rawFootageUrl: string;
  description?: string;
  status?: RecordSubmissionStatus;
}

export interface IAdminRecordCreateRequest {
  playerId: string;
  demonId: string;
  progress: number;
  youtubeUrl: string;
  rawFootageUrl: string;
  description?: string;
}

export interface IRecordModerationRequest {
  id: string;
  status: RecordSubmissionStatus;
}

export interface IRecordOrderEntry {
  id: string;
  playerName: string;
  progress: number;
}

export interface IRecordOrderPage {
  revision: number;
  records: IPageResponse<IRecordOrderEntry>;
}

export interface IRecordOrderRequest {
  revision: number;
  recordIds: string[];
}
