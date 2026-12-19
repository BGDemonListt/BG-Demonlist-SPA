import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { focusManager, onlineManager, QueryClient, QueryClientProvider, QueryObserver } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { AuthContext } from '../src/contexts/AuthContext.ts';
import en from '../src/locales/en/translation.json';
import bg from '../src/locales/bg/translation.json';
import AdminLayout from '../src/pages/admin/AdminLayout.tsx';
import { axiosInstance } from '../src/lib/axios.ts';
import { useFetchGuidelines, FETCH_GUIDELINES_QUERY_KEY } from '../src/hooks/guidelines/useFetchGuidelines.ts';
import { useUpdateGuidelines } from '../src/hooks/guidelines/useUpdateGuidelines.ts';
import GuidelinesMarkdown from '../src/components/guidelines-markdown/GuidelinesMarkdown.tsx';
import Rules from '../src/pages/rules/Rules.tsx';
import { createGuidelinesSchema, GUIDELINES_MAX_LENGTH } from '../src/validations/guidelines.validation.ts';
import { renderHook, response, httpError } from './helpers.mjs';

const originalAdapter = axiosInstance.defaults.adapter;
afterEach(() => { axiosInstance.defaults.adapter = originalAdapter; });
const renderMarkdown = (markdown) => renderToStaticMarkup(createElement(GuidelinesMarkdown, { markdown }));

test('guidelines fetch once across mounts, focus, and reconnect, and publishing updates observers without another GET', async (t) => {
  const calls = [];
  const initial = { markdownBg: '# BG', markdownEn: '# EN', updatedAt: 'old' };
  const saved = { markdownBg: '# New BG', markdownEn: '# New EN', updatedAt: 'new' };
  axiosInstance.defaults.adapter = async (config) => {
    calls.push(config.method);
    return response(config, config.method === 'put' ? saved : initial);
  };
  const { result, client } = renderHook(() => ({ query: useFetchGuidelines(), update: useUpdateGuidelines() }));
  client.mount();
  t.after(() => { client.unmount(); client.clear(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });
  const options = client.getQueryCache().find({ queryKey: [FETCH_GUIDELINES_QUERY_KEY] }).options;
  const first = new QueryObserver(client, options);
  let unsubscribe;
  await new Promise((resolve) => {
    unsubscribe = first.subscribe((state) => { if (state.isSuccess) resolve(); });
  });
  unsubscribe();

  const second = new QueryObserver(client, options);
  const stop = second.subscribe(() => {});
  t.after(stop);
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  onlineManager.setOnline(false);
  onlineManager.setOnline(true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(calls, ['get']);
  assert.deepEqual(second.getCurrentResult().data, initial);

  await result.update.mutateAsync({ markdownBg: saved.markdownBg, markdownEn: saved.markdownEn });
  assert.deepEqual(second.getCurrentResult().data, saved);
  assert.deepEqual(calls, ['get', 'put']);
});

test('failed startup fetch stays failed across mounts and reconnect until explicitly retried', async (t) => {
  let calls = 0;
  axiosInstance.defaults.adapter = async (config) => {
    calls++;
    if (calls === 1) throw httpError(config, 503);
    return response(config, { markdownBg: '# BG', markdownEn: '# EN', updatedAt: 'now' });
  };
  const { result, client } = renderHook(useFetchGuidelines);
  client.mount();
  t.after(() => { client.unmount(); client.clear(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });
  const options = client.getQueryCache().find({ queryKey: [FETCH_GUIDELINES_QUERY_KEY] }).options;
  const first = new QueryObserver(client, options);
  let unsubscribe;
  await new Promise((resolve) => {
    unsubscribe = first.subscribe((state) => { if (state.isError) resolve(); });
  });
  unsubscribe();
  const second = new QueryObserver(client, options);
  const stop = second.subscribe(() => {});
  t.after(stop);
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  onlineManager.setOnline(false);
  onlineManager.setOnline(true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(second.getCurrentResult().isError, true);
  assert.equal((await result.refetch()).isSuccess, true);
  assert.equal(calls, 2);
});

test('guidelines GET and admin PUT preserve Markdown and update the public query cache', async () => {
  const calls = [];
  const body = { markdownBg: '# BG\n\n    indented code\n', markdownEn: '# EN\n\n- Updated rule\n' };
  const saved = { ...body, updatedAt: '2026-12-19T12:00:00' };
  axiosInstance.defaults.adapter = async (config) => {
    calls.push({ method: config.method, url: config.url, body: config.data && JSON.parse(config.data) });
    return response(config, saved);
  };
  assert.deepEqual((await renderHook(useFetchGuidelines).result.refetch()).data, saved);
  const { result, client } = renderHook(useUpdateGuidelines);
  assert.deepEqual(await result.mutateAsync(body), saved);
  assert.deepEqual(client.getQueryData([FETCH_GUIDELINES_QUERY_KEY]), saved);
  assert.deepEqual(calls, [
    { method: 'get', url: '/api/v1/guidelines', body: undefined },
    { method: 'put', url: '/api/v1/guidelines', body },
  ]);
});

test('a rejected guidelines save does not replace the published cache', async () => {
  axiosInstance.defaults.adapter = async (config) => { throw httpError(config, 403); };
  const { result, client } = renderHook(useUpdateGuidelines);
  const published = { markdownBg: '# BG', markdownEn: '# EN', updatedAt: 'old' };
  client.setQueryData([FETCH_GUIDELINES_QUERY_KEY], published);
  await assert.rejects(result.mutateAsync({ markdownBg: 'changed', markdownEn: 'changed' }));
  assert.deepEqual(client.getQueryData([FETCH_GUIDELINES_QUERY_KEY]), published);
});

test('a late guidelines GET cannot overwrite a successful publication', async () => {
  const saved = { markdownBg: '# New BG', markdownEn: '# New EN', updatedAt: 'new' };
  let finishRead;
  let signalReadStarted;
  const readStarted = new Promise((resolve) => { signalReadStarted = resolve; });
  axiosInstance.defaults.adapter = async (config) => {
    if (config.method === 'put') return response(config, saved);
    return new Promise((resolve) => {
      finishRead = () => resolve(response(config, { ...saved, markdownEn: '# Old EN' }));
      signalReadStarted();
    });
  };
  const { result, client } = renderHook(() => ({ query: useFetchGuidelines(), update: useUpdateGuidelines() }));
  const pendingRead = result.query.refetch();
  await readStarted;
  await result.update.mutateAsync({ markdownBg: saved.markdownBg, markdownEn: saved.markdownEn });
  finishRead();
  await pendingRead;
  assert.deepEqual(client.getQueryData([FETCH_GUIDELINES_QUERY_KEY]), saved);
});

test('Markdown headings preserve banners and inner cards, including fenced headings and reference links', () => {
  const html = renderMarkdown('# Rules\n\nIntroduction.\n\n## Submissions\n\n### Video\n\n- **Proof** required\n  - With clicks\n\n### Mods\n\n[Allowed][rules]\n\n```md\n## Not a section\n```\n\n[rules]: https://example.com/rules');
  assert.equal((html.match(/class="guidelines-section"/g) ?? []).length, 2);
  assert.equal((html.match(/class="guidelines-banner"/g) ?? []).length, 2);
  assert.equal((html.match(/class="guidelines-inner"/g) ?? []).length, 3);
  assert.match(html, /<strong>Proof<\/strong>/);
  assert.match(html, /href="https:\/\/example.com\/rules"/);
  assert.match(html, /<code class="language-md">## Not a section/);
  assert.match(renderMarkdown('Plain Markdown without headings.'), /guidelines-inner/);
});

test('Markdown supports tables while dropping raw HTML and unsafe link protocols', () => {
  const html = renderMarkdown('## Data\n\n| Rule | Required |\n| --- | --- |\n| Video | Yes |\n\n<script>alert(1)</script>\n\n[bad](javascript:alert%281%29)');
  assert.match(html, /<table>/);
  assert.doesNotMatch(html, /<script|javascript:/);
});

test('both translations must be nonblank and within backend limits without trimming Markdown', () => {
  const schema = createGuidelinesSchema((key) => key);
  const valid = { markdownBg: '    code\n', markdownEn: '# Rules\n' };
  assert.deepEqual(schema.parse(valid), valid);
  for (const field of ['markdownBg', 'markdownEn']) {
    for (const invalid of ['', ' \n\t ', 'x'.repeat(GUIDELINES_MAX_LENGTH + 1)]) {
      assert.equal(schema.safeParse({ ...valid, [field]: invalid }).success, false);
    }
    assert.equal(schema.safeParse({ ...valid, [field]: 'x'.repeat(GUIDELINES_MAX_LENGTH) }).success, true);
  }
});

test('public rules follow the selected language and expose editing only to admins', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  client.setQueryData([FETCH_GUIDELINES_QUERY_KEY], { markdownBg: '# Bulgarian rules', markdownEn: '# English rules', updatedAt: 'now' });
  const i18n = createInstance();
  await i18n.init({ lng: 'en', resources: { en: { translation: en }, bg: { translation: bg } } });
  const auth = { user: null, isAdmin: false, isAuthenticated: false, isLoading: false, canRequestPlayerClaim: false, logout: async () => {}, refreshSession: async () => {} };
  const render = (overrides = {}) => renderToStaticMarkup(createElement(I18nextProvider, { i18n },
    createElement(QueryClientProvider, { client }, createElement(AuthContext.Provider, { value: { ...auth, ...overrides } }, createElement(Rules)))));
  assert.match(render(), /English rules/);
  assert.doesNotMatch(render(), /Edit guidelines/);
  assert.doesNotMatch(render({ isAuthenticated: true }), /Edit guidelines/);
  assert.match(render({ isAdmin: true, isAuthenticated: true }), /Edit guidelines/);
  await i18n.changeLanguage('bg');
  assert.match(render(), /Bulgarian rules/);
});

test('admin navigation keeps every destination in labeled groups and marks the active page', async () => {
  const i18n = createInstance();
  await i18n.init({ lng: 'en', resources: { en: { translation: en } } });
  const html = renderToStaticMarkup(createElement(I18nextProvider, { i18n },
    createElement(MemoryRouter, { initialEntries: ['/admin/users'] }, createElement(AdminLayout))));
  for (const label of ['Moderation', 'Demon List', 'Content']) {
    assert.match(html, new RegExp(`role="group" aria-label="${label}"`));
  }
  for (const route of ['records', 'claims', 'users', 'demons', 'tags', 'events', 'badges']) {
    assert.match(html, new RegExp(`href="/admin/${route}"`));
  }
  assert.match(html, /aria-current="page"[^>]*href="\/admin\/users"/);
  assert.doesNotMatch(html, /href="\/admin\/guidelines"/);
});
