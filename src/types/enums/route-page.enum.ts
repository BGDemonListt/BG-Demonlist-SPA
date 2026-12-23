export const RoutePage = {
  HOME: '/',
  DEMON_LIST: '/demons',
  LEVEL_DETAIL: '/demons/:levelId',
  LEADERBOARD: '/leaderboard',
  PLAYER_PROFILE: '/players/:id',
  RULES: '/rules',
  CALCULATOR: '/calculator',
  EVENTS: '/events',
  MAP_PACKS: '/map-packs',
  ROULETTE: '/roulette',
  SUBMIT_RECORD: '/submit-record',
  PROFILE_SETTINGS: '/settings',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOTTEN_PASSWORD: '/forgotten-password',
  PROCESS_OAUTH2: '/process-oauth2',
  PROCESS_DISCORD_LINK: '/process-discord-link',
  ADMIN: '/admin',
  ADMIN_RECORDS: '/admin/records',
  ADMIN_DEMONS: '/admin/demons',
  ADMIN_MAP_PACKS: '/admin/map-packs',
  ADMIN_TAGS: '/admin/tags',
  ADMIN_CLAIMS: '/admin/claims',
  ADMIN_USERS: '/admin/users',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_BADGES: '/admin/badges',
  ADMIN_GUIDELINES: '/admin/guidelines',
} as const;

export type RoutePage = (typeof RoutePage)[keyof typeof RoutePage];

export const buildLevelDetailRoute = (levelId: number | string) =>
  `/demons/${levelId}`;

export const buildPlayerProfileRoute = (playerId: string) =>
  `/players/${playerId}`;
