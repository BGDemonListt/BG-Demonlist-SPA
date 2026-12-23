import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import en from '../src/locales/en/translation.json';
import { axiosInstance } from '../src/lib/axios.ts';
import { useFetchAdminRecords } from '../src/hooks/records/useFetchAdminRecords.ts';
import { useCreateAcceptedRecord } from '../src/hooks/records/useCreateAcceptedRecord.ts';
import { useUpdateRecord } from '../src/hooks/records/useUpdateRecord.ts';
import { useDeleteRecord } from '../src/hooks/records/useDeleteRecord.ts';
import { useCreateDemon } from '../src/hooks/demons/useCreateDemon.ts';
import { useUpdateDemon } from '../src/hooks/demons/useUpdateDemon.ts';
import { useToggleDemonThumbnail } from '../src/hooks/demons/useToggleDemonThumbnail.ts';
import { useDeleteDemon } from '../src/hooks/demons/useDeleteDemon.ts';
import { useLookupGdLevel } from '../src/hooks/demons/useLookupGdLevel.ts';
import { useCreateSkillsetTag } from '../src/hooks/demons/useCreateSkillsetTag.ts';
import { useUpdateSkillsetTag } from '../src/hooks/demons/useUpdateSkillsetTag.ts';
import { useDeleteSkillsetTag } from '../src/hooks/demons/useDeleteSkillsetTag.ts';
import { useFetchAdminClaims } from '../src/hooks/players/useFetchAdminClaims.ts';
import { useDecidePlayerClaim } from '../src/hooks/players/useDecidePlayerClaim.ts';
import { useFetchPlayerLookup } from '../src/hooks/players/useFetchPlayerLookup.ts';
import { useCreatePlayer } from '../src/hooks/players/useCreatePlayer.ts';
import { AuthProvider } from '../src/components/auth-provider/AuthProvider.tsx';
import { AdminRoute } from '../src/components/authorize-route/AuthorizeRoute.tsx';
import { AdminUsers } from '../src/pages/admin/users/AdminUsers.tsx';
import { FETCH_ME_QUERY_KEY } from '../src/hooks/auth/useFetchMe.ts';
import { useUpdateUserRole } from '../src/hooks/users/useUpdateUserRole.ts';
import { FETCH_ADMIN_USERS_QUERY_KEY, useFetchAdminUsers } from '../src/hooks/users/useFetchAdminUsers.ts';
import { useUpdateAdminUser } from '../src/hooks/users/useUpdateAdminUser.ts';
import { useAssignPlayerToUser } from '../src/hooks/users/useAssignPlayerToUser.ts';
import { useDeleteUser } from '../src/hooks/users/useDeleteUser.ts';
import { useUnlinkPlayerFromUser } from '../src/hooks/users/useUnlinkPlayerFromUser.ts';
import { useFetchAdminEvents } from '../src/hooks/events/useFetchAdminEvents.ts';
import { useCreateEvent } from '../src/hooks/events/useCreateEvent.ts';
import { useUpdateEvent } from '../src/hooks/events/useUpdateEvent.ts';
import { useDeleteEvent } from '../src/hooks/events/useDeleteEvent.ts';
import { useCreateBadge } from '../src/hooks/badges/useCreateBadge.ts';
import { useUpdateBadge } from '../src/hooks/badges/useUpdateBadge.ts';
import { useDeleteBadge } from '../src/hooks/badges/useDeleteBadge.ts';
import { useAwardBadge } from '../src/hooks/badges/useAwardBadge.ts';
import { useRevokeBadge } from '../src/hooks/badges/useRevokeBadge.ts';
import {
  BulgarianRegion,
  DemonDifficulty,
  PlayerClaimStatus,
  RecordSubmissionStatus,
  Role,
} from '../src/types/index.ts';
import {
  createAdminBadgeSchema,
  createAdminDemonSchema,
  createAdminEventSchema,
} from '../src/validations/index.ts';
import { renderHook, response, page } from './helpers.mjs';

const i18n = createInstance();
await i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { translation: en } },
  interpolation: { escapeValue: false },
});

const originalAdapter = axiosInstance.defaults.adapter;
afterEach(() => {
  axiosInstance.defaults.adapter = originalAdapter;
});

test('admin records hooks match /api/v1/records moderation, creation, and deletion contracts', async () => {
  const calls = [];
  axiosInstance.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      params: config.params,
      body: config.data ? JSON.parse(config.data) : undefined,
    });
    if (config.method === 'get') return response(config, page([]));
    if (config.method === 'delete') return response(config, null, 204);
    return response(config, { id: 'rec-1', status: RecordSubmissionStatus.ACCEPTED });
  };

  assert.equal(
    (
      await renderHook(() =>
        useFetchAdminRecords({
          status: RecordSubmissionStatus.PENDING,
          search: 'ice',
          page: 2,
          size: 10,
        }),
      ).result.refetch()
    ).isSuccess,
    true,
  );
  await renderHook(useCreateAcceptedRecord).result.mutateAsync({
    playerId: 'player-1',
    demonId: 'demon-1',
    progress: 100,
    youtubeUrl: ' https://youtu.be/12345678901 ',
    rawFootageUrl: ' https://example.com/raw ',
    description: '   ',
  });
  await renderHook(useUpdateRecord).result.mutateAsync({
    id: 'rec-1',
    status: RecordSubmissionStatus.REJECTED,
  });
  await renderHook(useDeleteRecord).result.mutateAsync('rec-1');

  assert.deepEqual(calls, [
    {
      method: 'get',
      url: '/api/v1/records',
      params: { status: 'PENDING', search: 'ice', page: 2, size: 10 },
      body: undefined,
    },
    {
      method: 'post',
      url: '/api/v1/records/admin',
      params: undefined,
      body: {
        playerId: 'player-1',
        demonId: 'demon-1',
        progress: 100,
        youtubeUrl: 'https://youtu.be/12345678901',
        rawFootageUrl: 'https://example.com/raw',
      },
    },
    {
      method: 'put',
      url: '/api/v1/records',
      params: undefined,
      body: { id: 'rec-1', status: 'REJECTED' },
    },
    {
      method: 'delete',
      url: '/api/v1/records/rec-1',
      params: undefined,
      body: undefined,
    },
  ]);
});

test('admin demons, thumbnail override, GD lookup, and skillset tag hooks match API endpoints', async () => {
  const calls = [];
  axiosInstance.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      body: config.data ? JSON.parse(config.data) : undefined,
    });
    if (config.url.startsWith('/gd/api/')) {
      return response(config, {
        id: 12345,
        name: 'Tidal Wave',
        creatorPlayerId: 55,
        creatorName: 'OniLink',
        description: 'Wave level',
        song: { id: 99, title: 'Shiawase', artist: 'Dion Timmer', downloadUrl: 'https://example.com/song.mp3' },
      });
    }
    if (config.method === 'delete') return response(config, null, 204);
    return response(config, { id: 'entity-1', levelId: 12345, name: 'Wave' });
  };

  const demonPayload = {
    levelTitle: 'Tidal Wave',
    levelId: 12345,
    creatorName: 'OniLink',
    creatorId: 55,
    description: 'Wave level',
    levelPassword: null,
    youtubeUrl: 'https://youtu.be/12345678901',
    overrideThumbnail: 'https://example.com/thumb.png',
    overrideThumbnailEnabled: true,
    musicName: 'Shiawase',
    musicId: 99,
    musicCreatorName: 'Dion Timmer',
    musicUrl: 'https://example.com/song.mp3',
    requirement: 100,
    position: 1,
    difficulty: DemonDifficulty.EXTREME,
    length: null,
    durationLabel: null,
    gameVersion: null,
    skillsetTagIds: ['tag-1'],
  };

  const gd = await renderHook(useLookupGdLevel).result.mutateAsync(' 12345 ');
  assert.equal(gd.song?.title, 'Shiawase');
  assert.equal(gd.song?.artist, 'Dion Timmer');

  await renderHook(useCreateDemon).result.mutateAsync(demonPayload);
  await renderHook(useUpdateDemon).result.mutateAsync({ levelId: 12345, data: demonPayload });
  await renderHook(useToggleDemonThumbnail).result.mutateAsync({ levelId: 12345, enabled: false });
  await renderHook(useDeleteDemon).result.mutateAsync('demon-uuid');
  await renderHook(useCreateSkillsetTag).result.mutateAsync('Wave');
  await renderHook(useUpdateSkillsetTag).result.mutateAsync({ id: 'tag-1', name: 'Fast Wave' });
  await renderHook(useDeleteSkillsetTag).result.mutateAsync('tag-1');

  assert.deepEqual(
    calls.map((c) => `${c.method.toUpperCase()} ${c.url}`),
    [
      'GET /gd/api/12345',
      'POST /api/v1/demons',
      'PUT /api/v1/demons/12345',
      'PATCH /api/v1/demons/12345/thumbnail',
      'DELETE /api/v1/demons/demon-uuid',
      'POST /api/v1/skillset-tags',
      'PUT /api/v1/skillset-tags/tag-1',
      'DELETE /api/v1/skillset-tags/tag-1',
    ],
  );
  assert.deepEqual(calls[3].body, { enabled: false });
});

test('admin claims, players, and users hooks match API routes and query params', async () => {
  const calls = [];
  axiosInstance.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      params: config.params,
      body: config.data ? JSON.parse(config.data) : undefined,
    });
    if (config.method === 'get') return response(config, page([]));
    if (config.method === 'delete' || config.url.includes('/player/')) {
      return response(config, null, 204);
    }
    return response(config, { id: 'ok' });
  };

  await renderHook(() =>
    useFetchAdminClaims({ status: PlayerClaimStatus.PENDING, search: 'alex', page: 1, size: 20 }),
  ).result.refetch();
  await renderHook(useDecidePlayerClaim).result.mutateAsync({
    id: 'claim-1',
    status: PlayerClaimStatus.ACCEPTED,
  });
  await renderHook(() =>
    useFetchPlayerLookup({ name: 'alex', unownedOnly: true, page: 1, size: 50 }),
  ).result.refetch();
  await renderHook(useCreatePlayer).result.mutateAsync({
    name: 'LegacyPlayer',
    region: BulgarianRegion.SOFIA_CITY,
  });
  await renderHook(() =>
    useFetchAdminUsers({ search: 'admin', role: Role.ADMIN, enabled: true, page: 1, size: 20 }),
  ).result.refetch();
  await renderHook(useUpdateAdminUser).result.mutateAsync({
    id: 'user-1',
    playerId: null,
    name: 'Admin',
    points: 0,
    email: 'admin@bgdl.bg',
    role: Role.ADMIN,
    discord: null,
    enabled: true,
    createdAt: '2026-01-01T00:00:00',
    updatedAt: '2026-01-01T00:00:00',
    deletedAt: null,
  });
  await renderHook(useUpdateUserRole).result.mutateAsync({ userId: 'user-1', role: Role.USER });
  await renderHook(useAssignPlayerToUser).result.mutateAsync({
    userId: 'user-1',
    playerId: 'player-1',
  });
  await renderHook(useDeleteUser).result.mutateAsync('user-1');

  assert.deepEqual(
    calls.map((c) => `${c.method.toUpperCase()} ${c.url}`),
    [
      'GET /api/v1/player-claims',
      'PUT /api/v1/player-claims/claim-1',
      'GET /api/v1/players/all',
      'POST /api/v1/players',
      'GET /api/v1/users/all',
      'PUT /api/v1/users/user-1',
      'PATCH /api/v1/users/user-1/role',
      'PUT /api/v1/users/user-1/player/player-1',
      'DELETE /api/v1/users/user-1',
    ],
  );
  assert.deepEqual(calls[1].body, { status: 'ACCEPTED' });
  assert.deepEqual(calls[2].params, { name: 'alex', unownedOnly: true, page: 1, size: 50 });
  assert.deepEqual(calls[4].params, {
    search: 'admin',
    role: 'ADMIN',
    enabled: true,
    page: 1,
    size: 20,
  });
  assert.deepEqual(calls[5].body, { name: 'Admin', email: 'admin@bgdl.bg', enabled: true });
  assert.deepEqual(calls[6].body, { role: 'USER' });
});

test('both admin roles can manage users, with role controls reserved for super admins', () => {
  const members = [
    { id: 'target-user', name: 'Member Account', role: Role.USER, enabled: true },
    { id: 'target-admin', name: 'Admin Account', role: Role.ADMIN, enabled: true },
    { id: 'target-super', name: 'Protected Account', role: Role.SUPER_ADMIN, enabled: true },
  ];
  const renderUsers = (role) => {
    const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
    client.setQueryData([FETCH_ME_QUERY_KEY], { user: { id: 'actor', role } });
    client.setQueryData([FETCH_ADMIN_USERS_QUERY_KEY, '', 'ALL', 'ALL', 1, 20], page(members));
    const router = createMemoryRouter([{
      path: '/admin/users',
      element: createElement(AdminRoute, null, createElement(AdminUsers)),
    }], { initialEntries: ['/admin/users'] });
    return renderToStaticMarkup(createElement(I18nextProvider, { i18n },
      createElement(QueryClientProvider, { client },
        createElement(AuthProvider, null, createElement(RouterProvider, { router })))));
  };

  const admin = renderUsers(Role.ADMIN);
  assert.match(admin, /Member Account/);
  assert.doesNotMatch(admin, /Make Admin|Remove Admin/);
  const superAdmin = renderUsers(Role.SUPER_ADMIN);
  assert.match(superAdmin, /Super Admin/);
  assert.equal((superAdmin.match(/Make Admin/g) ?? []).length, 1);
  assert.equal((superAdmin.match(/Remove Admin/g) ?? []).length, 1);
});

test('admin events and badges hooks match API endpoints', async () => {
  const calls = [];
  axiosInstance.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      params: config.params,
      body: config.data ? JSON.parse(config.data) : undefined,
    });
    if (config.method === 'get') return response(config, page([]));
    if (config.method === 'delete' || config.url.includes('/players/')) {
      return response(config, null, 204);
    }
    return response(config, { id: 'item-1' });
  };

  const eventBody = {
    titleBg: 'Събитие',
    titleEn: 'Event',
    descriptionBg: null,
    descriptionEn: null,
    demonId: null,
    badgeId: null,
    startedAt: '2026-12-01T00:00:00',
    endsAt: '2026-12-31T23:59:00',
    active: true,
  };
  const badgeBody = {
    code: 'HELPER',
    name: 'Helper',
    description: null,
    iconPath: '/badges/helper.png',
    color: '#f9133e',
  };

  await renderHook(() =>
    useFetchAdminEvents({ active: false, search: 'draft', page: 1, size: 20 }),
  ).result.refetch();
  await renderHook(useCreateEvent).result.mutateAsync(eventBody);
  await renderHook(useUpdateEvent).result.mutateAsync({ id: 'ev-1', data: eventBody });
  await renderHook(useDeleteEvent).result.mutateAsync('ev-1');
  await renderHook(useCreateBadge).result.mutateAsync(badgeBody);
  await renderHook(useUpdateBadge).result.mutateAsync({ id: 'b-1', data: badgeBody });
  await renderHook(useAwardBadge).result.mutateAsync({ badgeId: 'b-1', playerId: 'p-1' });
  await renderHook(useRevokeBadge).result.mutateAsync({ badgeId: 'b-1', playerId: 'p-1' });
  await renderHook(useDeleteBadge).result.mutateAsync('b-1');

  assert.deepEqual(
    calls.map((c) => `${c.method.toUpperCase()} ${c.url}`),
    [
      'GET /api/v1/events/admin',
      'POST /api/v1/events',
      'PUT /api/v1/events/ev-1',
      'DELETE /api/v1/events/ev-1',
      'POST /api/v1/badges',
      'PUT /api/v1/badges/b-1',
      'PUT /api/v1/badges/b-1/players/p-1',
      'DELETE /api/v1/badges/b-1/players/p-1',
      'DELETE /api/v1/badges/b-1',
    ],
  );
  assert.deepEqual(calls[0].params, { active: false, search: 'draft', page: 1, size: 20 });
});

test('admin validation schemas enforce backend entity and DTO constraints', () => {
  const t = i18n.t.bind(i18n);
  const demonSchema = createAdminDemonSchema(t);
  const validDemon = {
    levelId: 12345,
    levelTitle: 'Bloodbath',
    creatorName: 'Riot',
    creatorId: 500,
    description: 'Classic extreme demon',
    levelPassword: '',
    youtubeUrl: 'https://youtu.be/12345678901',
    overrideThumbnail: '',
    overrideThumbnailEnabled: false,
    musicName: 'At the Speed of Light',
    musicId: 467339,
    musicCreatorName: 'Dimrain47',
    musicUrl: 'https://www.newgrounds.com/audio/listen/467339',
    requirement: 100,
    position: 1,
    difficulty: DemonDifficulty.EXTREME,
    length: '',
    durationLabel: '',
    gameVersion: '',
    skillsetTagIds: [],
  };

  assert.equal(demonSchema.safeParse(validDemon).success, true);
  for (const invalidChange of [
    { creatorId: 0 },
    { description: '   ' },
    { musicName: '' },
    { musicId: 0 },
    { musicCreatorName: '' },
    { musicUrl: '' },
    { overrideThumbnailEnabled: true, overrideThumbnail: '' },
    { gameVersion: 0 },
  ]) {
    assert.equal(demonSchema.safeParse({ ...validDemon, ...invalidChange }).success, false);
  }

  const badgeSchema = createAdminBadgeSchema(t);
  assert.equal(
    badgeSchema.safeParse({
      code: 'EVENT_WINNER',
      name: 'Event Winner',
      description: '',
      iconPath: '',
      color: '#f9133e',
    }).success,
    true,
  );
  assert.equal(
    badgeSchema.safeParse({
      code: 'bad code',
      name: 'Bad',
      description: '',
      iconPath: '',
      color: 'red',
    }).success,
    false,
  );

  const eventSchema = createAdminEventSchema(t);
  assert.equal(
    eventSchema.safeParse({
      titleBg: 'BG',
      titleEn: 'EN',
      descriptionBg: '',
      descriptionEn: '',
      demonId: '',
      badgeId: '',
      bannerImage: '',
      badgeImage: '',
      startedAt: '2026-12-01T12:00',
      endsAt: '2026-12-01T12:00',
      ongoing: false,
      active: true,
    }).success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({
      titleBg: 'Hardest',
      titleEn: 'Hardest',
      descriptionBg: '',
      descriptionEn: '',
      demonId: '',
      badgeId: '',
      bannerImage: '/events/event-subterminal.png',
      badgeImage: '/events/badge-hardest.png',
      startedAt: '2026-12-01T12:00',
      endsAt: '',
      ongoing: true,
      active: true,
    }).success,
    true,
  );
});

test('admin user-player unlink hook hits admin DELETE endpoint', async () => {
  const calls = [];
  axiosInstance.defaults.adapter = async (config) => {
    calls.push(`${config.method.toUpperCase()} ${config.url}`);
    return response(config, undefined, 204);
  };

  await renderHook(useUnlinkPlayerFromUser).result.mutateAsync('u-42');

  assert.deepEqual(calls, ['DELETE /api/v1/users/u-42/player']);
});
