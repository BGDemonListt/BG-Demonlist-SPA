import { RecordSubmissionStatus, type IStatsResponse } from '../types';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_RECORDS } from './records.mock';
import { MOCK_PLAYERS } from './players.mock';

export async function mockFetchStats(): Promise<IStatsResponse> {
  await mockDelay(120);
  return {
    totalPlayers: MOCK_PLAYERS.length,
    totalDemons: MOCK_DEMONS.length,
    totalAcceptedRecords: MOCK_RECORDS.filter(
      (r) => r.status === RecordSubmissionStatus.ACCEPTED,
    ).length,
    totalPoints: MOCK_PLAYERS.reduce((sum, p) => sum + p.points, 0),
  };
}
