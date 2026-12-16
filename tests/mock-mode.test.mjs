import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHook } from './helpers.mjs';

process.env.BGDL_TEST_MOCK = 'true';
const values = new Map();
globalThis.window = { localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) } };
const { axiosInstance } = await import('../src/lib/axios.ts');
const { mockLogin, mockLogout } = await import('../src/mocks/index.ts');
const { useFetchDemonOptions } = await import('../src/hooks/demons/useFetchDemonOptions.ts');
const { useFetchMyRecords } = await import('../src/hooks/records/useFetchMyRecords.ts');
const { useFetchStats } = await import('../src/hooks/stats/useFetchStats.ts');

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
