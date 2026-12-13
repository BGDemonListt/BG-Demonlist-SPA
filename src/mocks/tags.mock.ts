import type { ISkillsetTag } from '../types';

export const MOCK_SKILLSET_TAGS: ISkillsetTag[] = [
  { id: 'tag-chokepoints', name: 'CHOKEPOINTS' },
  { id: 'tag-timings', name: 'TIMINGS' },
  { id: 'tag-wave', name: 'WAVE' },
  { id: 'tag-ship', name: 'SHIP' },
  { id: 'tag-fast-paced', name: 'FAST-PACED' },
  { id: 'tag-circles', name: 'CIRCLES' },
  { id: 'tag-nerve-control', name: 'NERVE CONTROL' },
  { id: 'tag-memory', name: 'MEMORY' },
  { id: 'tag-overall', name: 'OVERALL' },
  { id: 'tag-precision', name: 'PRECISION' },
  { id: 'tag-clicksync', name: 'CLICKSYNC' },
  { id: 'tag-cube', name: 'CUBE' },
  { id: 'tag-ball', name: 'BALL' },
  { id: 'tag-ufo', name: 'UFO' },
  { id: 'tag-robot', name: 'ROBOT' },
  { id: 'tag-spider', name: 'SPIDER' },
  { id: 'tag-swing', name: 'SWING COPTER' },
  { id: 'tag-flow', name: 'FLOW' },
];

export const TAG_BY_ID: Record<string, ISkillsetTag> = MOCK_SKILLSET_TAGS.reduce(
  (acc, tag) => {
    acc[tag.id] = tag;
    return acc;
  },
  {} as Record<string, ISkillsetTag>,
);
