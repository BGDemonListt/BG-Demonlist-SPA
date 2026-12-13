export const ListTier = {
  MAIN: 'main',
  EXTENDED: 'extended',
  BEGINNER: 'beginner',
} as const;

export type ListTier = (typeof ListTier)[keyof typeof ListTier];

export const DemonDifficulty = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  HARD: 'HARD',
  INSANE: 'INSANE',
  EXTREME: 'EXTREME',
} as const;

export type DemonDifficulty =
  (typeof DemonDifficulty)[keyof typeof DemonDifficulty];

export const LevelLength = {
  TINY: 'TINY',
  SHORT: 'SHORT',
  MEDIUM: 'MEDIUM',
  LONG: 'LONG',
  XL: 'XL',
  PLATFORMER: 'PLATFORMER',
} as const;

export type LevelLength = (typeof LevelLength)[keyof typeof LevelLength];
