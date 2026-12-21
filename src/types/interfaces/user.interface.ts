import type { AuthProviderType, BulgarianRegion, Role } from '../enums';
import type { IRegion } from './player.interface';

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
  region?: IRegion | null;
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

export interface IRegistrationResponse {
  confirmationRequired: boolean;
}

export interface IProfileUpdateRequest {
  name?: string;
  region?: BulgarianRegion;
}

export interface IChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
