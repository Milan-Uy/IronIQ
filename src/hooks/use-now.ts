"use client";

import { useCallback, useSyncExternalStore } from "react";

/** The current time, ticking every second. Null during SSR and hydration so markup matches. */
export function useNow(): number | null {
  const subscribe = useCallback((onChange: () => void) => {
    const id = setInterval(onChange, 1000);
    return () => clearInterval(id);
  }, []);
  return useSyncExternalStore<number | null>(
    subscribe,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null
  );
}

const noop = () => () => {};

/** False during SSR and hydration, then true. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
