export const FEATURE_FLAGS = {
  /**
   * When true, TanStack Query hooks read/write from the local in-memory mock store
   * instead of hitting BG-Demonlist-API over HTTP.
   */
  USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API !== 'false',
  ENABLE_EVENTS_PAGE: true,
  ENABLE_ROULETTE_PAGE: true,
  ENABLE_BADGES_SECTION: true,
} as const;
