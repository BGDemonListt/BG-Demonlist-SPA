import type { RecordSubmissionStatus } from '../enums';
import type { IDemonBase } from './demon.interface';
import type { IPlayerSummary } from './player.interface';

export interface IRecordSubmission {
  id: string;
  recordNumber?: number;
  progress: number;
  youtubeUrl: string;
  rawFootageUrl?: string;
  description?: string;
  status: RecordSubmissionStatus;
  holder: IPlayerSummary;
  demon: IDemonBase;
  createdAt?: string;
}

export interface IRecordSubmissionRequest {
  id?: string;
  playerId: string;
  demonId: string;
  progress: number;
  youtubeUrl: string;
  rawFootageUrl?: string;
  description?: string;
  status?: RecordSubmissionStatus;
}
