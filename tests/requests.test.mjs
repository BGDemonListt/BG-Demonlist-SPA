import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { axiosInstance } from '../src/lib/axios.ts';
import { useFetchDemons, useFetchInfiniteDemons } from '../src/hooks/demons/useFetchDemons.ts';
import { useFetchDemonOptions } from '../src/hooks/demons/useFetchDemonOptions.ts';
import { useFetchDemonRecords } from '../src/hooks/demons/useFetchDemonRecords.ts';
import { useFetchAllDemons } from '../src/hooks/demons/useFetchAllDemons.ts';
import { useFetchAllPlayers } from '../src/hooks/players/useFetchAllPlayers.ts';
import { useFetchClaimablePlayers } from '../src/hooks/players/useFetchClaimablePlayers.ts';
import { useFetchMyPlayerClaims } from '../src/hooks/players/useFetchMyPlayerClaims.ts';
import { useFetchMyRecords } from '../src/hooks/records/useFetchMyRecords.ts';
import { useCreateRecord } from '../src/hooks/records/useCreateRecord.ts';
import { useFetchRecordOrder, useSaveRecordOrder } from '../src/hooks/records/useRecordOrder.ts';
import { useFetchEvents } from '../src/hooks/events/useFetchEvents.ts';
import { useFetchStats } from '../src/hooks/stats/useFetchStats.ts';
import { ListTier } from '../src/types/index.ts';
import { renderHook, response, page, httpError } from './helpers.mjs';
import { RecordOrderConflictError } from '../src/utils/recordOrder.ts';

const originalAdapter = axiosInstance.defaults.adapter;
afterEach(() => { axiosInstance.defaults.adapter = originalAdapter; });

test('demon tiers map to inclusive API positions and repeat tagIds', async () => {
  for (const [tier, minPosition, maxPosition] of [[ListTier.MAIN, 1, 50], [ListTier.EXTENDED, 51, 150], [ListTier.BEGINNER, 151, undefined]]) {
    axiosInstance.defaults.adapter = async (config) => {
      assert.equal(config.url, '/api/v1/demons');
      assert.equal(config.withCredentials, true);
      assert.equal(config.params.minPosition, minPosition);
      assert.equal(config.params.maxPosition, maxPosition);
      assert.equal(config.params.size, 20);
      assert.equal(config.params.tagMatch, 'ALL');
      assert.match(axiosInstance.getUri(config), /tagIds=tag-a&tagIds=tag-b/);
      return response(config, page([]));
    };
    const { result } = renderHook(() => useFetchDemons({ tier, tagIds: ['tag-a', 'tag-b'], tagMatch: 'ALL' }));
    const fetched = await result.refetch();
    assert.ifError(fetched.error);
    assert.equal(fetched.isSuccess, true);
  }
});

test('infinite demon queries append filtered pages and stop at the last page', async () => {
  const requests = [];
  const first = { id: 'rank-51' };
  const second = { id: 'rank-71' };
  axiosInstance.defaults.adapter = async (config) => {
    requests.push(config.params.page);
    assert.equal(config.url, '/api/v1/demons');
    assert.equal(config.params.name, 'night');
    assert.deepEqual(config.params.tagIds, ['tag-a']);
    assert.equal(config.params.minPosition, 51);
    assert.equal(config.params.maxPosition, 150);
    assert.equal(config.params.sort, 'POSITION');
    assert.equal(config.params.size, 20);
    assert.ok(config.signal instanceof AbortSignal);
    const currentPage = config.params.page;
    return response(config, page([currentPage === 1 ? first : second], currentPage, 2));
  };

  const { result } = renderHook(() => useFetchInfiniteDemons({
    tier: ListTier.EXTENDED, name: 'night', tagIds: ['tag-a'],
  }));
  assert.equal((await result.refetch()).hasNextPage, true);
  const [next] = await Promise.all([
    result.fetchNextPage({ cancelRefetch: false }),
    result.fetchNextPage({ cancelRefetch: false }),
  ]);
  assert.deepEqual(next.data.pages.flatMap(({ content }) => content), [first, second]);
  assert.equal(next.hasNextPage, false);
  await result.fetchNextPage();
  assert.deepEqual(requests, [1, 2]);
});

test('retrying a later demon page keeps the cards already loaded', async () => {
  let pageTwoAttempts = 0;
  axiosInstance.defaults.adapter = async (config) => {
    const currentPage = config.params.page;
    if (currentPage === 2 && ++pageTwoAttempts === 1) throw httpError(config, 503);
    return response(config, page([{ id: `page-${currentPage}` }], currentPage, 2));
  };

  const { result } = renderHook(() => useFetchInfiniteDemons({ tier: ListTier.MAIN }));
  const first = await result.refetch();
  const failure = await result.fetchNextPage();
  assert.equal(failure.isFetchNextPageError, true);
  assert.deepEqual(failure.data.pages, first.data.pages);
  const retry = await result.fetchNextPage();
  assert.equal(retry.isSuccess, true);
  assert.deepEqual(retry.data.pageParams, [1, 2]);
  assert.equal(pageTwoAttempts, 2);
});

test('submission options use the full lightweight endpoint', async () => {
  const options = Array.from({ length: 205 }, (_, i) => ({ id: `d-${i}`, levelId: i + 1, name: `Demon ${i}`, position: i + 1 }));
  axiosInstance.defaults.adapter = async (config) => {
    assert.equal(config.url, '/api/v1/demons/options');
    assert.equal(config.params.page, undefined);
    return response(config, options);
  };
  const { result } = renderHook(() => useFetchDemonOptions());
  assert.equal((await result.refetch()).data.length, 205);
});

test('public records preserve partial runs and independent victor metadata', async () => {
  const envelope = { records: page([{ id: 'record', progress: 60, holder: { id: 'partial' } }], 2, 3), totalVictors: 40, firstVictor: { id: 'earliest-victor' } };
  axiosInstance.defaults.adapter = async (config) => {
    assert.equal(config.url, '/api/v1/demons/12345/records');
    assert.deepEqual(config.params, { page: 2, size: 20 });
    return response(config, envelope);
  };
  const { result } = renderHook(() => useFetchDemonRecords({ levelId: 12345, page: 2 }));
  assert.deepEqual((await result.refetch()).data, envelope);
});

test('record ordering loads the full approved list at one revision and saves IDs in one request', async () => {
  const first = { id: 'a', playerName: 'Player A', progress: 100 };
  const second = { id: 'b', playerName: 'Player B', progress: 70 };
  axiosInstance.defaults.adapter = async (config) => {
    assert.equal(config.url, '/api/v1/demons/12345/records/order');
    assert.equal(config.withCredentials, true);
    if (config.method === 'put') {
      assert.deepEqual(JSON.parse(config.data), { revision: 4, recordIds: ['b', 'a'] });
      return response(config, 5);
    }
    const { page: currentPage, size } = config.params;
    assert.equal(size, 100);
    return response(config, {
      revision: 4,
      records: page(currentPage === 1 ? [first] : [second], currentPage, 2, size),
    });
  };
  const { result: reader } = renderHook(() => useFetchRecordOrder(12345));
  assert.deepEqual((await reader.refetch()).data, { revision: 4, records: [first, second] });
  const { result: writer, client } = renderHook(() => useSaveRecordOrder(12345));
  assert.equal(await writer.mutateAsync({ revision: 4, records: [second, first] }), 5);
  assert.deepEqual(client.getQueryData(['record_order', 12345]), { revision: 5, records: [second, first] });
});

test('record ordering rejects mixed revisions and reports a stale save', async () => {
  axiosInstance.defaults.adapter = async (config) => {
    if (config.method === 'put') throw httpError(config, 409);
    const currentPage = config.params.page;
    return response(config, { revision: currentPage, records: page([], currentPage, 2, 100) });
  };
  const { result: reader } = renderHook(() => useFetchRecordOrder(12345));
  await assert.rejects(reader.refetch({ throwOnError: true }), RecordOrderConflictError);
  const { result: writer } = renderHook(() => useSaveRecordOrder(12345));
  await assert.rejects(writer.mutateAsync({ revision: 1, records: [] }), RecordOrderConflictError);
});

test('private histories and claim search send API pagination and filters', async () => {
  for (const [hook, url, params] of [
    [() => useFetchMyRecords('linked-player', { page: 3, size: 5 }), '/api/v1/records/me', { page: 3, size: 5 }],
    [() => useFetchClaimablePlayers({ name: 'zero-point', page: 2 }), '/api/v1/players/claimable', { name: 'zero-point', page: 2, size: 20 }],
  ]) {
    axiosInstance.defaults.adapter = async (config) => {
      assert.equal(config.url, url);
      assert.deepEqual(config.params, params);
      return response(config, page([]));
    };
    const { result } = renderHook(hook);
    assert.equal((await result.refetch()).isSuccess, true);
  }

  const claimState = { player: { id: 'p-1', name: 'Alex', points: 100, position: 5 }, pendingClaim: null };
  axiosInstance.defaults.adapter = async (config) => {
    assert.equal(config.url, '/api/v1/player-claims/me');
    assert.equal(config.params, undefined);
    return response(config, claimState);
  };
  const { result } = renderHook(() => useFetchMyPlayerClaims('requester'));
  assert.deepEqual((await result.refetch()).data, claimState);
});

test('normal record submission omits player and moderation fields', async () => {
  axiosInstance.defaults.adapter = async (config) => {
    assert.equal(config.method, 'post');
    assert.equal(config.url, '/api/v1/records');
    assert.deepEqual(JSON.parse(config.data), { demonId: 'demon', progress: 100, youtubeUrl: 'https://youtu.be/12345678901', rawFootageUrl: 'https://example.com/raw', description: 'Notes' });
    return response(config, { id: 'new-record' });
  };
  const { result } = renderHook(() => useCreateRecord());
  await result.mutateAsync({ id: 'ignored', playerId: 'ignored', status: 'ACCEPTED', demonId: 'demon', progress: 100, youtubeUrl: 'https://youtu.be/12345678901', rawFootageUrl: 'https://example.com/raw', description: 'Notes' });
});

test('calculator loads every page with endpoint-specific sizes and removes duplicates', async () => {
  for (const [hook, url, size] of [[useFetchAllDemons, '/api/v1/demons', 100], [useFetchAllPlayers, '/api/v1/players', undefined]]) {
    const requested = [];
    axiosInstance.defaults.adapter = async (config) => {
      assert.equal(config.url, url);
      assert.equal(config.params.size, size);
      requested.push(config.params.page);
      return response(config, page([{ id: `p-${config.params.page}`, position: config.params.page, points: 10 }, { id: 'duplicate', position: 4, points: 0 }], config.params.page, 3));
    };
    const { result } = renderHook(hook);
    assert.equal((await result.refetch()).data.length, 4);
    assert.deepEqual(requested, [1, 2, 3]);
  }
});

test('home stats and events consume live response contracts', async () => {
  const stats = { totalPlayers: 12, totalDemons: 34, totalAcceptedRecords: 56, totalPoints: 78.9 };
  axiosInstance.defaults.adapter = async (config) => {
    if (config.url === '/api/v1/stats') return response(config, stats);
    assert.equal(config.url, '/api/v1/events');
    assert.deepEqual(config.params, { search: 'winter', page: 2, size: 20 });
    return response(config, page([{ id: 'event', active: true, titleEn: 'Winter' }], 2, 3));
  };
  assert.deepEqual((await renderHook(useFetchStats).result.refetch()).data, stats);
  assert.equal((await renderHook(() => useFetchEvents({ search: 'winter', page: 2 })).result.refetch()).data.content[0].titleEn, 'Winter');
});
