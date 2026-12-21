import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError } from 'axios';
import { axiosInstance } from '../src/lib/axios.ts';
import { installApiInterceptors } from '../src/lib/apiInterceptors.ts';
import { queryClient } from '../src/lib/queryClient.ts';
import { useFetchMe } from '../src/hooks/auth/useFetchMe.ts';
import { useChangePassword } from '../src/hooks/auth/useChangePassword.ts';
import { useLogin } from '../src/hooks/auth/useLogin.ts';
import { useRegister } from '../src/hooks/auth/useRegister.ts';
import { useLogout } from '../src/hooks/auth/useLogout.ts';
import { renderHook, response, httpError } from './helpers.mjs';

const originalAdapter = axiosInstance.defaults.adapter;
const session = { user: { id: 'user', playerId: 'player' }, canRequestPlayerClaim: false };
afterEach(() => { axiosInstance.defaults.adapter = originalAdapter; queryClient.clear(); });

test('concurrent 401s share one refresh and each original request retries once', async (t) => {
  const notices = [];
  t.after(installApiInterceptors((message) => notices.push(message)));
  let releaseRefresh;
  const gate = new Promise((resolve) => { releaseRefresh = resolve; });
  let refreshes = 0;
  const attempts = new Map();
  axiosInstance.defaults.adapter = async (config) => {
    if (config.url.endsWith('/refresh-token')) {
      refreshes++;
      await gate;
      return response(config, session);
    }
    attempts.set(config.url, (attempts.get(config.url) ?? 0) + 1);
    if (!config._retry) throw httpError(config, 401);
    return response(config, 'success');
  };
  const a = axiosInstance.get('/api/v1/records/me');
  const b = axiosInstance.get('/api/v1/player-claims/me');
  await new Promise((resolve) => setImmediate(resolve));
  releaseRefresh();
  assert.deepEqual((await Promise.all([a, b])).map((r) => r.data), ['success', 'success']);
  assert.equal(refreshes, 1);
  assert.deepEqual([...attempts.values()], [2, 2]);
  assert.deepEqual(notices, []);
});

test('a repeated 401 after refresh stops retrying', async (t) => {
  t.after(installApiInterceptors(() => {}));
  queryClient.setQueryData(['fetch_me'], session);
  let refreshes = 0;
  let attempts = 0;
  axiosInstance.defaults.adapter = async (config) => {
    if (config.url.endsWith('/refresh-token')) { refreshes++; return response(config, session); }
    attempts++;
    throw httpError(config, 401);
  };
  await assert.rejects(axiosInstance.get('/api/v1/records/me'));
  assert.equal(refreshes, 1);
  assert.equal(attempts, 2);
  assert.equal(queryClient.getQueryData(['fetch_me']), null);
});

test('expired refresh clears auth and private caches without a guest toast', async (t) => {
  const notices = [];
  t.after(installApiInterceptors((message) => notices.push(message)));
  queryClient.setQueryData(['fetch_me'], session);
  queryClient.setQueryData(['fetch_my_records', 'player'], ['private']);
  queryClient.setQueryData(['fetch_my_player_claims', 'user'], ['private']);
  queryClient.setQueryData(['fetch_admin_records', 'ALL', '', 1, 20], ['admin']);
  queryClient.setQueryData(['fetch_admin_users', '', 'ALL', 'ALL', 1, 20], ['admin']);
  axiosInstance.defaults.adapter = async (config) => { throw httpError(config, 401); };
  const { result } = renderHook(useFetchMe);
  assert.equal((await result.refetch()).data, null);
  assert.equal(queryClient.getQueryData(['fetch_me']), null);
  assert.equal(queryClient.getQueryData(['fetch_my_records', 'player']), undefined);
  assert.equal(queryClient.getQueryData(['fetch_my_player_claims', 'user']), undefined);
  assert.equal(queryClient.getQueryData(['fetch_admin_records', 'ALL', '', 1, 20]), undefined);
  assert.equal(queryClient.getQueryData(['fetch_admin_users', '', 'ALL', 'ALL', 1, 20]), undefined);
  assert.deepEqual(notices, []);
});

test('session network errors and refresh outages remain errors and preserve cached identity', async (t) => {
  t.after(installApiInterceptors(() => {}));
  queryClient.setQueryData(['fetch_me'], session);
  for (const failure of ['network', 'server']) {
    axiosInstance.defaults.adapter = async (config) => {
      if (failure === 'network') throw new AxiosError('Offline', 'ERR_NETWORK', config);
      throw httpError(config, config.url.endsWith('/refresh-token') ? 503 : 401);
    };
    const { result, client } = renderHook(useFetchMe);
    await assert.rejects(result.refetch({ throwOnError: true }));
    assert.equal(client.getQueryState(['fetch_me']).status, 'error');
    assert.deepEqual(queryClient.getQueryData(['fetch_me']), session);
  }
});

test('failed login does not attempt token refresh', async (t) => {
  t.after(installApiInterceptors(() => {}));
  const requests = [];
  axiosInstance.defaults.adapter = async (config) => { requests.push(config.url); throw httpError(config, 401); };
  const { result } = renderHook(useLogin);
  await assert.rejects(result.mutateAsync({ email: 'user@example.com', password: 'wrong' }));
  assert.deepEqual(requests, ['/api/v1/auth/authenticate']);
});

test('registration follows the confirmation requirement returned by the API', async () => {
  const request = { name: 'New Player', email: 'new@example.com', password: 'test-password' };
  for (const [status, data, confirmationRequired] of [
    [200, { confirmationRequired: false }, false],
    [204, '', true],
  ]) {
    axiosInstance.defaults.adapter = async (config) => {
      assert.equal(config.url, '/api/v1/auth/register');
      assert.deepEqual(JSON.parse(config.data), request);
      return response(config, data, status);
    };
    const { result, client } = renderHook(useRegister);
    assert.deepEqual(await result.mutateAsync(request), { confirmationRequired });
    assert.equal(client.getQueryData(['fetch_me']), undefined);
  }
});

test('password change and logout clear session and private history', async () => {
  for (const [hook, payload, url] of [[useChangePassword, { currentPassword: 'old', newPassword: 'new-password' }, '/api/v1/auth/change-password'], [useLogout, undefined, '/api/v1/auth/logout']]) {
    const { result, client } = renderHook(hook);
    client.setQueryData(['fetch_me'], session);
    client.setQueryData(['fetch_my_records', 'player'], ['private']);
    client.setQueryData(['fetch_my_player_claims', 'user'], ['private']);
    axiosInstance.defaults.adapter = async (config) => {
      assert.equal(config.url, url);
      assert.equal(config.withCredentials, true);
      if (payload) assert.deepEqual(JSON.parse(config.data), payload);
      return response(config, null, 204);
    };
    await result.mutateAsync(payload);
    assert.equal(client.getQueryData(['fetch_me']), null);
    assert.equal(client.getQueryData(['fetch_my_records', 'player']), undefined);
    assert.equal(client.getQueryData(['fetch_my_player_claims', 'user']), undefined);
  }
});
