import {
  AuthProviderType,
  BulgarianRegion,
  PlayerClaimStatus,
  Role,
  type IAdminUser,
  type IPlayerClaimRequest,
} from '../types';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { REGION_BY_CODE } from './regions.mock';

export const MOCK_USERS: IAdminUser[] = [
  {
    id: 'user-admin-1',
    playerId: 'player-1',
    name: 'iceblivionx',
    points: 3776.09,
    email: 'admin@bgdl.bg',
    role: Role.ADMIN,
    region: REGION_BY_CODE[BulgarianRegion.SOFIA_CITY],
    discord: {
      id: '123456789012345678',
      username: 'iceblivionx',
      avatarUrl: null,
      linkedAt: '2025-02-14T12:00:00Z',
    },
    enabled: true,
    provider: AuthProviderType.LOCAL,
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2026-11-20T14:00:00Z',
    deletedAt: null,
  },
  {
    id: 'user-player-2',
    playerId: 'player-2',
    name: 'Kir1lkata',
    points: 3325.45,
    email: 'kiril@bgdl.bg',
    role: Role.USER,
    region: REGION_BY_CODE[BulgarianRegion.PLOVDIV],
    discord: null,
    enabled: true,
    provider: AuthProviderType.GOOGLE,
    createdAt: '2025-03-04T09:15:00Z',
    updatedAt: '2026-11-10T18:30:00Z',
    deletedAt: null,
  },
  {
    id: 'user-new-3',
    playerId: null,
    name: 'BGDasher',
    points: 0,
    email: 'dasher@bgdl.bg',
    role: Role.USER,
    region: REGION_BY_CODE[BulgarianRegion.VARNA],
    discord: null,
    enabled: true,
    provider: AuthProviderType.LOCAL,
    createdAt: '2026-11-25T16:40:00Z',
    updatedAt: '2026-11-25T16:40:00Z',
    deletedAt: null,
  },
];

export const MOCK_PLAYER_CLAIMS: IPlayerClaimRequest[] = [
  {
    id: 'claim-1',
    requesterId: 'user-new-3',
    requesterName: 'BGDasher',
    player: toPlayerSummary(MOCK_PLAYERS[9]),
    status: PlayerClaimStatus.PENDING,
    reviewedById: null,
    reviewedAt: null,
    createdAt: '2026-11-26T10:15:00Z',
  },
];
