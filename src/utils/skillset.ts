export interface SkillsetStyle {
  bg: string;
  border: string;
}

const SKILLSET_STYLE_MAP: Record<string, SkillsetStyle> = {
  CHOKEPOINTS: { bg: 'rgba(120, 185, 41, 0.6)', border: '#9fe63c' },
  TIMINGS: { bg: 'rgba(39, 174, 96, 0.6)', border: '#36ed84' },
  WAVE: { bg: 'rgba(43, 150, 192, 0.6)', border: '#3fc3eb' },
  SHIP: { bg: 'rgba(192, 43, 190, 0.6)', border: '#eb3fe8' },
  'FAST-PACED': { bg: 'rgba(192, 140, 43, 0.6)', border: '#eb953f' },
  CIRCLES: { bg: 'rgba(192, 57, 43, 0.6)', border: '#eb4f3f' },
  'NERVE CONTROL': { bg: 'rgba(192, 57, 43, 0.6)', border: '#eb4f3f' },
  MEMORY: { bg: 'rgba(189, 195, 199, 0.55)', border: '#f0f0f0' },
  OVERALL: { bg: 'rgba(189, 195, 199, 0.55)', border: '#f0f0f0' },
  PRECISION: { bg: 'rgba(50, 43, 192, 0.6)', border: '#483feb' },
  CLICKSYNC: { bg: 'rgba(168, 43, 145, 0.6)', border: '#e843c9' },
  CUBE: { bg: 'rgba(67, 160, 71, 0.6)', border: '#66bb6a' },
  BALL: { bg: 'rgba(216, 27, 96, 0.6)', border: '#f06292' },
  UFO: { bg: 'rgba(244, 81, 30, 0.6)', border: '#ff8a65' },
  ROBOT: { bg: 'rgba(117, 117, 117, 0.6)', border: '#bdbdbd' },
  SPIDER: { bg: 'rgba(142, 36, 170, 0.6)', border: '#ba68c8' },
  'SWING COPTER': { bg: 'rgba(251, 192, 45, 0.6)', border: '#fff176' },
  DUAL: { bg: 'rgba(0, 172, 193, 0.6)', border: '#4dd0e1' },
  LEARNY: { bg: 'rgba(94, 53, 177, 0.6)', border: '#9575cd' },
  FLOW: { bg: 'rgba(3, 155, 229, 0.6)', border: '#4fc3f7' },
};

const FALLBACK_PALETTE: SkillsetStyle[] = [
  { bg: 'rgba(43, 150, 192, 0.6)', border: '#3fc3eb' },
  { bg: 'rgba(120, 185, 41, 0.6)', border: '#9fe63c' },
  { bg: 'rgba(192, 140, 43, 0.6)', border: '#eb953f' },
  { bg: 'rgba(192, 43, 190, 0.6)', border: '#eb3fe8' },
  { bg: 'rgba(50, 43, 192, 0.6)', border: '#483feb' },
];

export function getSkillsetTagStyle(name: string): SkillsetStyle {
  const normalized = name.trim().toUpperCase();
  if (SKILLSET_STYLE_MAP[normalized]) {
    return SKILLSET_STYLE_MAP[normalized];
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % FALLBACK_PALETTE.length;
  }
  return FALLBACK_PALETTE[Math.abs(hash)];
}
