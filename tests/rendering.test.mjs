import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import en from '../src/locales/en/translation.json';
import bg from '../src/locales/bg/translation.json';
import { createChangePasswordSchema, createSubmitRecordSchema } from '../src/validations/index.ts';
import SkeletonHandoff from '../src/components/skeleton/SkeletonHandoff.tsx';
import { formatGdGameVersion, resolveApiFileUrl } from '../src/utils/format.ts';
import MobileAuthSection from '../src/components/header/MobileAuthSection.tsx';
import UserMenuDropdown from '../src/components/header/UserMenuDropdown.tsx';
import LevelStatsBar from '../src/pages/level-detail/components/LevelStatsBar.tsx';
import LevelVictorsTable from '../src/pages/level-detail/components/LevelVictorsTable.tsx';
import VictorRow from '../src/pages/level-detail/components/VictorRow.tsx';
import ProfileBadges from '../src/pages/profile/components/ProfileBadges.tsx';
import ProfileHeroBanner from '../src/pages/profile/components/ProfileHeroBanner.tsx';
import HomeHeroSection from '../src/pages/home/components/HomeHeroSection.tsx';
import Maintenance from '../src/pages/maintenance/Maintenance.tsx';
import { page } from './helpers.mjs';

const i18n = createInstance();
await i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { translation: en }, bg: { translation: bg } }, interpolation: { escapeValue: false } });
const render = (component, props) => renderToStaticMarkup(createElement(I18nextProvider, { i18n },
  createElement(MemoryRouter, null, createElement(component, props))));
const holder = { id: 'holder', name: 'First Victor', points: 10, position: 1, region: null, badges: [] };
const demon = { id: 'demon', levelId: 12345, position: 2, points: 321.5 };

test('a pending handoff announces loading and keeps the placeholder and hidden content out of focus order', () => {
  const html = render(SkeletonHandoff, {
    isLoading: true,
    fallback: createElement('div', null, 'Placeholder'),
    children: createElement('button', null, 'Loaded action'),
  });
  assert.match(html, /data-handoff="pending"/);
  assert.match(html, /role="status">Loading\.\.\.</);
  assert.match(html, /class="bgdl-handoff-content" hidden=""/);
  assert.match(html, /aria-hidden="true" inert=""/);
});

test('a ready handoff renders cached content without a placeholder or loading status', () => {
  const html = render(SkeletonHandoff, {
    isLoading: false,
    fallback: createElement('div', null, 'Placeholder'),
    children: createElement('button', null, 'Loaded action'),
  });
  assert.match(html, /data-handoff="ready"/);
  assert.match(html, /<button>Loaded action<\/button>/);
  assert.doesNotMatch(html, /Placeholder|role="status"| hidden=""/);
});

test('mobile and desktop account names link to the linked player profile', () => {
  const user = { name: 'ExamplePlayer', playerId: 'player-1' };
  const mobile = render(MobileAuthSection, { user, isAuthenticated: true });
  const desktop = render(UserMenuDropdown, { user, isOpen: false });
  assert.match(mobile, /href="\/players\/player-1"[^>]*>.*>ExamplePlayer<\/span><\/a>/);
  assert.match(desktop, /href="\/players\/player-1"[^>]*>ExamplePlayer<\/a>/);
  assert.match(desktop, /aria-haspopup="menu" aria-label="Open menu"/);
});

test('accounts without a linked player have no account profile link', () => {
  const user = { name: 'ExamplePlayer', playerId: null };
  const mobile = render(MobileAuthSection, { user, isAuthenticated: true });
  const desktop = render(UserMenuDropdown, { user, isOpen: true });
  assert.match(mobile, />ExamplePlayer</);
  assert.match(desktop, />ExamplePlayer</);
  assert.doesNotMatch(mobile, /href="\/players\//);
  assert.doesNotMatch(desktop, /href="\/players\//);
});

test('victor stats use envelope totals and First Victor independently of visible rows', () => {
  const html = render(LevelStatsBar, { demon, totalVictors: 45, firstVictor: holder });
  assert.match(html, />45</);
  assert.match(html, /First Victor/);
  assert.match(html, /href="\/players\/holder"/);
  assert.match(html, /321\.50/);
});

test('first displayed row receives no First Victor highlight unless marked', () => {
  const victor = { id: 'record', player: holder, progress: 50, youtubeUrl: 'https://youtu.be/12345678901', isFirstVictor: false };
  const html = render(VictorRow, { victor, rank: 1 });
  assert.doesNotMatch(html, /border-red bg-box-red/);
  assert.match(html, /50%/);
  assert.match(render(VictorRow, { victor: { ...victor, progress: 100, isFirstVictor: true }, rank: 22 }), /border-red bg-box-red/);
});

test('record table renders page offsets and server pagination without submission dates', () => {
  const createdAt = new Date(Date.now() - 2 * 86400000).toISOString();
  const data = { records: page([{ id: 'record', progress: 65, youtubeUrl: 'https://youtu.be/12345678901', createdAt, holder }], 2, 3), totalVictors: 45, firstVictor: null };
  const html = render(LevelVictorsTable, { demon, data, page: 2, isLoading: false, isError: false, onRetry() {}, onPageChange() {} });
  assert.match(html, /#21/);
  assert.match(html, /65%/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /href="https:\/\/youtu\.be\/12345678901"/);
  assert.doesNotMatch(html, />Submitted<|\bago\b/);
});

test('API badges resolve server icons and nullable colors have a fallback', () => {
  const badges = [{ id: 'badge', code: 'AWARD', name: 'Award', description: null, iconPath: '/badges/award.png', color: null }, { id: 'empty', code: 'EMPTY', name: 'No Icon', description: null, iconPath: null, color: null }];
  const html = render(ProfileBadges, { badges });
  assert.match(html, /http:\/\/localhost:8080\/files\/badges\/award.png/);
  assert.match(html, /lucide-medal/);
  assert.doesNotMatch(html, /null99|null55|null18/);
});

test('profile membership derives its year from API createdAt', () => {
  const html = render(ProfileHeroBanner, { player: { ...holder, hardestDemon: null, createdAt: '2023-08-01T12:00:00' }, isOwnProfile: false });
  assert.match(html, /2023/);
});

test('record creation requires raw footage and HTTP URLs within API limits', () => {
  const schema = createSubmitRecordSchema(i18n.t.bind(i18n));
  const valid = { demonId: 'demon', youtubeUrl: 'https://youtu.be/12345678901', rawFootageUrl: 'https://example.com/raw', description: '', acceptedRules: true };
  assert.equal(schema.safeParse(valid).success, true);
  for (const change of [{ rawFootageUrl: '' }, { rawFootageUrl: 'file:///private/raw' }, { youtubeUrl: 'https://example.com/' + 'a'.repeat(256) }, { acceptedRules: false }]) {
    assert.equal(schema.safeParse({ ...valid, ...change }).success, false);
  }
});

test('password limits count UTF-8 bytes and confirmation must match', () => {
  const schema = createChangePasswordSchema(i18n.t.bind(i18n));
  const values = (password) => ({ currentPassword: 'current', newPassword: password, confirmPassword: password });
  assert.equal(schema.safeParse(values('a'.repeat(72))).success, true);
  assert.equal(schema.safeParse(values('a'.repeat(73))).success, false);
  assert.equal(schema.safeParse(values('я'.repeat(36))).success, true);
  assert.equal(schema.safeParse(values('я'.repeat(37))).success, false);
  assert.equal(schema.safeParse(values('short')).success, false);
  assert.equal(schema.safeParse({ ...values('new-password'), confirmPassword: 'different' }).success, false);
});

test('metadata does not invent a GD version and file paths use API origin', () => {
  assert.equal(formatGdGameVersion(21), '2.1');
  assert.equal(formatGdGameVersion(null), '—');
  assert.equal(resolveApiFileUrl('/flags/sofia.png'), 'http://localhost:8080/files/flags/sofia.png');
  assert.equal(resolveApiFileUrl('https://cdn.example.com/flag.png'), 'https://cdn.example.com/flag.png');
});

test('home hero renders an autoplaying looping muted background video', () => {
  const html = render(HomeHeroSection, {
    stats: { totalPlayers: 50, totalDemons: 300, totalAcceptedRecords: 500, totalPoints: 10000 },
    isStatsLoading: false,
  });
  assert.match(html, /<video[^>]*src="\/videos\/home-hero-bg\.mp4"/);
  assert.match(html, /<video[^>]*poster="\/videos\/home-hero-poster\.jpg"/);
  assert.match(html, /<video[^>]*autoplay=""/i);
  assert.match(html, /<video[^>]*loop=""/i);
  assert.match(html, /<video[^>]*playsinline=""/i);
});

test('maintenance page renders localized notice and Discord link', () => {
  const html = render(Maintenance, {});
  assert.match(html, /Maintenance Mode/);
  assert.match(html, /currently under maintenance/i);
  assert.match(html, /Join Server/);
});
