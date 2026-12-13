export const DEMONS_PAGE_SIZE = 20;
export const PLAYERS_PAGE_SIZE = 15;
export const MAX_DEMON_SKILLSET_TAGS = 4;

export const LIST_TIER_RANGES = {
  MAIN: { min: 1, max: 50 },
  EXTENDED: { min: 51, max: 150 },
  BEGINNER: { min: 151, max: Number.MAX_SAFE_INTEGER },
} as const;

export const ROULETTE_TOTAL_ROUNDS = 100;
export const ROULETTE_STORAGE_KEY = 'bgdl_roulette_state_v1';
export const MOCK_AUTH_STORAGE_KEY = 'bgdl_mock_auth_user_v1';
