import { useEffect, useMemo, useRef, useState } from 'react';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import { ListTier, type IDemonSummary } from '../../../types';
import type { IRouletteSavedState } from '../types/roulette.types';
import { computeRoundAdvance } from '../utils/rouletteEngine';
import {
  buildWheelStrip,
  filterDemonsByTiers,
  loadRouletteState,
  parseRouletteState,
  saveRouletteState,
  shuffleDemons,
} from '../utils/rouletteStorage';

const SPIN_DURATION_MS = 2200;

export function useRouletteGame(allDemons: IDemonSummary[]) {
  const [state, setState] = useState<IRouletteSavedState>(loadRouletteState);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinId, setSpinId] = useState(0);
  const [wheelStrip, setWheelStrip] = useState<IDemonSummary[]>([]);
  const spinTimerRef = useRef<number | null>(null);

  const filteredPool = useMemo(
    () => filterDemonsByTiers(allDemons, state.settings.tiers),
    [allDemons, state.settings.tiers],
  );

  useEffect(() => {
    saveRouletteState(state);
  }, [state]);

  const clearSpinTimer = () => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  useEffect(() => clearSpinTimer, []);

  const revealDemon = (
    winner: IDemonSummary,
    queue: IDemonSummary[],
    nextPercent: number,
    history: IRouletteSavedState['history'],
    skipAnim: boolean,
  ) => {
    clearSpinTimer();
    if (skipAnim) {
      setIsSpinning(false);
      setWheelStrip([]);
      setState((prev) => ({
        ...prev,
        currentPercent: nextPercent,
        activeDemon: winner,
        queue,
        history,
        status: 'active',
      }));
      return;
    }

    setWheelStrip(buildWheelStrip(filteredPool, winner));
    setSpinId((prev) => prev + 1);
    setIsSpinning(true);
    setState((prev) => ({
      ...prev,
      currentPercent: nextPercent,
      activeDemon: null,
      queue,
      history,
      status: 'active',
    }));

    spinTimerRef.current = window.setTimeout(() => {
      spinTimerRef.current = null;
      setIsSpinning(false);
      setState((prev) => ({ ...prev, activeDemon: winner, status: 'active' }));
    }, SPIN_DURATION_MS);
  };

  const toggleTier = (tier: ListTier) =>
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        tiers: { ...prev.settings.tiers, [tier]: !prev.settings.tiers[tier] },
      },
    }));

  const toggleSkipAnimation = () =>
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        skipAnimation: !prev.settings.skipAnimation,
      },
    }));

  const startNewGame = () => {
    if (filteredPool.length === 0) return;
    const [first, ...rest] = shuffleDemons(filteredPool);
    revealDemon(first, rest, 1, [], state.settings.skipAnimation);
  };

  const advanceRound = (achievedPercent: number, skipped: boolean) => {
    if (isSpinning) return;
    const result = computeRoundAdvance(state, filteredPool, achievedPercent, skipped);
    if (!result) return;

    if (result.isWon) {
      clearSpinTimer();
      setIsSpinning(false);
      setState((prev) => ({
        ...prev,
        currentPercent: ROULETTE_TOTAL_ROUNDS,
        activeDemon: null,
        history: result.nextHistory,
        status: 'won',
      }));
      return;
    }

    revealDemon(
      result.nextDemon,
      result.restQueue,
      result.nextPercent,
      result.nextHistory,
      state.settings.skipAnimation,
    );
  };

  const giveUp = () => {
    clearSpinTimer();
    setIsSpinning(false);
    setState((prev) => ({ ...prev, status: 'gave_up' }));
  };

  const importSaveJson = (rawJson: string): boolean => {
    const parsed = parseRouletteState(rawJson);
    if (!parsed) return false;
    clearSpinTimer();
    setIsSpinning(false);
    setWheelStrip([]);
    setState(parsed);
    return true;
  };

  return {
    state,
    filteredPool,
    isSpinning,
    spinId,
    wheelStrip,
    toggleTier,
    toggleSkipAnimation,
    startNewGame,
    submitPercent: (pct: number) => advanceRound(pct, false),
    skipLevel: () => advanceRound(state.currentPercent, true),
    giveUp,
    importSaveJson,
  };
}
