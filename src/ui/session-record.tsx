// The record of a workout: every exercise and every logged set, each one
// editable. The player shows it for today; Progress opens it for any past day.
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet, FeelRow, feelLabel, clockText, parseClock } from "./kit";

export interface LoggedSet {
  id: string;
  reps: number;        // reps, seconds held, or minutes for cardio
  weightLb: number;    // load, or pace (sec per mile) for a run
  outcome?: string;
  miles?: number;
  note?: string;
  count?: number;      // rounds this row covers (an interval run is one row)
}
export interface RecordExercise {
  eid: string; name: string; rx: string; sets: number; isRun: boolean; timeOnly?: boolean;
  repUnit?: string; logged: LoggedSet[]; reps: number; weightLb: number; skipped?: boolean;
}
export interface SetEdit { reps: number; weightLb: number; miles?: number; outcome?: string; note?: string }
export interface RecordUnits { mass: string; toInput: (lb: number) => number; fromInput: (v: number) => number; dist: string; milesToInput: (mi: number) => number; milesFromInput: (v: number) => number }
export interface RecordActions {
  edit: (ex: RecordExercise, id: string, v: SetEdit) => Promise<boolean>;
  remove: (ex: RecordExercise, id: string) => Promise<boolean>;
  add: (ex: RecordExercise, v: SetEdit) => Promise<boolean>;
}

const isCardio = (ex: RecordExercise) => ex.isRun || ex.timeOnly;
const repWord = (ex: RecordExercise) => (isCardio(ex) ? "Minutes" : ex.repUnit === "sec" || ex.repUnit === "sec/side" ? "Seconds" : "Reps");
export const setText = (ex: RecordExercise, s: LoggedSet, u: RecordUnits): string => {
  if (isCardio(ex)) {
    const mi = Number(s.miles) || 0;
    return [mi ? `${u.milesToInput(mi)} ${u.dist}` : "", clockText(s.reps * 60), mi && ex.isRun ? `${clockText((s.reps * 60) / u.milesToInput(mi))}/${u.dist}` : ""].filter(Boolean).join(" · ");
  }
  const n = repWord(ex) === "Seconds" ? `${s.reps} sec` : `${s.reps} rep${s.reps === 1 ? "" : "s"}`;
  return s.weightLb > 0 ? `${u.toInput(s.weightLb)} ${u.mass} × ${s.reps}` : n;
};

function SetForm(p: { ex: RecordExercise; start: LoggedSet; units: RecordUnits; coached: boolean; isNew: boolean; onSave: (v: SetEdit) => Promise<boolean>; onRemove?: () => void; onCancel: () => void }) {
  const { ex, units: u } = p, cardio = isCardio(ex);
  const [reps, setReps] = useState(cardio ? clockText(p.start.reps * 60) : String(p.start.reps || ""));
  const [load, setLoad] = useState(p.start.weightLb > 0 && !ex.isRun ? String(u.toInput(p.start.weightLb)) : "");
  const [dist, setDist] = useState(p.start.miles ? String(u.milesToInput(p.start.miles)) : "");
  const [feel, setFeel] = useState(p.start.outcome || "ok");
  const [note, setNote] = useState(p.start.note || "");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const val = (e: Event) => (e.target as HTMLInputElement).value;
  const save = async () => {
    const r = cardio ? parseClock(reps) / 60 : Number(reps), mi = ex.isRun ? u.milesFromInput(Number(dist) || 0) : 0;
    if (!(r > 0)) { setErr(cardio ? "Enter a time, like 25:00." : `Enter ${repWord(ex).toLowerCase()}.`); return; }
    if (ex.isRun && !(mi > 0)) { setErr("Enter the distance."); return; }
    setBusy(true);
    const ok = await p.onSave({ reps: r, weightLb: ex.isRun ? Math.round((r * 60) / mi) : u.fromInput(Number(load) || 0), miles: ex.isRun ? mi : undefined, outcome: feel, note });
    setBusy(false);
    if (!ok) setErr("That didn't save. Try again.");
  };
  return (
    <div class="rec-form">
      <div class="rec-fields">
        {ex.isRun ? <label class="k-field">Distance ({u.dist})<input type="text" inputMode="decimal" value={dist} onInput={(e) => setDist(val(e))} /></label> : null}
        {!cardio ? <label class="k-field">Load ({u.mass})<input type="text" inputMode="decimal" placeholder="0" value={load} onInput={(e) => setLoad(val(e))} /></label> : null}
        <label class="k-field">{cardio ? "Time" : repWord(ex)}<input type="text" inputMode={cardio ? "text" : "numeric"} value={reps} onInput={(e) => setReps(val(e))} /></label>
      </div>
      <FeelRow value={feel} coached={p.coached} onPick={setFeel} question="How was it?" />
      <label class="k-field">Note<input type="text" value={note} placeholder="Optional" onInput={(e) => setNote(val(e))} /></label>
      {err ? <p class="k-err" role="alert">{err}</p> : null}
      <button type="button" class="k-btn k-btn-main" disabled={busy} onClick={save}>{busy ? "Saving…" : p.isNew ? "Add set" : "Save change"}</button>
      <div class="k-row">
        {p.onRemove ? <button type="button" class="k-btn k-btn-danger" onClick={p.onRemove}>Delete set</button> : null}
        <button type="button" class="k-btn" onClick={p.onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/** Older entries hold several identical sets in one row: "1–3". */
function setNumbers(rows: LoggedSet[], k: number): string {
  const from = rows.slice(0, k).reduce((t, r) => t + (r.count || 1), 1), n = rows[k].count || 1;
  return n > 1 ? `${from}–${from + n - 1}` : String(from);
}
export function SessionRecord(p: { exercises: RecordExercise[]; units: RecordUnits; coached: boolean; actions: RecordActions; onJump?: (i: number) => void; onChange?: () => void; startOpen?: string }) {
  const [open, setOpen] = useState(p.startOpen || ""); // set id, or "new:<index>"
  const done = () => { setOpen(""); if (p.onChange) p.onChange(); };
  return (
    <div class="rec-list">
      {p.exercises.map((ex, i) => {
        const n = ex.logged.reduce((t, s) => t + (s.count || 1), 0), last = ex.logged[ex.logged.length - 1];
        return (
          <section key={ex.eid + i} class="rec-ex">
            <div class="rec-ex-head">
              <div><h3>{ex.name}</h3><p>{ex.logged.length === 0 ? (ex.skipped ? "Skipped" : "Not done yet") : isCardio(ex) ? "Done" : `${n} of ${Math.max(ex.sets, n)} sets`}{p.coached ? "" : ` · plan ${ex.rx}`}</p></div>
              {p.onJump ? <button type="button" class="k-btn k-btn-sm" onClick={() => p.onJump!(i)} aria-label={`Go to ${ex.name}`}>Go to</button> : null}
            </div>
            {ex.logged.map((s, k) => open === s.id && s.id ? (
              <SetForm key={s.id} ex={ex} start={s} units={p.units} coached={p.coached} isNew={false} onCancel={() => setOpen("")}
                onSave={async (v) => { const ok = await p.actions.edit(ex, s.id, v); if (ok) done(); return ok; }}
                onRemove={async () => { if (await p.actions.remove(ex, s.id)) done(); }} />
            ) : (
              <button key={s.id || k} type="button" class="rec-set" onClick={() => setOpen(s.id)} aria-label={`Edit ${ex.name}, set ${k + 1}: ${setText(ex, s, p.units)}`}>
                <span class="rec-n">{isCardio(ex) ? "✓" : setNumbers(ex.logged, k)}</span>
                <span class="rec-v">{setText(ex, s, p.units)}{s.note ? <small>{s.note}</small> : null}</span>
                <span class="rec-f">{feelLabel(s.outcome, p.coached)}</span><span class="rec-e">Edit</span>
              </button>
            ))}
            {open === `new:${i}` ? (
              <SetForm ex={ex} units={p.units} coached={p.coached} isNew onCancel={() => setOpen("")}
                start={last ? { ...last, id: "", note: "" } : { id: "", reps: ex.reps, weightLb: ex.weightLb }}
                onSave={async (v) => { const ok = await p.actions.add(ex, v); if (ok) done(); return ok; }} />
            ) : isCardio(ex) && ex.logged.length ? null : <button type="button" class="rec-add" onClick={() => setOpen(`new:${i}`)}>{isCardio(ex) ? "+ Enter it" : "+ Add a set"}</button>}
          </section>
        );
      })}
    </div>
  );
}

export interface RecordSheetProps {
  watch?: string[]; onAddHealth?: () => void; title: string; sub: string; dateIso: string; maxDate: string; canMove: boolean; units: RecordUnits; coached: boolean;
  load: () => RecordExercise[];
  actions: RecordActions & { moveDay: (toIso: string) => Promise<boolean>; deleteDay: () => Promise<boolean>; close: () => void };
}
function RecordSheet(p: RecordSheetProps) {
  const [exs, setExs] = useState(p.load), [moving, setMoving] = useState(false), [to, setTo] = useState(p.dateIso), [confirm, setConfirm] = useState(false);
  return (
    <Sheet title={p.title} onClose={p.actions.close} full>
      <p class="k-sub">{p.sub}</p>
      {(p.watch || []).map((w) => <p key={w} class="hi-line"><b>Watch</b> {w}</p>)}
      {p.onAddHealth ? <button type="button" class="k-btn" onClick={p.onAddHealth}>Add from Apple Health</button> : null}
      <SessionRecord exercises={exs} units={p.units} coached={p.coached} actions={p.actions} onChange={() => setExs(p.load())} />
      {p.canMove ? <div class="rec-day">
        {moving ? <div class="k-row"><label class="k-field">Move to<input type="date" value={to} max={p.maxDate} onInput={(e) => setTo((e.target as HTMLInputElement).value)} /></label><button type="button" class="k-btn" disabled={!to || to === p.dateIso || to > p.maxDate} onClick={async () => { if (await p.actions.moveDay(to)) p.actions.close(); }}>Move</button></div>
          : <button type="button" class="k-btn" onClick={() => setMoving(true)}>Wrong day? Move it</button>}
        {confirm ? <div class="k-row"><button type="button" class="k-btn k-btn-danger" onClick={async () => { if (await p.actions.deleteDay()) p.actions.close(); }}>Yes, delete this workout</button><button type="button" class="k-btn" onClick={() => setConfirm(false)}>Keep it</button></div>
          : <button type="button" class="k-btn k-btn-danger" onClick={() => setConfirm(true)}>Delete this workout</button>}
      </div> : null}
    </Sheet>
  );
}
export function mountRecordSheet(c: Element, p: RecordSheetProps): void { render(<RecordSheet {...p} />, c as unknown as import("preact").ContainerNode); }
