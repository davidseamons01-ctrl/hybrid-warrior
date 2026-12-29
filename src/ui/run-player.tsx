// Runs and other timed cardio: preview, a timer that moves through the steps on
// its own, then one form for what actually happened. The clock is timestamps
// (src/core/run-steps.ts), so it survives a locked phone or a reload.
import { useEffect, useRef, useState } from "preact/hooks";
import { advanceClock, clockReading, endStep, fmtPace, isRunOver, pauseClock, resumeClock, runOutline, runResult, startClock, stopClock, type RunClock, type RunPlan } from "../core";
import { FeelRow, clockText, parseClock } from "./kit";
import type { RecordUnits } from "./session-record";

export interface RunData { seconds: number; miles: number; outcome: string; hr?: number; shoeId?: string; note?: string; workDone: number; testSeconds?: number }
export interface RunPlayerProps {
  name: string; plan: RunPlan; coached: boolean; units: RecordUnits; storeKey: string; note?: string;
  shoes: Array<{ id: string; name: string }>;
  cue: (kind: string) => void;
  onSave: (d: RunData) => Promise<boolean>;
  onSkip: () => void;
  onSwap?: () => void;
}
interface Saved { clock: RunClock; treadmill: boolean }
const read = (k: string): Saved | null => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v && v.clock ? v : null; } catch { return null; } };
const write = (k: string, v: Saved | null) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch {} };

export function RunPlayer(p: RunPlayerProps) {
  const { plan, units: u } = p;
  const [clock, setClock] = useState<RunClock | null>(() => { const s = read(p.storeKey); return s ? advanceClock(plan, s.clock, Date.now()) : null; });
  const [treadmill, setTreadmill] = useState(() => !!read(p.storeKey)?.treadmill);
  const [now, setNow] = useState(Date.now());
  const [form, setForm] = useState(() => !!clock && isRunOver(plan, clock));
  const [stopAsk, setStopAsk] = useState(false);
  const lastBeep = useRef("");
  const running = !!clock && !form;
  const put = (c: RunClock) => { setClock(c); write(p.storeKey, { clock: c, treadmill }); };

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const t = Date.now(); setNow(t);
      setClock((c) => {
        if (!c) return c;
        const n = advanceClock(plan, c, t);
        if (n !== c) {
          write(p.storeKey, { clock: n, treadmill });
          const s = plan.steps[n.step];
          p.cue(!s ? "finish" : s.kind === "work" ? "go" : "rest");
          try { navigator.vibrate && navigator.vibrate(s && s.kind === "work" ? [120, 60, 120] : [200]); } catch {}
          if (!s) setForm(true);
        } else if (n.pausedAt == null) {
          const left = clockReading(plan, n, t).left, k = left != null && left <= 3.05 && left > 0 ? `${n.step}:${Math.ceil(left)}` : "";
          if (k && k !== lastBeep.current) { lastBeep.current = k; p.cue("count"); }
        }
        return n;
      });
    };
    const id = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [running, treadmill]);

  const speed = (pace?: number) => (!pace ? "" : treadmill ? `${Math.round(u.milesToInput(3600 / pace) * 10) / 10} ${u.dist === "km" ? "km/h" : "mph"}` : p.coached ? "" : `${fmtPace(pace / (u.milesToInput(1) || 1))}/${u.dist}`);

  if (form) return <RunForm {...p} clock={clock} treadmill={treadmill} onBack={clock ? undefined : () => setForm(false)} onSaved={() => write(p.storeKey, null)} />;

  if (!clock) return (
    <div class="sp-main run-preview">
      <div class="sp-kicker">{plan.testMiles || plan.testMinutes ? "Fitness test" : plan.needsDistance ? "Run" : "Cardio"}</div>
      <h2 class="sp-exname">{p.name}</h2>
      {plan.miles ? <p class="run-total">{plan.testMiles ? "" : "About "}{u.milesToInput(plan.miles)} {u.dist}</p> : null}
      <ol class="run-steps">{runOutline(plan, !p.coached).map((l, i) => <li key={i}>{l}</li>)}</ol>
      {p.note ? <p class="sp-cue">{p.note}</p> : null}
      {plan.needsDistance ? <div class="k-seg" role="radiogroup" aria-label="Where are you running?">
        {[["Outside", false], ["Treadmill", true]].map(([l, v]) => <button key={String(l)} type="button" role="radio" aria-checked={treadmill === v} class={treadmill === v ? "on" : ""} onClick={() => setTreadmill(v as boolean)}>{l}</button>)}
      </div> : null}
      <button type="button" class="sp-log k-pin" onClick={() => { p.cue("go"); put(startClock(Date.now())); }}>Start timer</button>
      <div class="k-row"><button type="button" class="k-btn" onClick={() => setForm(true)}>Already did it</button>{p.onSwap ? <button type="button" class="k-btn" onClick={p.onSwap}>Swap</button> : null}<button type="button" class="k-btn" onClick={p.onSkip}>Skip</button></div>
      <p class="k-hint">Sounds may stop if your phone locks. The timer keeps going.</p>
    </div>
  );

  const s = plan.steps[clock.step], next = plan.steps[clock.step + 1], r = clockReading(plan, clock, now), paused = clock.pausedAt != null;
  return (
    <div class={`sp-main run-live run-${s ? s.kind : "steady"}`}>
      <div class="sp-kicker">{paused ? "Paused" : s ? s.label : ""}</div>
      <div class="run-time" role="timer" aria-label={s ? `${s.label}, ${clockText(r.left ?? r.inStep)}` : ""}>{clockText(r.left != null ? Math.ceil(r.left) : r.inStep)}</div>
      {s && speed(s.pace) ? <p class="run-target">{speed(s.pace)}</p> : null}
      <p class="run-cue">{s ? s.cue : ""}</p>
      <div class="run-dots" aria-hidden="true">{plan.steps.map((x, i) => <i key={i} class={`${x.kind} ${i < clock.step ? "past" : i === clock.step ? "now" : ""}`} style={`flex-grow:${Math.max(20, x.sec ?? 400)}`} />)}</div>
      <p class="run-next">{next ? `Next: ${next.label}${next.sec ? `, ${clockText(next.sec)}` : ""}` : "Last part"} · {clockText(r.total)} total</p>
      <button type="button" class="sp-log k-pin" onClick={() => put(paused ? resumeClock(clock, Date.now()) : pauseClock(clock, Date.now()))}>{paused ? "Keep going" : "Pause"}</button>
      <div class="k-row">
        <button type="button" class="k-btn k-btn-tall" onClick={() => { const n = endStep(plan, clock, Date.now()); put(n); if (isRunOver(plan, n)) setForm(true); }}>{s && s.sec == null ? "Finished the distance" : "End this part"}</button>
        {stopAsk ? <button type="button" class="k-btn k-btn-tall k-btn-danger" onClick={() => { put(stopClock(plan, clock, Date.now())); setForm(true); }}>Yes, stop</button>
          : <button type="button" class="k-btn k-btn-tall" onClick={() => setStopAsk(true)}>Stop {plan.needsDistance ? "run" : "here"}</button>}
      </div>
    </div>
  );
}

function RunForm(p: RunPlayerProps & { clock: RunClock | null; treadmill: boolean; onBack?: () => void; onSaved: () => void }) {
  const { plan, units: u } = p, isTest = !!(plan.testMiles || plan.testMinutes);
  const r = p.clock ? runResult(plan, p.clock) : { seconds: 0, miles: plan.testMiles || 0, workDone: plan.steps.filter((s) => s.kind === "work").length, testSeconds: 0, pace: 0 };
  const [dist, setDist] = useState(r.miles ? String(u.milesToInput(r.miles)) : "");
  const [time, setTime] = useState(plan.testMiles ? (r.testSeconds ? clockText(r.testSeconds) : "") : plan.testMinutes ? "12:00" : r.seconds ? clockText(r.seconds) : "");
  const [feel, setFeel] = useState(isTest ? "hard" : ""), [hr, setHr] = useState(""), [shoe, setShoe] = useState(p.shoes[0]?.id || "");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const sec = parseClock(time), miles = u.milesFromInput(Number(dist) || 0), v = (e: Event) => (e.target as HTMLInputElement).value;
  const pace = miles > 0 && sec > 0 ? sec / u.milesToInput(miles) : 0;
  const save = async () => {
    if (!(sec > 0)) { setErr("Enter your time, like 25:00."); return; }
    if (plan.needsDistance && !(miles > 0)) { setErr("Enter how far you went. A map or treadmill reading is fine."); return; }
    if (plan.needsDistance && (sec / miles < 210)) { setErr("That's faster than the mile world record. Check the time and distance."); return; }
    setBusy(true);
    const ok = await p.onSave({ seconds: sec, miles: plan.needsDistance ? miles : 0, outcome: feel, hr: Number(hr) || undefined, shoeId: shoe || undefined, note: p.treadmill ? "Treadmill" : undefined, workDone: r.workDone, testSeconds: isTest ? sec : undefined });
    setBusy(false);
    if (ok) p.onSaved(); else setErr("That didn't save. Try again.");
  };
  return (
    <div class="sp-main run-form">
      <div class="sp-kicker">{p.name}</div>
      <h2 class="sp-exname">{plan.testMinutes ? "How far did you get?" : plan.testMiles ? "What was your time?" : "How did it go?"}</h2>
      {p.clock && plan.needsDistance && !isTest ? <p class="sp-cue">Distance is the plan's estimate. Change it if you know the real number.</p> : null}
      <div class="rec-fields">
        {plan.needsDistance ? <label class="k-field k-field-big">Distance ({u.dist})<input type="text" inputMode="decimal" value={dist} onInput={(e) => setDist(v(e))} /></label> : null}
        <label class="k-field k-field-big">Time<input type="text" value={time} placeholder="25:00" onInput={(e) => setTime(v(e))} /></label>
      </div>
      {pace ? <p class="run-pace"><b>{clockText(pace)}</b> per {u.dist === "km" ? "km" : "mile"}</p> : null}
      <FeelRow value={feel} coached={p.coached} onPick={setFeel} question="How did it feel?" />
      {plan.needsDistance ? <details class="run-more"><summary>Heart rate{p.shoes.length ? ` and shoes (${p.shoes.find((x) => x.id === shoe)?.name || "none"})` : ""}</summary>
        <div class="rec-fields"><label class="k-field">Average heart rate<input type="text" inputMode="numeric" value={hr} placeholder="Optional" onInput={(e) => setHr(v(e))} /></label>
          {p.shoes.length ? <label class="k-field">Shoes<select value={shoe} onChange={(e) => setShoe((e.target as HTMLSelectElement).value)}><option value="">None</option>{p.shoes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label> : null}</div>
      </details> : null}
      {err ? <p class="k-err" role="alert">{err}</p> : null}
      <button type="button" class="sp-log k-pin" disabled={busy} onClick={save}>{busy ? "Saving…" : plan.needsDistance ? (isTest ? "Save result" : "Save run") : "Save"}</button>
      {p.onBack ? <button type="button" class="k-btn" onClick={p.onBack}>Back</button> : null}
    </div>
  );
}
