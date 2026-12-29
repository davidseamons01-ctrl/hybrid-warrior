/** Answers for the Progress screen. Every number on that screen comes from here,
 *  so one lift can't show two different forecasts. Pure: dates in, facts out. */
import type { LiftLog } from "./types";
import { epley } from "./strength";
import { daysBetween, addDaysIso, weekStart } from "./schedule";
import { plausiblePace } from "./run-steps";

export interface TrendPoint { date: string; value: number }
const r1 = (n: number): number => Math.round(n * 10) / 10;

/** Best estimated one-rep max on each day a lift was done. */
export function liftTrend(logs: LiftLog[], names: string[]): TrendPoint[] {
  const by: Record<string, number> = {};
  for (const l of logs) {
    if (!names.includes(String(l.exercise))) continue;
    const w = Number(l.aW) || 0, r = Number(l.aR) || 0;
    if (w > 0 && r > 0) by[String(l.date)] = Math.max(by[String(l.date)] || 0, epley(w, r));
  }
  return Object.keys(by).sort().map((date) => ({ date, value: by[date] }));
}

export interface Trend {
  now: number;             // the one "current" number
  perWeek: number | null;  // null = not enough to say
  pct: number | null;      // change across the window
  weeks: number;           // length of the window
  need: number;            // more sessions needed before there's a trend
}
/** A straight line through the last 8 weeks. Needs 3 days spread over 2 weeks. */
export function trendOf(points: TrendPoint[], today: string): Trend {
  if (!points.length) return { now: 0, perWeek: null, pct: null, weeks: 0, need: 3 };
  const last = points[points.length - 1];
  const recent = points.filter((p) => daysBetween(p.date, last.date) <= 28);
  const now = Math.max(...recent.map((p) => p.value));
  const win = points.filter((p) => daysBetween(p.date, today) <= 56);
  const span = win.length ? daysBetween(win[0].date, win[win.length - 1].date) : 0;
  if (win.length < 3 || span < 13) return { now, perWeek: null, pct: null, weeks: 0, need: Math.max(1, 3 - win.length) };
  const xs = win.map((p) => daysBetween(win[0].date, p.date) / 7), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = win.reduce((a, p) => a + p.value, 0) / win.length;
  const slope = xs.reduce((t, x, i) => t + (x - mx) * (win[i].value - my), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0);
  const start = my + slope * (0 - mx), end = my + slope * (span / 7 - mx);
  return { now, perWeek: slope, pct: start > 0 ? Math.round(((end - start) / start) * 100) : null, weeks: Math.max(1, Math.round(span / 7)), need: 0 };
}

export interface Forecast { state: "reached" | "date" | "far" | "flat" | "away" | "unknown"; date?: string; weeks?: number }
/** When a trend meets a target. Works in either direction (weight up or down). */
export function forecast(t: Trend, target: number, today: string, lowerIsBetter = false): Forecast {
  if (!(target > 0) || !(t.now > 0)) return { state: "unknown" };
  const gap = target - t.now;
  if (lowerIsBetter ? gap >= 0 : gap <= 0) return { state: "reached" };
  if (t.perWeek == null) return { state: "unknown" };
  if (Math.abs(t.perWeek) < t.now * 0.001) return { state: "flat" };
  if (Math.sign(t.perWeek) !== Math.sign(gap)) return { state: "away" };
  const weeks = Math.ceil(gap / t.perWeek);
  if (weeks > 52) return { state: "far" };
  return { state: "date", weeks, date: addDaysIso(today, weeks * 7) };
}

export interface RunWeek { week: string; miles: number; pace: number }
/** Miles and easy pace per calendar week, oldest first, empty weeks included. */
export function runWeeks(logs: LiftLog[], isRun: (name: string) => boolean, milesOf: (l: LiftLog) => number, today: string, count = 8): RunWeek[] {
  const from = addDaysIso(weekStart(today, 1), -(count - 1) * 7), out: RunWeek[] = [], sum: Record<string, [number, number, number]> = {};
  for (const l of logs) {
    const d = String(l.date);
    if (d < from || d > today || !isRun(String(l.exercise))) continue;
    const mi = milesOf(l), k = weekStart(d, 1), s = (sum[k] = sum[k] || [0, 0, 0]);
    s[0] += mi;
    // Tests and intervals would make easy running look faster or slower than it is.
    const kind = String(l.runType || "workout"), pace = Number(l.aW) || 0;
    if (kind === "workout" && mi > 0 && plausiblePace(pace)) { s[1] += mi; s[2] += mi * pace; }
  }
  for (let i = 0; i < count; i++) { const week = addDaysIso(from, i * 7), s = sum[week] || [0, 0, 0]; out.push({ week, miles: r1(s[0]), pace: s[1] ? Math.round(s[2] / s[1]) : 0 }); }
  return out;
}

export interface WeekCount { week: string; days: number }
/** Training days in each calendar week, oldest first. */
export function trainingWeeks(logs: LiftLog[], today: string, count = 8): WeekCount[] {
  const from = addDaysIso(weekStart(today, 1), -(count - 1) * 7), by: Record<string, Set<string>> = {};
  for (const l of logs) { const d = String(l.date); if (d >= from && d <= today) (by[weekStart(d, 1)] = by[weekStart(d, 1)] || new Set()).add(d); }
  return Array.from({ length: count }, (_, i) => { const week = addDaysIso(from, i * 7); return { week, days: by[week] ? by[week].size : 0 }; });
}
/** The most weeks in a row with any training. Rest days never break it. */
export function longestWeekRun(logs: LiftLog[]): number {
  const weeks = [...new Set(logs.map((l) => weekStart(String(l.date), 1)))].sort();
  let best = 0, run = 0;
  weeks.forEach((w, i) => { run = i && daysBetween(weeks[i - 1], w) === 7 ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}

export interface Subject { name: string; trend: Trend; lowerIsBetter?: boolean }
export interface Answer { tone: "up" | "flat" | "down" | "wait"; text: string; detail: string }
/** "Am I improving?" in one sentence. The first subject is the one that matters most to the user. */
export function progressAnswer(subjects: Subject[], sessions: number): Answer {
  const gain = (s: Subject): number => (s.trend.pct || 0) * (s.lowerIsBetter ? -1 : 1);
  const known = subjects.filter((s) => s.trend.pct != null);
  const say = (s: Subject): string => { const p = Math.abs(s.trend.pct || 0); return s.lowerIsBetter ? `${s.name} is ${p}% ${gain(s) > 0 ? "faster" : "slower"}` : `${s.name} is ${gain(s) > 0 ? "up" : "down"} ${p}%`; };
  if (!known.length) {
    const need = subjects.length ? Math.min(...subjects.map((s) => s.trend.need)) : 3;
    if (!sessions) return { tone: "wait", text: "Your progress starts with one workout.", detail: "Log a few and this page will tell you if you're improving." };
    return { tone: "wait", text: "Too early to say.", detail: need > 0 ? `${need} more session${need === 1 ? "" : "s"} of the same lift or run will show a trend.` : "Keep going for two weeks to see a trend." };
  }
  const best = known.slice().sort((a, b) => gain(b) - gain(a))[0], lead = gain(known[0]) >= 1 ? known[0] : best, down = known.filter((s) => gain(s) <= -3);
  const inWeeks = (s: Subject): string => ` in ${s.trend.weeks} week${s.trend.weeks === 1 ? "" : "s"}`;
  if (gain(lead) >= 1) return { tone: "up", text: `Yes. ${say(lead)}${inWeeks(lead)}.`, detail: down.length ? `${say(down[0])}.` : "" };
  if (down.length) return { tone: "down", text: `Not right now. ${say(down[0])}${inWeeks(down[0])}.`, detail: "Lighter weeks, poor sleep and missed sessions can all do this." };
  return { tone: "flat", text: `Holding steady over ${known[0].trend.weeks} weeks.`, detail: "Nothing has moved much either way." };
}
