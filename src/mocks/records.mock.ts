import { RecordSubmissionStatus, type IRecordSubmission } from '../types';
import { MOCK_DEMONS } from './demons.mock';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';

const player = (id: string) => toPlayerSummary(MOCK_PLAYERS.find((p) => p.id === id)!);
const demon = (id: string) => {
  const found = MOCK_DEMONS.find((d) => d.id === id)!;
  return { id: found.id, levelId: found.levelId, levelTitle: found.levelTitle };
};

export const MOCK_RECORDS: IRecordSubmission[] = [
  {
    id: 'rec-263',
    recordNumber: 263,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=9t4H8M2N7k0',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-263/view',
    description: 'Clean run with clicks',
    status: RecordSubmissionStatus.ACCEPTED,
    holder: player('player-1'),
    demon: demon('demon-1'),
    createdAt: '2026-04-12T18:20:00Z',
  },
  {
    id: 'rec-287',
    recordNumber: 287,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=7J5K8M1P4rY',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-287/view',
    description: 'Fluked from 79%',
    status: RecordSubmissionStatus.ACCEPTED,
    holder: player('player-1'),
    demon: demon('demon-6'),
    createdAt: '2026-05-03T15:10:00Z',
  },
  {
    id: 'rec-288',
    recordNumber: 288,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=ofm8a3G5C6w',
    rawFootageUrl: '',
    description: 'Missing audible clicks in raw footage',
    status: RecordSubmissionStatus.REJECTED,
    holder: player('player-1'),
    demon: demon('demon-2'),
    createdAt: '2026-05-15T11:45:00Z',
  },
  {
    id: 'rec-340',
    recordNumber: 340,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=CSFiYW2dnM4',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-340/view',
    description: 'First Bulgarian victor of SWI!',
    status: RecordSubmissionStatus.ACCEPTED,
    holder: player('player-7'),
    demon: demon('demon-7'),
    createdAt: '2024-11-18T19:00:00Z',
  },
  {
    id: 'rec-343',
    recordNumber: 343,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=CSFiYW2dnM4',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-343/view',
    description: '240Hz bypass, raw footage attached',
    status: RecordSubmissionStatus.ACCEPTED,
    holder: player('player-1'),
    demon: demon('demon-7'),
    createdAt: '2026-04-20T14:30:00Z',
  },
  {
    id: 'rec-349',
    recordNumber: 349,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=B8m3N9xL2Qw',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-349/view',
    description: 'Submitted on stream VOD',
    status: RecordSubmissionStatus.PENDING,
    holder: player('player-1'),
    demon: demon('demon-51'),
    createdAt: '2026-11-26T20:00:00Z',
  },
  {
    id: 'rec-350',
    recordNumber: 350,
    progress: 100,
    youtubeUrl: 'https://www.youtube.com/watch?v=xK2W1nE6N30',
    rawFootageUrl: 'https://drive.google.com/file/d/mock-350/view',
    description: 'Live reaction on Twitch',
    status: RecordSubmissionStatus.PENDING,
    holder: player('player-2'),
    demon: demon('demon-3'),
    createdAt: '2026-11-27T11:15:00Z',
  },
];
