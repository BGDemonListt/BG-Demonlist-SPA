import badgeExtended from '../assets/events/badge-extended.png';
import badgeHardest from '../assets/events/badge-hardest.png';
import badgeNovice from '../assets/events/badge-novice.png';
import eventCataclysm from '../assets/events/event-cataclysm.png';
import eventLucid from '../assets/events/event-lucid.png';
import eventSubterminal from '../assets/events/event-subterminal.png';
import type { ICommunityEvent } from '../types';

const nowMs = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

const mockCountdownEnd = new Date(
  nowMs + 3 * DAY_MS + 14 * HOUR_MS + 27 * MIN_MS,
).toISOString();
const mockMonthStart = new Date(nowMs - 26 * DAY_MS).toISOString();
const mockOngoingStart = new Date(nowMs - 32 * DAY_MS).toISOString();

export const MOCK_EVENTS: ICommunityEvent[] = [
  {
    id: 'event-extended-month',
    titleBg: 'Extended Demon на месеца: Lucid Nightmares by CairoX',
    titleEn: 'Extended Demon of the Month: Lucid Nightmares by CairoX',
    descriptionBg:
      'Първият играч, който мине нивото през месеца, печели специалния бадж „Extended Demon of the Month“.',
    descriptionEn:
      'The first player to beat this level during the month earns the special "Extended Demon of the Month" badge.',
    demonLevelId: 60291847,
    demonName: 'Lucid Nightmares',
    youtubeUrl: 'https://www.youtube.com/watch?v=K2j7H4wP9Lx',
    bannerImage: eventLucid,
    badgeImage: badgeExtended,
    badgeLabel: 'EXTENDED OF THE MONTH',
    badgeColor: '#9b59b6',
    startedAt: mockMonthStart,
    endsAt: mockCountdownEnd,
    progressPercent: 72,
  },
  {
    id: 'event-beginner-month',
    titleBg: 'Beginner Demon на месеца: Cataclysm by Ggb0y',
    titleEn: 'Beginner Demon of the Month: Cataclysm by Ggb0y',
    descriptionBg:
      'Първият играч, който мине нивото през месеца, печели специалния бадж „Novice Demon of the Month“. (За да участваш трябва да си под 500 точки на ранглистата)',
    descriptionEn:
      'The first player to beat this level during the month earns the "Novice Demon of the Month" badge. (Must be under 500 leaderboard points to participate)',
    demonLevelId: 3979721,
    demonName: 'Cataclysm',
    youtubeUrl: 'https://www.youtube.com/watch?v=L9q8N3tM5Bv',
    bannerImage: eventCataclysm,
    badgeImage: badgeNovice,
    badgeLabel: 'NOVICE OF THE MONTH',
    badgeColor: '#f9133e',
    startedAt: mockMonthStart,
    endsAt: mockCountdownEnd,
    progressPercent: 72,
  },
  {
    id: 'event-race-to-top',
    titleBg: 'Race to the Top - Кой ще детронира най-трудното минато ниво?',
    titleEn: 'Race to the Top - Who will dethrone the hardest beaten level?',
    descriptionBg:
      'Играчът, който успее да детронира текущия топ демон - Subterminal Point, получава баджа Hardest Level.',
    descriptionEn:
      'The player who dethrones the current #1 demon - Subterminal Point - claims the Hardest Level badge.',
    demonLevelId: 108475291,
    demonName: 'Subterminal Point',
    youtubeUrl: 'https://www.youtube.com/watch?v=9t4H8M2N7k0',
    bannerImage: eventSubterminal,
    badgeImage: badgeHardest,
    badgeLabel: 'HARDEST LEVEL',
    badgeColor: '#eb4f3f',
    startedAt: mockOngoingStart,
    endsAt: null,
  },
];
