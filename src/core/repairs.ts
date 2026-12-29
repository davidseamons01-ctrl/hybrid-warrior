/** Finds saved sets that an older version of the app recorded wrongly. It only
 *  suggests: nothing changes until the user says so. */
import type { LiftLog } from "./types";

export type Repair =
  | { kind: "pace"; key: string; date: string; exercise: string; ids: string[]; from: number[]; to: number[]; repMiles: number }
  | { kind: "date"; key: string; date: string; ids: string[]; to: string };

/** The old player saved an interval as seconds per rep where a pace per mile belongs. */
const REP_MILES: Record<string, number> = { "Interval Run": 0.25, "800m Repeats": 0.5 };
const localDay = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** Older ids hold the moment they were saved. Newer ones don't. */
const savedOn = (id: string): string => { const m = /^log_(\d{13})_/.exec(id); return m ? localDay(Number(m[1])) : ""; };

export function findRepairs(logs: LiftLog[], today: string, kept: string[] = []): Repair[] {
  const keep = new Set(kept), out: Record<string, Repair> = {};
  for (const l of logs) {
    const id = String(l.id || ""), date = String(l.date || ""), ex = String(l.exercise), w = Number(l.aW) || 0;
    if (!id || !date || keep.has(id)) continue;
    // Nobody can log a day before it happens, so a set saved ahead of its own date is on the wrong day.
    const saved = savedOn(id), ahead = date > today || (saved && date > saved);
    if (ahead) {
      const to = saved && saved <= today && saved < date ? saved : today, key = `date:${date}:${to}`;
      const r = (out[key] ||= { kind: "date", key, date, ids: [], to });
      r.ids.push(id);
      continue;
    }
    const rep = REP_MILES[ex], fixed = Math.round(w / (rep || 1));
    // 210 s/mile is quicker than the world record, so this can't be a real pace.
    if (rep && w >= 40 && w < 210 && !(Number(l.aDist) > 0) && fixed >= 210 && fixed <= 1200) {
      const key = `pace:${date}:${ex}`, r = (out[key] ||= { kind: "pace", key, date, exercise: ex, ids: [], from: [], to: [], repMiles: rep });
      if (r.kind === "pace") { r.ids.push(id); r.from.push(w); r.to.push(fixed); }
    }
  }
  return Object.values(out).sort((a, b) => (a.date < b.date ? 1 : -1));
}
/** One repeat with its real distance, time and pace. */
export const repairedRep = (secPerRep: number, repMiles: number) => ({ aW: Math.round(secPerRep / repMiles), aR: Math.round((secPerRep / 60) * 100) / 100, aDist: repMiles });
