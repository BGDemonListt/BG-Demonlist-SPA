import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHook } from './helpers.mjs';

process.env.BGDL_TEST_MOCK = 'true';
const values = new Map();
globalThis.window = { localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) } };
const { axiosInstance } = await import('../src/lib/axios.ts');
const {
  mockCreatePlayerClaim,
  mockCreateUnownedPlayer,
  mockDecidePlayerClaim,
  mockFetchMe,
  mockLogin,
  mockLogout,
  mockRegister,
} = await import('../src/mocks/index.ts');
const { PlayerClaimStatus } = await import('../src/types/index.ts');
const { useCreateRecord } = await import('../src/hooks/records/useCreateRecord.ts');
const { useFetchDemonOptions } = await import('../src/hooks/demons/useFetchDemonOptions.ts');
const { useFetchMyRecords } = await import('../src/hooks/records/useFetchMyRecords.ts');
const { useFetchStats } = await import('../src/hooks/stats/useFetchStats.ts');
const { useFetchGuidelines } = await import('../src/hooks/guidelines/useFetchGuidelines.ts');
const { useUpdateGuidelines } = await import('../src/hooks/guidelines/useUpdateGuidelines.ts');
const { MOCK_DEMONS } = await import('../src/mocks/demons.mock.ts');
const { useFetchDemonRecords } = await import('../src/hooks/demons/useFetchDemonRecords.ts');
const { useFetchPlayerDetails } = await import('../src/hooks/players/useFetchPlayerDetails.ts');
const { useFetchRecordOrder, useSaveRecordOrder } = await import('../src/hooks/records/useRecordOrder.ts');

test('optional mock mode keeps option and paginated history contracts without HTTP', async () => {
  axiosInstance.defaults.adapter = () => { throw new Error('Mock mode must not make HTTP requests'); };
  const session = await mockLogin({ email: 'admin@bgdl.bg', password: 'demo' });
  assert.ok(session.user.playerId);
  assert.ok((await renderHook(useFetchDemonOptions).result.refetch()).data.length > 0);
  const records = (await renderHook(() => useFetchMyRecords(session.user.playerId, { page: 1, size: 2 })).result.refetch()).data;
  assert.ok(Array.isArray(records.content));
  assert.ok(records.content.length <= 2);
  assert.ok((await renderHook(useFetchStats).result.refetch()).data.totalDemons > 0);
  await mockLogout();
});

test('the first mock submission creates a profile and refreshes the account link', async () => {
  const request = { name: 'New Player', email: 'new-record@example.com', password: 'demo' };
  await mockRegister(request);
  assert.equal((await mockLogin(request)).user.playerId, null);
  const [demon] = (await renderHook(useFetchDemonOptions).result.refetch()).data;
  const record = await renderHook(useCreateRecord).result.mutateAsync({
    demonId: demon.id, progress: 100, youtubeUrl: 'https://youtu.be/example',
    rawFootageUrl: 'https://example.com/raw',
  });

  const session = await mockFetchMe();
  assert.equal(session.user.playerId, record.holder.id);
  assert.equal(record.holder.name, request.name);
  assert.equal(session.canRequestPlayerClaim, false);
  await mockLogout();
  const nextSession = await mockLogin(request);
  assert.equal(nextSession.user.playerId, record.holder.id);
  assert.equal(nextSession.canRequestPlayerClaim, false);
  await mockLogout();
});

test('the first mock submission uses the existing profile after a claim is approved', async () => {
  const request = { name: 'Claimant', email: 'mock-claimant@example.com', password: 'demo' };
  const existing = await mockCreateUnownedPlayer({ name: 'Existing Profile', region: null });
  await mockRegister(request);
  await mockLogin(request);
  const claim = await mockCreatePlayerClaim(existing.id);
  await mockLogout();
  await mockDecidePlayerClaim(claim.id, PlayerClaimStatus.ACCEPTED);
  assert.equal((await mockLogin(request)).user.playerId, existing.id);

  const [demon] = (await renderHook(useFetchDemonOptions).result.refetch()).data;
  const record = await renderHook(useCreateRecord).result.mutateAsync({
    demonId: demon.id, progress: 100, youtubeUrl: 'https://youtu.be/example',
    rawFootageUrl: 'https://example.com/raw',
  });
  assert.equal(record.holder.id, existing.id);
  await mockLogout();
});

test('mock guidelines can be edited and fetched without HTTP', async () => {
  axiosInstance.defaults.adapter = () => { throw new Error('Mock mode must not make HTTP requests'); };
  const initial = (await renderHook(useFetchGuidelines).result.refetch()).data;
  assert.match(initial.markdownEn, /# BGDL Rules/);
  const body = { markdownBg: '# Updated BG', markdownEn: '# Updated EN' };
  await renderHook(useUpdateGuidelines).result.mutateAsync(body);
  const saved = (await renderHook(useFetchGuidelines).result.refetch()).data;
  assert.equal(saved.markdownBg, body.markdownBg);
  assert.equal(saved.markdownEn, body.markdownEn);
});

test('mock record ordering updates the public order and both first-victor counts', async () => {
  const { levelId } = MOCK_DEMONS.find(({ id }) => id === 'demon-7');
  const publicRecords = () => renderHook(() => useFetchDemonRecords({ levelId })).result.refetch();
  const playerFvs = async (id) =>
    (await renderHook(() => useFetchPlayerDetails(id)).result.refetch()).data.firstVictorsCount;
  const before = (await publicRecords()).data;
  const previous = before.firstVictor.id;
  const next = before.records.content.find(({ holder }) => holder.id !== previous).holder.id;
  const [previousCount, nextCount] = await Promise.all([playerFvs(previous), playerFvs(next)]);
  const snapshot = (await renderHook(() => useFetchRecordOrder(levelId)).result.refetch()).data;
  const records = [...snapshot.records].reverse();
  await renderHook(() => useSaveRecordOrder(levelId)).result.mutateAsync({ ...snapshot, records });

  const after = (await publicRecords()).data;
  assert.deepEqual(after.records.content.map(({ id }) => id), records.map(({ id }) => id));
  assert.equal(after.firstVictor.id, next);
  assert.equal(await playerFvs(previous), previousCount - 1);
  assert.equal(await playerFvs(next), nextCount + 1);
});
