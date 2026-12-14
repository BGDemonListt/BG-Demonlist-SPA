import { useEffect, useRef, useState } from 'react';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';
import type { IRouletteSavedState } from '../types/roulette.types';
import {
  buildWheelStrip,
  INITIAL_ROULETTE_STATE,
  loadRouletteState,
  parseRouletteState,
  saveRouletteState,
} from '../utils/rouletteStorage';

const SPIN_DURATION_MS = 2800;

export function useRouletteGame(demons: IDemonSummary[]) {
  const [state, setState] = useState<IRouletteSavedState>(loadRouletteState);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinId, setSpinId] = useState(0);
  const [wheelStrip, setWheelStrip] = useState<IDemonSummary[]>([]);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveRouletteState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const clearSpinTimer = () => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  const canSpin =
    demons.length > 0 &&
    !isSpinning &&
    state.activeDemon === null &&
    state.status !== 'won' &&
    state.status !== 'gave_up' &&
    state.currentPercent <= ROULETTE_TOTAL_ROUNDS;

  const spin = () => {
    if (!canSpin) return;
    const usedIds = new Set(state.completedRounds.map((r) => r.demon.id));
    const freshPool = demons.filter((d) => !usedIds.has(d.id));
    const pool = freshPool.length > 0 ? freshPool : demons;
    const winner = pool[Math.floor(Math.random() * pool.length)];

    setWheelStrip(buildWheelStrip(demons, winner));
    setSpinId((prev) => prev + 1);
    setIsSpinning(true);

    clearSpinTimer();
    spinTimerRef.current = window.setTimeout(() => {
      spinTimerRef.current = null;
      setIsSpinning(false);
      setState((prev) => ({ ...prev, activeDemon: winner, status: 'active' }));
    }, SPIN_DURATION_MS);
  };

  const markCompleted = (achievedPercent?: number) => {
    setState((prev) => {
      if (!prev.activeDemon) return prev;
      const clampedAchieved = Math.min(
        ROULETTE_TOTAL_ROUNDS,
        Math.max(prev.currentPercent, achievedPercent ?? prev.currentPercent),
      );
      const nextCompleted = [
        {
          round: prev.completedRounds.length + 1,
          targetPercent: prev.currentPercent,
          achievedPercent: clampedAchieved,
          demon: prev.activeDemon,
          completedAt: new Date().toISOString(),
        },
        ...prev.completedRounds,
      ];
      const isWon = clampedAchieved >= ROULETTE_TOTAL_ROUNDS;
      return {
        ...prev,
        currentPercent: Math.min(ROULETTE_TOTAL_ROUNDS, clampedAchieved + 1),
        activeDemon: null,
        completedRounds: nextCompleted,
        status: isWon ? 'won' : 'active',
      };
    });
  };

  const giveUp = () => {
    clearSpinTimer();
    setIsSpinning(false);
    setState((prev) => ({ ...prev, status: 'gave_up' }));
  };

  const resetGame = () => {
    clearSpinTimer();
    setIsSpinning(false);
    setWheelStrip([]);
    setState(INITIAL_ROULETTE_STATE);
  };

  const importSaveJson = (rawJson: string): boolean => {
    const parsed = parseRouletteState(rawJson);
    if (!parsed) return false;
    clearSpinTimer();
    setIsSpinning(false);
    setState(parsed);
    return true;
  };

  return {
    state,
    isSpinning,
    spinId,
    wheelStrip,
    canSpin,
    spin,
    markCompleted,
    giveUp,
    resetGame,
    importSaveJson,
  };
}
