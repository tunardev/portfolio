import { useSyncExternalStore } from "react";

const STORAGE_KEY = "snow";
const WINTER_MONTHS = new Set([11, 0, 1]);
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export type SnowState = { isWinter: boolean; isOn: boolean };

const listeners = new Set<() => void>();
let snapshot: SnowState | null = null;

function readSnow(): SnowState {
  const isWinter = WINTER_MONTHS.has(new Date().getMonth());
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {}

  const isOn = stored === null ? !matchMedia(REDUCED_MOTION_QUERY).matches : stored === "on";
  const next = { isWinter, isOn: isWinter && isOn };

  if (snapshot?.isWinter !== next.isWinter || snapshot?.isOn !== next.isOn) snapshot = next;

  return snapshot;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const media = matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);

  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setSnow(isOn: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, isOn ? "on" : "off");
  } catch {}

  for (const listener of listeners) listener();
}

export function useSnow(): SnowState | null {
  return useSyncExternalStore(subscribe, readSnow, () => null);
}
