// Session Player (overhaul phase 7) — THE single container for a workout.
// Owns warm-up, one-exercise-at-a-time logging, rest countdown, on-demand
// exercise education (how-to + video), the optional finisher, and finishing
// (full or early). The data layer stays in ui.js behind actions. Coached mode
// speaks plain language; Pro mode shows prescriptions. Unmounted wholesale on
// exit — nothing here re-renders the app behind it.
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { RunPlan } from "../core";
import { FeelRow, Sheet, Stepper, useDialog, clockText as fmtClock } from "./kit";
import { SessionRecord, type LoggedSet, type RecordExercise, type RecordUnits, type SetEdit } from "./session-record";
import type { PlateLoad } from "../core/plates";
import { PlateBar } from "./plate-bar";
import { RunPlayer, type RunData } from "./run-player";

export interface PlayerExercise {
  eid: string;
  origEid: string;   // programmed exercise id (swap key)
  name: string;
  sets: number;
  reps: number;       // working value (player-adjustable)
  tReps: number;      // prescribed reps (for the log's target fields)
  target: number;     // prescribed load lb / pace sec-mi (for tW)
  weightLb: number;   // working load (pace sec/mi for runs) — opens on today's prescription
  lastLb?: number;    // last logged load, when it differs from the opening one
  barbell?: boolean;
  unit?: string;      // prescription unit ("lb", "lb/hand", …)
  stepLb: number;
  restSec: number;
  isRun: boolean;
  runTempo: boolean;
  doneSets: number;
  cue: string;
  rx: string;
  howTo: string[];
  videoUrl: string;   // watch URL, "" if none
  ladder?: number[];  // home-gym: sorted buildable total loads (lb); load steps snap to these
  repUnit?: "reps" | "sec" | "min" | "sec/side";  // what `reps` counts — a hold is seconds, not reps
  group: "main" | "finisher";
  pair?: string;      // exercises sharing a pair letter alternate set by set
  miles?: number;     // planned distance for this run
  note?: string;      // rep range, distance or test instructions
  logged?: LoggedSet[]; // sets already saved today
  loadable?: boolean; // uses a weight, even when none is set yet
  runType?: string;
  minutes?: number;
  run?: RunPlan;      // timed run or cardio: opens the run player
  timeOnly?: boolean; // nothing to load or pace: only minutes or rounds are logged
}

export interface PlayerWarmupItem { idx: number; line: string; checked: boolean }

export interface SwapAlternative { eid: string; name: string; tag: string }

/** Why someone wants out of an exercise. It changes what is offered. */
export type SwapReason = "taken" | "missing" | "hurts";

export interface SessionPlayerActions {
  logSet: (ex: PlayerExercise, data: { reps: number; weightLb: number; outcome: string }) => Promise<{ ok: boolean; isPR?: boolean; id?: string }>;
  logRun?: (ex: PlayerExercise, d: RunData) => Promise<{ ok: boolean; id?: string }>;
  rateSet?: (id: string, outcome: string) => Promise<boolean>;
  editSet?: (ex: PlayerExercise, id: string, v: SetEdit) => Promise<boolean>;
  removeSet?: (id: string) => Promise<boolean>;
  toggleWarmup: (idx: number, checked: boolean) => void;
  addFinisher: () => Promise<PlayerExercise[]>; // returns the FULL new exercise list
  getAlternatives: (ex: PlayerExercise, reason?: SwapReason) => Promise<SwapAlternative[]>;
  swapExercise: (ex: PlayerExercise, altEid: string) => Promise<PlayerExercise[]>; // FULL new list
  cue: (kind: string) => void; // sound vocabulary (tick/rest/pr/finish)
  finish: () => void;
  exit: () => void;
}

export interface SessionPlayerProps {
  title: string;
  coached: boolean;
  exercises: PlayerExercise[];
  warmup: PlayerWarmupItem[];
  finisherOffer: string;  // "" when none available / already added
  finisherText: string;   // plan.finisher free text, "" if none
  formatW: (lb: number, isRun: boolean) => string;
  platesFor?: (lb: number, ex: PlayerExercise) => PlateLoad | null;  // what goes on each side for this load
  units?: RecordUnits;
  runKey?: string;        // where a running timer is kept on the device
  shoes?: Array<{ id: string; name: string }>;
  actions: SessionPlayerActions;
}
const LB: RecordUnits = { mass: "lb", toInput: (v) => Math.round(v * 10) / 10, fromInput: (v) => v, dist: "mi", milesToInput: (v) => Math.round(v * 100) / 100, milesFromInput: (v) => v };

type Phase = "warmup" | "lift" | "rest" | "done";

const setsIn = (l: LoggedSet[]) => l.reduce((t, x) => t + (x.count || 1), 0);
/** Everything today still asks for: a run is one thing to finish, however many intervals it has. */
const needs = (e: PlayerExercise) => (e.run ? 1 : e.sets);
const loggedOf = (e: PlayerExercise): LoggedSet[] => e.logged || Array.from({ length: e.doneSets }, () => ({ id: "", reps: e.reps, weightLb: e.weightLb }));

function SessionPlayer(p: SessionPlayerProps) {
  const a = p.actions, units = p.units || LB;
  const [list, setList] = useState(p.exercises);
  const [logged, setLogged] = useState<LoggedSet[][]>(() => p.exercises.map(loggedOf));
  const count = (l: LoggedSet[][], i: number, inList = list) => (inList[i].run ? Math.min(1, l[i].length) : setsIn(l[i]));
  const start = p.exercises.map(loggedOf);
  const firstOpen = p.exercises.findIndex((e, i) => count(start, i, p.exercises) < needs(e));
  const [idx, setIdx] = useState(Math.max(0, firstOpen));
  const [wLb, setWLb] = useState(() => p.exercises.map((e) => e.weightLb));
  const [reps, setReps] = useState(() => p.exercises.map((e) => e.reps));
  const [skipped, setSkipped] = useState<string[]>([]);
  const [lastSet, setLastSet] = useState<{ i: number; id: string; outcome: string } | null>(null);
  const [phase, setPhase] = useState<Phase>(p.exercises.length && firstOpen < 0 ? "done" : p.warmup.length && start.every((l) => !l.length) ? "warmup" : "lift");
  const [wuChecked, setWuChecked] = useState(() => p.warmup.map((w) => w.checked));
  const [restLeft, setRestLeft] = useState(0);
  const [restTotal, setRestTotal] = useState(1);
  const [pr, setPr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<"" | "info" | "exit" | "swap" | "record">("");
  const [editId, setEditId] = useState("");
  const [finisherAdded, setFinisherAdded] = useState(false);
  const [reason, setReason] = useState<SwapReason | "">("");
  const [alts, setAlts] = useState<SwapAlternative[] | null>(null);
  const restUntil = useRef(0);
  const startTs = useRef(Date.now());
  const root = useDialog(() => setSheet("exit"));

  const ex = list[idx];
  const doneAt = (i: number, l = logged) => count(l, i);
  const complete = (i: number, l = logged) => doneAt(i, l) >= needs(list[i]);
  const totalLogged = list.reduce((t, _, i) => t + doneAt(i), 0);
  const exDone = list.filter((_, i) => complete(i)).length;
  const isSkipped = (e: PlayerExercise) => skipped.includes(e.eid);

  useEffect(() => {
    if (phase !== "rest") return;
    const t = setInterval(() => {
      const left = (restUntil.current - Date.now()) / 1000;
      if (left <= 0) {
        clearInterval(t);
        setPhase("lift");
        try { a.cue("rest"); } catch {}
        try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch {}
      } else setRestLeft(left);
    }, 200);
    return () => clearInterval(t);
  }, [phase]);

  /** The next exercise with work left, passing over ones the user skipped. */
  const nextOpen = (from: number, l: LoggedSet[][], skip = skipped, inList = list): number | null => {
    for (let k = 0; k < inList.length; k++) {
      const i = (from + k) % inList.length;
      if (!skip.includes(inList[i].eid) && count(l, i, inList) < needs(inList[i])) return i;
    }
    return null;
  };
  /** Paired exercises alternate: the next one in the pair that still has sets. */
  const nextInPair = (from: number, l: LoggedSet[][]): number | null => {
    const key = list[from].pair;
    if (!key) return null;
    for (let k = 1; k < list.length; k++) {
      const i = (from + k) % list.length;
      if (list[i].pair === key && !isSkipped(list[i]) && !complete(i, l)) return i;
    }
    return null;
  };
  const startRest = (sec: number) => {
    const s = Math.max(5, sec);
    restUntil.current = Date.now() + s * 1000;
    setRestTotal(s); setRestLeft(s); setPhase("rest");
  };
  const takeList = (full: PlayerExercise[], keep = false) => {
    setLogged(full.map(loggedOf));
    setWLb((w) => full.map((e, i) => (keep && i < w.length ? w[i] : e.weightLb)));
    setReps((r) => full.map((e, i) => (keep && i < r.length ? r[i] : e.reps)));
    setList(full);
  };

  const adj = (kind: "w" | "r", dir: 1 | -1) => {
    // First press of + on an unloaded barbell lift starts at the empty bar (45),
    // not 0+5 — an uncalibrated lift should never feel broken. Home-gym lifts
    // snap along the ladder of loads their actual bar + plates can build.
    if (kind === "w") setWLb((arr) => arr.map((v, i) => {
      if (i !== idx) return v;
      const lad = ex.ladder;
      if (lad && lad.length) {
        if (v <= 0) return dir === 1 ? lad[0] : 0;
        let ni = 0, bd = Infinity;
        for (let k = 0; k < lad.length; k++) { const d = Math.abs(lad[k] - v); if (d < bd) { bd = d; ni = k; } }
        const cur = lad[ni];
        const t = Math.abs(cur - v) < 0.05 ? ni + dir : (dir === 1 ? (cur > v ? ni : ni + 1) : (cur < v ? ni : ni - 1));
        return lad[Math.max(0, Math.min(lad.length - 1, t))];
      }
      return Math.max(0, v === 0 && dir === 1 && ex.barbell ? 45 : v + dir * ex.stepLb);
    }));
    else setReps((arr) => arr.map((v, i) => (i === idx ? Math.max(1, v + dir) : v)));
  };

  const moveOn = (l: LoggedSet[][], from: number) => {
    const cur = list[from], partner = nextInPair(from, l);
    if (partner != null) { setIdx(partner); startRest(cur.restSec); return; }
    if (!complete(from, l)) { startRest(cur.restSec); return; }
    const n = nextOpen(from + 1, l);
    if (n == null) { setPhase("done"); return; }
    setIdx(n);
    if (cur.run) { setPhase("lift"); return; }
    startRest(cur.pair || cur.group === "finisher" ? cur.restSec : Math.max(45, cur.restSec));
  };

  const logCurrent = async () => {
    if (busy) return;
    setBusy(true);
    let r: { ok: boolean; isPR?: boolean; id?: string };
    try { r = await a.logSet(ex, { reps: reps[idx], weightLb: wLb[idx], outcome: "ok" }); }
    finally { setBusy(false); }
    if (!r.ok) return;
    setPr(r.isPR ? `${ex.name}${wLb[idx] > 0 ? ` · ${p.formatW(wLb[idx], false)}` : ""}` : "");
    const l = logged.map((x, i) => (i === idx ? [...x, { id: r.id || "", reps: reps[idx], weightLb: wLb[idx], outcome: "ok" }] : x));
    setLogged(l);
    setLastSet({ i: idx, id: r.id || "", outcome: "" });
    moveOn(l, idx);
  };
  const saveRun = async (d: RunData): Promise<boolean> => {
    if (!a.logRun) return false;
    const r = await a.logRun(ex, d);
    if (!r.ok) return false;
    const l = logged.map((x, i) => (i === idx ? [...x, { id: r.id || "", reps: d.seconds / 60, weightLb: d.miles ? d.seconds / d.miles : 0, miles: d.miles, outcome: d.outcome, count: Math.max(1, d.workDone) }] : x));
    setLogged(l); setLastSet(null); setPr("");
    moveOn(l, idx);
    return true;
  };
  const rate = async (outcome: string) => {
    if (!lastSet) return;
    setLastSet({ ...lastSet, outcome });
    setLogged((l) => l.map((x) => x.map((s) => (s.id === lastSet.id && s.id ? { ...s, outcome } : s))));
    if (a.rateSet && lastSet.id) await a.rateSet(lastSet.id, outcome);
  };
  const undo = async () => {
    if (!lastSet || busy) return;
    setBusy(true);
    const ok = a.removeSet && lastSet.id ? await a.removeSet(lastSet.id) : false;
    setBusy(false);
    if (!ok) return;
    setLogged((l) => l.map((x, i) => (i === lastSet.i ? x.filter((s) => s.id !== lastSet.id) : x)));
    setIdx(lastSet.i); setLastSet(null); setPr(""); setPhase("lift");
  };

  const skipExercise = () => {
    const sk = [...skipped, ex.eid];
    setSkipped(sk); setSheet(""); setReason("");
    const n = nextOpen(idx + 1, logged, sk);
    if (n == null) { setPhase("done"); return; }
    setIdx(n); setPhase("lift");
  };
  const jump = (i: number) => {
    setSkipped((s) => s.filter((e) => e !== list[i].eid));
    if (complete(i) && !list[i].run) setList((l) => l.map((e, k) => (k === i ? { ...e, sets: doneAt(i) + 1 } : e))); // one more set
    setIdx(i); setSheet(""); setPhase("lift");
  };

  const openSwap = () => { setReason(""); setAlts(null); setSheet("swap"); };
  const pickReason = async (r: SwapReason) => { setReason(r); setAlts(null); setAlts((await a.getAlternatives(ex, r)) || []); };
  const doSwap = async (altEid: string) => {
    if (busy) return;
    setBusy(true);
    const full = await a.swapExercise(ex, altEid);
    setBusy(false); setSheet("");
    if (full && full.length) takeList(full);
  };
  const goLighter = () => {
    setWLb((arr) => arr.map((v, i) => (i !== idx ? v : Math.max(0, Math.round((v * 0.7) / ex.stepLb) * ex.stepLb))));
    setSheet("");
  };

  const addFinisher = async () => {
    if (busy) return;
    setBusy(true);
    const full = await a.addFinisher();
    setBusy(false);
    if (!full || full.length <= list.length) return;
    const from = list.length;
    takeList(full, true);
    setFinisherAdded(true);
    const n = nextOpen(from, full.map(loggedOf), skipped, full);
    if (n != null) { setIdx(n); setPhase("lift"); }
  };

  // The record view edits what is already saved, then the player catches up.
  const recordExs: RecordExercise[] = list.map((e, i) => ({ ...e, isRun: e.isRun, logged: logged[i], reps: reps[i], weightLb: wLb[i], skipped: isSkipped(e) }));
  const at = (e: RecordExercise) => list.findIndex((x) => x.eid === e.eid);
  const recordActions = {
    edit: async (e: RecordExercise, id: string, v: SetEdit) => {
      const i = at(e), ok = !!a.editSet && (await a.editSet(list[i], id, v));
      if (ok) { setLogged((l) => l.map((x, k) => (k === i ? x.map((s) => (s.id === id ? { ...s, ...v } : s)) : x))); if (!e.isRun && i === idx) setWLb((w) => w.map((x, k) => (k === i ? v.weightLb : x))); }
      return ok;
    },
    remove: async (e: RecordExercise, id: string) => {
      const i = at(e), ok = !!a.removeSet && (await a.removeSet(id));
      if (ok) { setLogged((l) => l.map((x, k) => (k === i ? x.filter((s) => s.id !== id) : x))); if (lastSet && lastSet.id === id) setLastSet(null); }
      return ok;
    },
    add: async (e: RecordExercise, v: SetEdit) => {
      const i = at(e), cur = list[i];
      if (cur.run) {
        if (!a.logRun) return false;
        const r = await a.logRun(cur, { seconds: Math.round(v.reps * 60), miles: v.miles || 0, outcome: v.outcome || "ok", workDone: cur.sets, note: v.note });
        if (r.ok) setLogged((l) => l.map((x, k) => (k === i ? [...x, { id: r.id || "", ...v }] : x)));
        return r.ok;
      }
      const n = doneAt(i) + 1, r = await a.logSet({ ...cur, sets: Math.max(cur.sets, n) }, { reps: v.reps, weightLb: v.weightLb, outcome: v.outcome || "ok" });
      if (!r.ok) return false;
      if (v.note && a.editSet && r.id) await a.editSet(cur, r.id, v);
      if (n > cur.sets) setList((l) => l.map((x, k) => (k === i ? { ...x, sets: n } : x)));
      setLogged((l) => l.map((x, k) => (k === i ? [...x, { id: r.id || "", ...v }] : x)));
      return true;
    },
  };

  const elapsed = fmtClock((Date.now() - startTs.current) / 1000);
  // A timed hold counts seconds, not reps — labelling a 45s plank "45 reps"
  // is the same confusion as pacing a crunch.
  const REP_UNIT_LABEL: Record<string, string> = { sec: "seconds", "sec/side": "seconds each side", min: "minutes", reps: "reps" };
  const repLab = ex ? (ex.runTempo ? "minutes" : ex.isRun ? "intervals" : REP_UNIT_LABEL[ex.repUnit || "reps"] || "reps") : "reps";
  const R = 84, CIRC = 2 * Math.PI * R;
  const setNo = ex ? Math.min(doneAt(idx) + 1, ex.sets) : 1;
  const left = list.filter((e, i) => !complete(i));
  const plates = ex && !ex.run && p.platesFor ? p.platesFor(wLb[idx], ex) : null;
  const unloaded = ex && (ex.barbell || (ex.ladder && ex.ladder.length));
  const afterSet = lastSet ? (
    <div class="after-set">
      <FeelRow value={lastSet.outcome} coached={p.coached} onPick={rate} question="How was that?" />
      <div class="k-row">
        <button type="button" class="k-btn" disabled={busy} onClick={undo}>Undo set</button>
        <button type="button" class="k-btn" onClick={() => { setEditId(lastSet.id); setSheet("record"); }}>{p.coached ? "Fix last set" : "Edit sets"}</button>
      </div>
    </div>
  ) : null;

  return (
    <div class="sp-overlay" role="dialog" aria-modal="true" aria-label="Workout session" tabIndex={-1} ref={root}>
      <div class="sp-top">
        <button type="button" class="sp-close" aria-label="Exit or finish session" onClick={() => setSheet("exit")}>×</button>
        <div class="sp-top-mid"><div class="sp-top-title">{p.title}</div></div>
        <button type="button" class="k-btn k-btn-sm" onClick={() => { setEditId(""); setSheet("record"); }} aria-label="See every exercise and set">All sets</button>
      </div>
      <div class="sp-segs" role="img" aria-label={`${exDone} of ${list.length} exercises done`}>
        {list.map((e, i) => <span key={i} class={`${i === idx && phase !== "done" ? "now" : ""} ${isSkipped(e) ? "skip" : ""}`}><i style={`width:${Math.round((100 * Math.min(doneAt(i), needs(e))) / needs(e))}%`} /></span>)}
      </div>

      {phase === "warmup" ? (
        <div class="sp-main sp-warmup">
          <div class="sp-kicker">Warm-up</div>
          <h2 class="sp-exname">Get the body ready</h2>
          <div class="sp-wu-list">
            {p.warmup.map((w, i) => (
              <button key={w.idx} type="button" aria-pressed={wuChecked[i]} class={`sp-wu-item ${wuChecked[i] ? "on" : ""}`} onClick={() => { const c = wuChecked.slice(); c[i] = !c[i]; setWuChecked(c); a.toggleWarmup(w.idx, c[i]); }}>
                <span class="sp-wu-box" aria-hidden="true">{wuChecked[i] ? "✓" : ""}</span>{w.line}
              </button>
            ))}
          </div>
          <button type="button" class="sp-log k-pin" onClick={() => setPhase("lift")}>{wuChecked.every(Boolean) ? "Start main work" : "Skip to main work"}</button>
        </div>
      ) : null}

      {phase === "lift" && ex && ex.run ? (
        <RunPlayer key={ex.eid} name={ex.name} plan={ex.run} coached={p.coached} units={units} storeKey={`${p.runKey || "hw5-run"}:${ex.eid}`} note={ex.run.testMiles || ex.run.testMinutes ? ex.note : ""} shoes={p.shoes || []} cue={a.cue} onSave={saveRun} onSkip={skipExercise} onSwap={ex.group === "main" ? openSwap : undefined} />
      ) : null}

      {phase === "lift" && ex && !ex.run ? (
        <div class="sp-main sp-set">
          <h2 class="sp-exname">{ex.name}</h2>
          <button type="button" class="sp-setno" onClick={() => { setEditId(""); setSheet("record"); }}>{ex.group === "finisher" ? "Finisher · " : ""}Set {setNo} of {ex.sets}</button>
          <p class="sp-rx">{p.coached ? (ex.lastLb && !ex.isRun ? "" : ex.cue) : `${ex.rx}${ex.restSec ? ` · rest ${fmtClock(ex.restSec)}` : ""}`}</p>
          {ex.lastLb && !ex.isRun ? <p class="sp-last">Last time {p.formatW(ex.lastLb, false)}</p> : null}
          {ex.pair ? <p class="sp-cue">Paired: swap between these two, with a short rest.</p> : null}
          {ex.note ? <p class="sp-cue">{ex.note}</p> : null}
          <div class="k-steppers">
            {ex.timeOnly ? null : (
              <Stepper name="load" big value={wLb[idx] === 0 && !ex.isRun ? (ex.loadable || unloaded ? "Weight" : "BW") : p.formatW(wLb[idx], ex.isRun)} label={wLb[idx] === 0 && !ex.isRun ? (unloaded ? (ex.barbell ? "tap + to load the bar" : "tap + for a weight") : ex.loadable ? "tap + for a weight" : "bodyweight") : ex.isRun ? "pace" : ""} onStep={(d) => adj("w", d)}>
                {plates ? <PlateBar load={plates} format={(lb) => p.formatW(lb, false)} /> : null}
              </Stepper>
            )}
            <Stepper name="reps" value={String(reps[idx])} label={repLab} onStep={(d) => adj("r", d)} />
          </div>
          <div class="k-row sp-tools">
            {(ex.howTo.length || ex.videoUrl) ? <button type="button" class="k-btn" onClick={() => setSheet("info")}>How to</button> : null}
            {ex.group === "main" ? <button type="button" class="k-btn" onClick={openSwap}>Swap</button> : null}
            <button type="button" class="k-btn" onClick={skipExercise}>Skip</button>
          </div>
          <button type="button" class="sp-log k-pin" onClick={logCurrent} disabled={busy}>{busy ? "Saving…" : "Log set"}</button>
        </div>
      ) : null}

      {phase === "rest" ? (
        <div class="sp-main sp-rest">
          <div class="sp-kicker" aria-live="polite">{pr ? `New record: ${pr}` : "Rest"}</div>
          <div class="sp-ring-wrap">
            <svg class="sp-ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r={R} class="sp-ring-track" />
              <circle cx="100" cy="100" r={R} class="sp-ring-fill" style={`stroke-dasharray:${CIRC};stroke-dashoffset:${CIRC * (1 - restLeft / restTotal)}`} />
            </svg>
            <div class="sp-ring-time" role="timer">{fmtClock(restLeft)}</div>
          </div>
          <p class="sp-rest-next">Next: {ex.name}{ex.run ? "" : `, set ${setNo} of ${ex.sets}`}{!ex.run ? <b>{wLb[idx] > 0 && !ex.timeOnly ? `${p.formatW(wLb[idx], ex.isRun)} × ${reps[idx]}` : `${reps[idx]} ${repLab}`}</b> : null}</p>
          {plates ? <PlateBar small load={plates} format={(lb) => p.formatW(lb, false)} /> : null}
          <div class="sp-rest-actions">
            <button type="button" class="k-btn k-btn-tall" onClick={() => { restUntil.current = Math.max(Date.now() + 3000, restUntil.current - 30000); }}>−30s</button>
            <button type="button" class="k-btn k-btn-tall k-btn-main" onClick={() => setPhase("lift")}>Skip rest</button>
            <button type="button" class="k-btn k-btn-tall" onClick={() => { restUntil.current += 30000; setRestTotal((t) => t + 30); }}>+30s</button>
          </div>
          {afterSet}
        </div>
      ) : null}

      {phase === "done" ? (
        <div class="sp-main sp-done">
          <div class="sp-done-check" aria-hidden="true">{left.length ? `${exDone}/${list.length}` : "✓"}</div>
          <h2 class="sp-exname">{left.length ? `${exDone} of ${list.length} done` : "Session complete"}</h2>
          <p class="sp-done-stats">{pr ? `New record: ${pr} · ` : ""}{totalLogged} {list.every((e) => e.run) ? "logged" : `set${totalLogged !== 1 ? "s" : ""} logged`} · {elapsed} elapsed</p>
          {left.length ? <div class="sp-left"><p class="sp-cue">Left to do. Tap one to go back to it.</p>{left.map((e) => <button key={e.eid} type="button" class="k-btn" onClick={() => jump(list.indexOf(e))}>{e.name}</button>)}</div> : null}
          {afterSet}
          {p.finisherOffer && !finisherAdded && totalLogged > 0 ? <button type="button" class="sp-finisher-btn" onClick={addFinisher} disabled={busy}>{busy ? "Adding…" : p.finisherOffer}</button> : null}
          {p.finisherText ? <p class="sp-cue">Optional finisher: {p.finisherText}</p> : null}
          {totalLogged > 0 ? <button type="button" class="sp-log k-pin" onClick={() => a.finish()}>Finish session</button> : null}
          <button type="button" class="k-btn" onClick={() => a.exit()}>Back to Today</button>
        </div>
      ) : null}

      {sheet === "info" && ex ? (
        <Sheet title={ex.name} onClose={() => setSheet("")}>
          {ex.howTo.length ? <ol class="sp-howto">{ex.howTo.map((s, i) => <li key={i}>{s}</li>)}</ol> : <p class="sp-cue">{ex.cue || "No written guide for this one yet."}</p>}
          {ex.videoUrl ? <a class="sp-video-link" href={ex.videoUrl} target="_blank" rel="noopener noreferrer">Watch video demo</a> : null}
          <button type="button" class="k-btn k-btn-main" onClick={() => setSheet("")}>Back to the set</button>
        </Sheet>
      ) : null}

      {sheet === "record" ? (
        <Sheet title="Today's sets" onClose={() => setSheet("")} full>
          <SessionRecord exercises={recordExs} units={units} coached={p.coached} actions={recordActions} onJump={jump} startOpen={editId} />
        </Sheet>
      ) : null}

      {sheet === "swap" && ex ? (
        <Sheet title={`Swap ${ex.name}`} onClose={() => setSheet("")}>
          {reason === "" ? <>
            <p class="k-sub">Why are you swapping it?</p>
            <div class="k-stack">
              <button type="button" class="k-btn k-btn-left" onClick={() => pickReason("taken")}>Someone's using it</button>
              <button type="button" class="k-btn k-btn-left" onClick={() => pickReason("missing")}>I don't have it</button>
              <button type="button" class="k-btn k-btn-left" onClick={() => pickReason("hurts")}>It hurts</button>
            </div>
          </> : <>
            {reason === "hurts" ? <div class="k-note" role="note"><b>Stop if the pain is sharp, sudden or getting worse.</b> See a professional if it doesn't settle. Otherwise pick what feels fine.</div>
              : <p class="k-sub">{reason === "taken" ? "These work the same muscles." : "These use different equipment."} Sets you've logged stay logged.</p>}
            {reason === "hurts" && wLb[idx] > 0 && !ex.isRun ? <button type="button" class="k-btn k-btn-left" onClick={goLighter}>Same exercise, about 30% lighter</button> : null}
            {alts === null ? <p class="sp-cue">Finding matches…</p>
              : alts.length === 0 ? <p class="sp-cue">No close match for this one.</p>
              : <div class="sp-swap-list">{alts.map((alt) => (
                  <button key={alt.eid} type="button" class="sp-swap-opt" disabled={busy} onClick={() => doSwap(alt.eid)}>
                    <span class="sp-swap-name">{alt.name}</span>{alt.tag ? <span class="sp-swap-tag">{alt.tag}</span> : null}
                  </button>
                ))}</div>}
            <button type="button" class="k-btn" onClick={reason === "hurts" ? skipExercise : () => setSheet("")}>{reason === "hurts" ? "Skip it today" : `Keep ${ex.name}`}</button>
          </>}
        </Sheet>
      ) : null}

      {sheet === "exit" ? (
        <Sheet title="Done for today?" onClose={() => setSheet("")}>
          <p class="k-sub">{totalLogged > 0 ? `${exDone} of ${list.length} exercises done. Everything you logged is saved.` : "Nothing logged yet. You can come back to this later."}</p>
          <div class="k-stack">
            {totalLogged > 0 ? <button type="button" class="k-btn k-btn-main" onClick={() => a.finish()}>Finish & save</button> : null}
            <button type="button" class="k-btn" onClick={() => a.exit()}>Leave — resume later</button>
            <button type="button" class="k-btn" onClick={() => setSheet("")}>Keep training</button>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

export { SessionPlayer };

/** Mount the full-screen session player into a host element (called from ui.js). */
export function mountSessionPlayer(container: Element, props: SessionPlayerProps): void {
  render(<SessionPlayer {...props} />, container as unknown as import("preact").ContainerNode);
}

/** Unmount (ui.js calls before removing the host). */
export function unmountSessionPlayer(container: Element): void {
  render(null, container as unknown as import("preact").ContainerNode);
}
