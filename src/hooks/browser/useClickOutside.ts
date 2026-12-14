import { useEffect, useRef, type RefObject } from 'react';

interface UseClickOutsideOptions {
  enabled?: boolean;
  closeOnEscape?: boolean;
}

export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  onOutside: () => void,
  options: UseClickOutsideOptions = {},
): void {
  const { enabled = true, closeOnEscape = true } = options;
  const callbackRef = useRef(onOutside);

  useEffect(() => {
    callbackRef.current = onOutside;
  }, [onOutside]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callbackRef.current();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === 'Escape') {
        callbackRef.current();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    if (closeOnEscape) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      if (closeOnEscape) {
        window.removeEventListener('keydown', handleKeyDown);
      }
    };
  }, [ref, enabled, closeOnEscape]);
}
