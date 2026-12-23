export const Role = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const RecordSubmissionStatus = {
  ACCEPTED: 'ACCEPTED',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
} as const;

export type RecordSubmissionStatus =
  (typeof RecordSubmissionStatus)[keyof typeof RecordSubmissionStatus];

export const PlayerClaimStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
} as const;

export type PlayerClaimStatus =
  (typeof PlayerClaimStatus)[keyof typeof PlayerClaimStatus];

export const AuthProviderType = {
  LOCAL: 'LOCAL',
  GOOGLE: 'GOOGLE',
} as const;

export type AuthProviderType =
  (typeof AuthProviderType)[keyof typeof AuthProviderType];

export const BadgeRule = {
  MANUAL: 'MANUAL',
  TOP_PLAYER: 'TOP_PLAYER',
  TOP_DEMON: 'TOP_DEMON',
  TEN_MAIN_LIST: 'TEN_MAIN_LIST',
} as const;

export type BadgeRule = (typeof BadgeRule)[keyof typeof BadgeRule];
