import { useMemo, useState } from 'react';
import type { IDemonSummary } from '../../../types';

export function useDemonEdits(baseDemons: IDemonSummary[]) {
  const [addedDemons, setAddedDemons] = useState<IDemonSummary[]>([]);
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());

  const baseDemonIds = useMemo(
    () => new Set(baseDemons.map((d) => d.id)),
    [baseDemons],
  );

  const simulatedDemons = useMemo(() => {
    const activeBase = baseDemons.filter((d) => !removedIds.has(d.id));
    const activeExtra = addedDemons.filter((d) => !baseDemonIds.has(d.id));
    return [...activeBase, ...activeExtra];
  }, [baseDemons, baseDemonIds, removedIds, addedDemons]);

  const simulatedIds = useMemo(
    () => new Set(simulatedDemons.map((d) => d.id)),
    [simulatedDemons],
  );

  const addedIds = useMemo(() => {
    const next = new Set<string>();
    for (const d of addedDemons) {
      if (!baseDemonIds.has(d.id)) next.add(d.id);
    }
    return next;
  }, [addedDemons, baseDemonIds]);

  const removedFromLoadedIds = useMemo(() => {
    const next = new Set<string>();
    for (const id of removedIds) {
      if (baseDemonIds.has(id)) next.add(id);
    }
    return next;
  }, [removedIds, baseDemonIds]);

  const resetEdits = () => {
    setAddedDemons([]);
    setRemovedIds(new Set());
  };

  const removeDemon = (demonId: string) => {
    if (baseDemonIds.has(demonId)) {
      setRemovedIds((prev) => {
        const next = new Set(prev);
        next.add(demonId);
        return next;
      });
      return;
    }
    setAddedDemons((prev) => prev.filter((d) => d.id !== demonId));
  };

  const toggleDemon = (demon: IDemonSummary) => {
    if (baseDemonIds.has(demon.id)) {
      setRemovedIds((prev) => {
        const next = new Set(prev);
        if (next.has(demon.id)) next.delete(demon.id);
        else next.add(demon.id);
        return next;
      });
      return;
    }

    setAddedDemons((prev) =>
      prev.some((d) => d.id === demon.id)
        ? prev.filter((d) => d.id !== demon.id)
        : [...prev, demon],
    );
  };

  return {
    simulatedDemons,
    simulatedIds,
    addedIds,
    removedFromLoadedIds,
    resetEdits,
    removeDemon,
    toggleDemon,
  };
}
