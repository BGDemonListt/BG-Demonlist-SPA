import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SetURLSearchParams } from 'react-router';

interface UseDebouncedUrlSearchOptions {
  urlValue: string;
  setSearchParams: SetURLSearchParams;
  paramKey?: string;
  resetPageParam?: boolean;
  delayMs?: number;
}

export function useDebouncedUrlSearch({
  urlValue,
  setSearchParams,
  paramKey = 'search',
  resetPageParam = true,
  delayMs = 250,
}: UseDebouncedUrlSearchOptions) {
  const [prevUrlValue, setPrevUrlValue] = useState(urlValue);
  const [inputValue, setInputValue] = useState(urlValue);
  const debounceRef = useRef<number | null>(null);
  const setLatestSearchParams = useRef(setSearchParams);

  if (prevUrlValue !== urlValue) {
    setPrevUrlValue(urlValue);
    setInputValue(urlValue);
  }

  useLayoutEffect(() => {
    setLatestSearchParams.current = setSearchParams;
  }, [setSearchParams]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const cancelPending = () => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  };

  const commitToUrl = (value: string) => {
    const trimmed = value.trim();
    // A tier or tag change can land before a pending search is committed.
    setLatestSearchParams.current(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set(paramKey, trimmed);
        } else {
          next.delete(paramKey);
        }
        if (resetPageParam) {
          next.delete('page');
        }
        return next;
      },
      { replace: true },
    );
  };

  const handleChange = (value: string) => {
    setInputValue(value);
    cancelPending();
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      commitToUrl(value);
    }, delayMs);
  };

  const handleClear = () => {
    cancelPending();
    setInputValue('');
    commitToUrl('');
  };

  const resetLocal = () => {
    cancelPending();
    setInputValue('');
  };

  return {
    inputValue,
    handleChange,
    handleClear,
    resetLocal,
  };
}
