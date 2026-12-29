/**
 * Sync rules for the saved app state. Pure: no storage, no network.
 *
 * - Workout events are a set: both copies are always kept (see eventlog.ts).
 * - Everything else is decided per top-level field: the copy changed last wins
 *   whole, so a deleted key inside it stays deleted.
 */
import type { LiftLog } from "./types";
import type { WorkoutEvent } from "./events";
import { fromLegacyLogs, mergeEvents } from "./eventlog";

export type AppState = Record<string, unknown> & { events?: WorkoutEvent[]; logs?: LiftLog[]; _ts?: Record<string, number> };

/** Handled apart from the per-field rule: history, its projection, the stamps. */
const SPECIAL = new Set(["events", "logs", "_ts"]);

const fingerprint = (key: string, v: unknown): string => {
  // The current week is worked out from the start date; it is not an edit.
  if (key === "program" && v && typeof v === "object") return JSON.stringify({ ...(v as object), week: undefined });
  return JSON.stringify(v) ?? "undefined";
};

/** What each field looked like, to find what changed later. */
export function fieldPrints(s: AppState): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(s)) if (!SPECIAL.has(k)) out[k] = fingerprint(k, s[k]);
  return out;
}

/** Stamp every field that differs from `before`. Returns the new prints. */
export function stampChanges(s: AppState, before: Record<string, string>, now: number): Record<string, string> {
  const after = fieldPrints(s);
  const ts = (s._ts = { ...(s._ts || {}) });
  for (const k of Object.keys(after)) if (after[k] !== before[k]) ts[k] = Math.max(now, (ts[k] || 0) + 1);
  return after;
}

export const eventsOf = (s: AppState | null | undefined): WorkoutEvent[] =>
  s && Array.isArray(s.events) && s.events.length ? s.events : fromLegacyLogs((s && s.logs) || []);

/**
 * Merge a cloud copy into the local one. `trustLocal` is false the first time
 * an account opens on a device: whatever the app set up by itself there must
 * not beat the account's real settings.
 */
export function mergeStates(local: AppState, remote: AppState, o: { trustLocal: boolean; remoteAt?: number }): AppState {
  const lt = local._ts || {}, rt = remote._ts || {};
  const out: AppState = { ...local }, ts: Record<string, number> = { ...lt };
  for (const k of Object.keys(remote)) {
    if (SPECIAL.has(k)) continue;
    const r = rt[k] ?? (o.remoteAt || 0), l = o.trustLocal ? lt[k] || 0 : -1;
    if (r >= l) { out[k] = remote[k]; ts[k] = r; }
  }
  out._ts = ts;
  out.events = mergeEvents(eventsOf(local), eventsOf(remote));
  return out;
}

/** Events the cloud has not confirmed, grouped by the month they belong to. */
export function eventsByMonth(events: WorkoutEvent[], known: Set<string>): Record<string, WorkoutEvent[]> {
  const out: Record<string, WorkoutEvent[]> = {};
  for (const e of events || []) {
    if (!e || !e.id || known.has(e.id)) continue;
    const d = new Date(e.ts), m = Number.isNaN(d.getTime()) || !e.ts ? "undated" : `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    (out[m] ||= []).push(e);
  }
  return out;
}

/** The main cloud document: settings only. History is stored by month, and `logs` can be rebuilt. */
export function cloudSettings(s: AppState): AppState {
  const out: AppState = { ...s };
  delete out.logs;
  delete out.events;
  return JSON.parse(JSON.stringify(out));
}
