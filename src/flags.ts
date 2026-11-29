import type { Features } from "./domain/types";

export interface FlagState extends Features {
  fingerprintAvailable: boolean;
}

/** Query key → React field. The control and deep links share this map. */
export const EXTRA_CHECK_KEYS = {
  lc: "lineCount",
  adj: "adjustments",
  fp: "fingerprint",
} as const;

export type ExtraCheckKey = keyof typeof EXTRA_CHECK_KEYS;

/** Every extra check is off by default. Only an explicit `=1` enables one. */
export function readFlags(search: string): FlagState {
  const params = new URLSearchParams(search);
  const enabled = (key: string) => params.get(key) === "1";
  return {
    lineCount: enabled("lc"),
    adjustments: enabled("adj"),
    fingerprint: enabled("fp"),
    fingerprintAvailable:
      typeof globalThis.crypto !== "undefined" &&
      typeof globalThis.crypto.subtle !== "undefined",
  };
}

export function activeFlagList(flags: FlagState): string[] {
  const active: string[] = [];
  if (flags.lineCount) active.push("lc");
  if (flags.adjustments) active.push("adj");
  if (flags.fingerprint) active.push("fp");
  return active;
}

/** Returns the next search string; callers preserve pathname and hash. */
export function toggleFlagInSearch(search: string, key: ExtraCheckKey): string {
  const params = new URLSearchParams(search);
  if (params.get(key) === "1") params.delete(key);
  else params.set(key, "1");
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Immediate React state update; availability is never guessed or changed. */
export function updateFlagState(flags: FlagState, key: ExtraCheckKey): FlagState {
  const field = EXTRA_CHECK_KEYS[key];
  return { ...flags, [field]: !flags[field] };
}
