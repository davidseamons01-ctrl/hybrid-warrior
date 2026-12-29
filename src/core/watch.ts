/** What the phone leaves in the cloud for the watch, and what the watch makes
 *  of it. The watch can't build a workout itself; it shows this and logs sets. */
import type { LiftLog } from "./types";

export interface WatchExercise {
  name: string; rx: string;        // "3 × 8"
  sets: number; reps: number; lb: number; rest: number;
  unit: "reps" | "sec";            // what `reps` counts
  phone?: boolean;                 // a run or cardio: do it on the phone
}
export interface WatchDay { title: string; week: number; exs: WatchExercise[] }
export interface WatchPlan { v: 1; metric: boolean; step: number; days: Record<string, WatchDay> }

export interface WatchRow extends WatchExercise { done: number; last: { reps: number; lb: number } | null; ids: string[] }
export type WatchView = { state: "none" | "stale" | "rest" } | { state: "day"; title: string; rows: WatchRow[]; next: number };

/** Today on the watch: the plan plus whatever has been logged from any device. */
export function watchView(plan: WatchPlan | null | undefined, logs: LiftLog[], today: string): WatchView {
  if (!plan || !plan.days) return { state: "none" };
  const day = plan.days[today];
  if (!day) return { state: "stale" };          // the phone hasn't been opened for over a week
  if (!day.exs.length) return { state: "rest" };
  const rows = day.exs.map((x) => {
    const mine = logs.filter((l) => l.date === today && l.exercise === x.name), l = mine[mine.length - 1];
    return { ...x, done: mine.reduce((t, r) => t + (Number(r.aS) || 1), 0), last: l ? { reps: Number(l.aR) || 0, lb: Number(l.aW) || 0 } : null, ids: mine.map((r) => String(r.id)) };
  });
  return { state: "day", title: day.title, rows, next: rows.findIndex((r) => !r.phone && r.done < r.sets) };
}
/** A set logged on the watch, in the same shape the phone saves. */
export function watchLog(x: WatchExercise, week: number, date: string, id: string, reps: number, lb: number, feel: string): LiftLog {
  return { id, date, week, exercise: x.name, tS: x.sets, tR: x.reps, tW: x.lb, aS: 1, aR: reps, aW: lb, liftFeel: feel, outcome: feel, score: 1 } as unknown as LiftLog;
}
