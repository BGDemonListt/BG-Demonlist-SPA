import type { ICommunityEvent } from '../types';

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
    badgeLabel: 'EXTENDED OF THE MONTH',
    badgeColor: '#9b59b6',
    startedAt: '2026-11-01T00:00:00Z',
    endsAt: '2026-12-01T23:59:59Z',
    demonId: null,
    badgeId: null,
    active: true,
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
    badgeLabel: 'NOVICE OF THE MONTH',
    badgeColor: '#f9133e',
    startedAt: '2026-11-01T00:00:00Z',
    endsAt: '2026-12-01T23:59:59Z',
    demonId: null,
    badgeId: null,
    active: true,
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
    badgeLabel: 'HARDEST LEVEL',
    badgeColor: '#eb4f3f',
    startedAt: '2026-10-27T00:00:00Z',
    endsAt: '2027-10-27T00:00:00Z',
    demonId: null,
    badgeId: null,
    active: true,
  },
];
