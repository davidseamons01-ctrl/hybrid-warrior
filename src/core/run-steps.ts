/**
 * Turns a prescribed run into timed steps, and works out where a run is from
 * the clock. Progress comes from timestamps, not counted ticks, so a locked
 * phone or a paused tab catches up when it wakes. Pure: no DOM, no timers.
 */
import type { PaceZones } from "./running";
import { fmtPace } from "./running";

export type RunStepKind = "warmup" | "work" | "recover" | "steady" | "cooldown";
export interface RunStep {
  kind: RunStepKind;
  label: string;
  /** Seconds to count down, or null to count up until the runner ends it (a timed test). */
  sec: number | null;
  miles?: number;
  pace?: number;       // sec per mile
  cue: string;         // plain-language effort
}
export interface RunPlan {
  steps: RunStep[];
  miles: number;       // planned distance, 0 when distance is not the point
  needsDistance: boolean;
  testMiles?: number;  // a timed test over this distance
  testMinutes?: number; // a 12-minute test: distance is the result
}
export interface RunRx {
  eid: string; runType?: string; sets: number; reps: number; target: number;
  miles?: number; restSec?: number; reason?: string; isRun: boolean; warm?: boolean;
}

const EASY = "Easy. You can speak in full sentences.";
const HARD = "Fast. You can only say a word or two.";
const MID = "Steady. You can say a short sentence.";
const WALK = "Walk and get your breath back.";

/** Every step at least a second long, nothing empty. */
const clean = (steps: RunStep[]): RunStep[] => steps.map((s) => ({ ...s, sec: s.sec == null ? null : Math.max(1, Math.round(s.sec)) }));

export function runPlanFor(rx: RunRx, z: PaceZones): RunPlan {
  const sets = Math.max(1, rx.sets || 1), rest = Math.max(0, rx.restSec ?? 90), miles = Math.max(0, rx.miles || 0);
  const plan = (steps: RunStep[], o: Partial<RunPlan> = {}): RunPlan => ({ steps: clean(steps), miles, needsDistance: rx.isRun, ...o });

  if (rx.eid === "cooper_test") return plan([
    { kind: "warmup", label: "Warm up", sec: 600, pace: z.easy, cue: EASY },
    { kind: "work", label: "Run as far as you can", sec: 720, cue: "Hard but even. Don't sprint the first minute." },
    { kind: "cooldown", label: "Cool down", sec: 300, cue: WALK },
  ], { testMinutes: 12 });

  if (["mile_test", "fivek_test", "test_run"].includes(rx.eid)) {
    const d = rx.eid === "mile_test" ? 1 : rx.eid === "fivek_test" ? 3.107 : miles || 1.5;
    return plan([
      { kind: "warmup", label: "Warm up", sec: 600, pace: z.easy, cue: EASY },
      { kind: "work", label: `${d === 3.107 ? "5K" : d === 1 ? "1 mile" : `${d} miles`} timed`, sec: null, miles: d, cue: "Hard but even. Press End when you finish the distance." },
      { kind: "cooldown", label: "Cool down", sec: 300, cue: WALK },
    ], { miles: d, testMiles: d });
  }

  if (rx.eid === "run_walk") {
    const total = Math.max(1, rx.reps) * 60, m = /Run (\d+) minutes?, walk (\d+)/.exec(rx.reason || "");
    if (!m) return plan([{ kind: "steady", label: "Easy run", sec: total, cue: "Run if you can still talk. Walk whenever you need to." }]);
    const run = Number(m[1]) * 60, walk = Number(m[2]) * 60, steps: RunStep[] = [{ kind: "warmup", label: "Walk", sec: Math.min(300, total / 4), cue: "Walk to warm up." }];
    let left = total - (steps[0].sec as number);
    while (left > 20) {
      const r = Math.min(run, left); steps.push({ kind: "work", label: "Run", sec: r, cue: "Easy pace. You should be able to talk." }); left -= r;
      const w = Math.min(walk, left); if (w > 20) { steps.push({ kind: "recover", label: "Walk", sec: w, cue: WALK }); left -= w; }
    }
    return plan(steps);
  }

  if (rx.eid === "intervals" || (rx.runType === "intervals" && sets > 1)) {
    const distance = rx.eid === "intervals", rep = distance ? (rx.target / z.interval >= 0.4 ? 0.5 : 0.25) : 0;
    const work = distance ? rx.target : Math.max(1, rx.reps) * 60;
    const warmMi = distance && miles > sets * rep ? (miles - sets * rep) / 2 : 0;
    const warm = !distance ? 0 : warmMi ? warmMi * z.easy : 600, steps: RunStep[] = [];
    if (warm) steps.push({ kind: "warmup", label: "Warm up", sec: warm, miles: warmMi || undefined, pace: z.easy, cue: EASY });
    for (let i = 0; i < sets; i++) {
      steps.push({ kind: "work", label: `${distance ? `${rep === 0.5 ? 800 : 400} m` : "Hard"} · ${i + 1} of ${sets}`, sec: work, miles: rep || undefined, pace: distance ? z.interval : undefined, cue: HARD });
      if (i < sets - 1 && rest) steps.push({ kind: "recover", label: distance ? "Easy jog" : "Rest", sec: rest, pace: distance ? z.recovery : undefined, cue: "Slow right down before the next one." });
    }
    if (warm) steps.push({ kind: "cooldown", label: "Cool down", sec: warm, miles: warmMi || undefined, pace: z.easy, cue: EASY });
    return plan(steps, distance ? { miles: miles || Math.round((sets * rep + (2 * warm) / z.easy) * 10) / 10 } : {});
  }

  const total = Math.max(1, rx.reps) * 60;
  if (rx.runType === "progression") return plan([
    { kind: "steady", label: "Easy start", sec: (total * 2) / 3, pace: z.steady, cue: EASY },
    { kind: "work", label: "Finish fast", sec: total / 3, pace: z.tempo, cue: MID },
  ]);
  if (rx.runType === "fartlek") {
    const steps: RunStep[] = [];
    for (let left = total; left > 30; left -= 270) {
      steps.push({ kind: "steady", label: "Easy running", sec: Math.min(240, left), pace: z.steady, cue: EASY });
      if (left > 270) steps.push({ kind: "work", label: "Pick it up", sec: 30, pace: z.interval, cue: HARD });
    }
    return plan(steps);
  }
  const by = rx.isRun ? EASY : "Easy to moderate. You can still talk.";
  if (!rx.isRun && sets > 1) {
    const steps: RunStep[] = [];
    for (let i = 0; i < sets; i++) { steps.push({ kind: "work", label: `Round ${i + 1} of ${sets}`, sec: total, cue: MID }); if (i < sets - 1 && rest) steps.push({ kind: "recover", label: "Rest", sec: rest, cue: WALK }); }
    return plan(steps);
  }
  return plan([{ kind: "steady", label: rx.isRun ? "Easy pace" : "Keep moving", sec: total, pace: rx.isRun ? rx.target || undefined : undefined, cue: by }]);
}

/** Short lines describing a run before it starts: repeats are folded together. */
export function runOutline(p: RunPlan, pro: boolean): string[] {
  const t = (s: RunStep) => (s.sec == null ? "" : s.sec >= 60 && s.sec % 60 === 0 ? `${s.sec / 60} min` : fmtPace(s.sec)), out: string[] = [];
  const at = (s: RunStep) => (pro && s.pace ? ` at ${fmtPace(s.pace)}/mi` : "");
  const work = p.steps.filter((s) => s.kind === "work"), rec = p.steps.filter((s) => s.kind === "recover");
  let folded = false;
  for (const s of p.steps) {
    if (work.length > 1 && (s.kind === "work" || s.kind === "recover")) {
      if (folded) continue;
      folded = true;
      const w = work[0], name = w.label.replace(/ · \d+ of \d+$/, "").replace(/^Round \d+ of \d+$/, "Round");
      out.push(`${work.length} × ${name}, ${t(w)}${at(w)}${rec.length ? `, with ${t(rec[0])} ${rec[0].label.toLowerCase()} between` : ""}`);
    } else if (!(folded && s.kind === "steady")) out.push(`${s.label}${t(s) ? `, ${t(s)}` : ""}${at(s)}`);
  }
  return out;
}

/* ---------- the clock ---------- */

export interface RunClock {
  step: number;
  /** When the current step began, moved forward by any pause. */
  stepStart: number;
  pausedAt: number | null;
  /** Seconds actually spent in each finished step. */
  spent: number[];
}
export const startClock = (now: number): RunClock => ({ step: 0, stepStart: now, pausedAt: null, spent: [] });
export const isRunOver = (p: RunPlan, c: RunClock): boolean => c.step >= p.steps.length;

/** Move through every step whose time is up. */
export function advanceClock(p: RunPlan, c: RunClock, now: number): RunClock {
  if (c.pausedAt != null) return c;
  let { step, stepStart } = c;
  const spent = c.spent.slice();
  while (step < p.steps.length) {
    const sec = p.steps[step].sec;
    if (sec == null || now - stepStart < sec * 1000) break;
    spent.push(sec); stepStart += sec * 1000; step++;
  }
  return step === c.step ? c : { ...c, step, stepStart, spent };
}
export function endStep(p: RunPlan, c: RunClock, now: number): RunClock {
  if (isRunOver(p, c)) return c;
  const at = c.pausedAt ?? now;
  return { step: c.step + 1, stepStart: now, pausedAt: null, spent: [...c.spent, Math.max(0, (at - c.stepStart) / 1000)] };
}
export const pauseClock = (c: RunClock, now: number): RunClock => (c.pausedAt == null ? { ...c, pausedAt: now } : c);
export const resumeClock = (c: RunClock, now: number): RunClock => (c.pausedAt == null ? c : { ...c, stepStart: c.stepStart + (now - c.pausedAt), pausedAt: null });
/** Stop the run here; what was done so far still counts. */
export function stopClock(p: RunPlan, c: RunClock, now: number): RunClock {
  return isRunOver(p, c) ? c : { ...endStep(p, c, now), step: p.steps.length };
}
export function clockReading(p: RunPlan, c: RunClock, now: number): { inStep: number; left: number | null; total: number } {
  const at = c.pausedAt ?? now, s = p.steps[c.step], done = c.spent.reduce((t, x) => t + x, 0);
  const inStep = s ? Math.max(0, (at - c.stepStart) / 1000) : 0;
  return { inStep, left: s && s.sec != null ? Math.max(0, s.sec - inStep) : null, total: done + inStep };
}

export interface RunResult { seconds: number; miles: number; pace: number; workDone: number; testSeconds: number; }
/** What the clock says happened, before the runner corrects it. */
export function runResult(p: RunPlan, c: RunClock): RunResult {
  const seconds = Math.round(c.spent.reduce((t, x) => t + x, 0));
  const planned = p.steps.reduce((t, s, i) => t + (s.sec ?? c.spent[i] ?? 0), 0);
  let workDone = 0, testSeconds = 0;
  p.steps.forEach((s, i) => { if (s.kind === "work" && (c.spent[i] || 0) > 0) { if (s.sec == null || c.spent[i] >= s.sec * 0.8) workDone++; if (s.sec == null) testSeconds = Math.round(c.spent[i]); } });
  const share = planned > 0 ? Math.min(1, seconds / planned) : 1;
  const miles = p.testMinutes ? 0 : p.testMiles ? p.testMiles : Math.round(p.miles * share * 100) / 100;
  const forPace = p.testMiles ? testSeconds : seconds;
  return { seconds, miles, pace: miles > 0 && forPace > 0 ? Math.round(forPace / miles) : 0, workDone, testSeconds };
}

/** A logged pace nobody runs. Older versions saved 400 m times ("2:05") as a pace per mile. */
export const plausiblePace = (secPerMile: number): boolean => secPerMile >= 210 && secPerMile <= 2400;
