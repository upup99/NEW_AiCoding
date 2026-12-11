"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import type { ZodType } from "zod";
import { removeLocalKey, saveLocalJson } from "./local";

const STORAGE_EVENT = "fire-garden-local-storage";

function emitLocalStorageChange(key: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: key }));
}

export function usePersistedState<T>(
  key: string,
  schema: ZodType<T>,
  fallback: T,
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const cacheRef = useRef<{ raw: string | null; value: T }>({
    raw: null,
    value: fallback,
  });

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") return () => {};
      const handleStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === key) {
          onStoreChange();
        }
      };
      const handleCustom = (event: Event) => {
        const custom = event as CustomEvent<string>;
        if (!custom.detail || custom.detail === key) {
          onStoreChange();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(STORAGE_EVENT, handleCustom);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(STORAGE_EVENT, handleCustom);
      };
    },
    [key],
  );

  const getSnapshot = useCallback((): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === cacheRef.current.raw) {
        return cacheRef.current.value;
      }
      if (!raw) {
        cacheRef.current = { raw: null, value: fallback };
        return fallback;
      }
      const parsed: unknown = JSON.parse(raw);
      const result = schema.safeParse(parsed);
      const nextValue = result.success ? result.data : fallback;
      cacheRef.current = { raw, value: nextValue };
      return nextValue;
    } catch {
      cacheRef.current = { raw: null, value: fallback };
      return fallback;
    }
  }, [key, schema, fallback]);

  const getServerSnapshot = useCallback((): T => fallback, [fallback]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      const serialized = JSON.stringify(resolved);
      cacheRef.current = { raw: serialized, value: resolved };
      saveLocalJson(key, resolved);
      emitLocalStorageChange(key);
    },
    [key, getSnapshot],
  );

  const resetValue = useCallback(() => {
    cacheRef.current = { raw: null, value: fallback };
    removeLocalKey(key);
    emitLocalStorageChange(key);
  }, [key, fallback]);

  return [value, setValue, resetValue];
}
