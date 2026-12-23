import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mockDeleteMapPack,
  mockFetchMapPackProgress,
  mockFetchMapPacks,
  mockPreviewMapPackBonus,
  mockSaveMapPack,
  mockFetchTiers,
  mockSaveTier,
  mockMoveTier,
  mockDeleteTier,
} from '../src/mocks/map-packs.mock.ts';
import { mockDeleteDemon } from '../src/mocks/admin.demons.mock.ts';
import { calculateSimulationMetrics } from '../src/pages/calculator/utils/calculator.ts';

test('packs use existing clears and update preview, progress and level removal on deletion', async () => {
  const demonIds = ['demon-1', 'demon-6', 'demon-7'];
  const initial = await mockPreviewMapPackBonus({ playerId: 'player-1', addedDemonIds: [], removedDemonIds: [] });
  const entry = await mockSaveMapPack(undefined, { name: 'Test Pack', tierId: 'silver', demonIds });
  assert.deepEqual(entry.levels.map(({ id }) => id), demonIds);
  assert.equal((await mockFetchMapPacks('test pack', 1, 1)).totalElements, 1);
  const started = (await mockFetchMapPackProgress('player-1', 1)).content.find(({ pack }) => pack.id === entry.pack.id);
  assert.equal(started.completedLevelCount, 3);
  assert.equal(started.earnedBonusPoints, entry.pack.bonusPoints);
  await assert.rejects(() => mockDeleteDemon(demonIds[0]), /Summit Run, Test Pack/);
  const preview = await mockPreviewMapPackBonus({ playerId: 'player-1', addedDemonIds: [], removedDemonIds: [demonIds[0]] });
  assert.equal(preview.currentBonusPoints, initial.currentBonusPoints + entry.pack.bonusPoints);
  assert.ok(preview.projectedBonusPoints < preview.currentBonusPoints);
  await mockDeleteMapPack(entry.pack.id);
  assert.equal((await mockFetchMapPacks('test pack', 1, 1)).totalElements, 0);
});

test('tier ordering, color, filtering and replacement apply to packs without changing rewards', async () => {
  const tier = await mockSaveTier(undefined, { name: 'Platinum', color: '#77EEFF' });
  const alternate = await mockSaveTier(undefined, { name: 'Diamond', color: '#AAEEFF' });
  await mockMoveTier(alternate.id, 'UP');
  const listed = (await mockFetchTiers(1, 20)).content.map(({ tier }) => tier.id);
  assert.ok(listed.indexOf(alternate.id) < listed.indexOf(tier.id));
  const entry = await mockSaveMapPack(undefined, {
    name: 'Tier test', tierId: tier.id, demonIds: ['demon-1', 'demon-6', 'demon-7'],
  });
  assert.equal((await mockFetchMapPacks('tier test', 1, 1, tier.id)).content[0].tier.color, '#77EEFF');
  await assert.rejects(() => mockDeleteTier(tier.id), /replacement tier/);
  await mockDeleteTier(tier.id, alternate.id);
  assert.equal((await mockFetchMapPacks('tier test', 1, 1, tier.id)).totalElements, 0);
  const moved = (await mockFetchMapPacks('tier test', 1, 1, alternate.id)).content[0];
  assert.equal(moved.tier.color, '#AAEEFF');
  assert.equal(moved.bonusPoints, entry.pack.bonusPoints);
  await mockDeleteMapPack(entry.pack.id);
  await mockDeleteTier(alternate.id);
});

test('calculator includes the projected pack reward in both points and rank', () => {
  const metrics = calculateSimulationMetrics({
    simulatedDemons: [{ points: 300, position: 1 }],
    loadedProfile: null,
    baselineOffset: 0,
    mapPackBonusPoints: 60,
    rankedPlayers: [{ id: 'other', name: 'Other', points: 325 }],
    customProfileName: 'Simulation',
  });
  assert.equal(metrics.projectedPoints, 360);
  assert.equal(metrics.projectedRank, 1);
});
