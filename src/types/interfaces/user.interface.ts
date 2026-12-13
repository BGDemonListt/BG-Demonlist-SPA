import type { AuthProviderType, BulgarianRegion, Role } from '../enums';

export interface IDiscordProfile {
  id: string;
  username: string;
  avatarUrl: string | null;
  linkedAt: string;
}

export interface IPublicUser {
  id: string;
  playerId: string | null;
  name: string;
  points: number;
  email: string;
  role: Role;
  region?: BulgarianRegion | null;
  discord: IDiscordProfile | null;
}

export interface IAdminUser extends IPublicUser {
  enabled: boolean;
  provider?: AuthProviderType;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface IAuthenticationResponse {
  user: IPublicUser;
  canRequestPlayerClaim: boolean;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface IProfileUpdateRequest {
  name?: string;
  region?: BulgarianRegion;
}
