// Program picker — five short steps from "what do you want?" to one recommended
// plan with its real first week. Used for sign-up and for Plan → Change program.
// Matching lives in src/core/profiles.ts; building a week and saving stay in
// ui.js behind `preview` and `onFinish`.
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import {
  WANTS, TEST_TYPES, FOCUS_OPTIONS, profileById, matchProfile, planWeeks, normalizeConfig, deloadWeeks,
} from "../core/profiles";
import type { ProfileId, WantId, FocusId, TestType, ProfileConfig, ProfileQuestion } from "../core/profiles";

export type LifeStage = "general" | "pregnancy" | "postpartum";
export type Experience = "never" | "some" | "regular";

export interface PickerAnswers {
  want: WantId | null;
  pick: ProfileId | null;
  experience: Experience;
  days: number[];                 // weekdays, 0 = Sunday
  minutes: number;
  equip: string[];
  longestRun: number;
  eventDate: string;
  test: TestType;
  focus: FocusId;
  cardio: "run" | "low";
  life: LifeStage;
  health: string[];               // never saved; only `gentle` is
  cleared: "" | "yes" | "no";
  weight: number;                 // in the user's own unit, 0 = not given
  name: string;
}
export interface PickerDay { dow: number; focus: string; minutes: number; exercises: string[] }
export interface PickerResult { config: ProfileConfig; answers: PickerAnswers; gentle: boolean }
export interface PickerProps {
  mode: "signup" | "change";
  today: string;
  weightUnit: string;
  initial: Partial<PickerAnswers>;
  startAt?: ProfileId | null;      // skip the first two questions for this profile
  before?: { name: string; days: PickerDay[] } | null;
  laterLabel?: string;             // e.g. "Finish this block first"
  sample: (id: ProfileId) => string[];
  preview: (config: ProfileConfig, answers: PickerAnswers) => PickerDay[];
  onFinish: (r: PickerResult) => void | Promise<void>;
  onLater?: () => void;
  onCancel?: () => void;
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const EQUIP: Array<[string, string]> = [["barbell", "Barbell"], ["rack", "Rack"], ["bench", "Bench"], ["dumbbell", "Dumbbells"], ["kettlebell", "Kettlebell"], ["machine", "Machines"], ["bands", "Bands"], ["pullup_bar", "Pull-up bar"]];
const GYM = EQUIP.map((e) => e[0]);
const PLACES: Array<[string, string, string[]]> = [["gym", "Full gym", GYM], ["home", "Dumbbells at home", ["dumbbell", "bands"]], ["none", "No equipment", ["bodyweight"]]];
const RUNS: Array<[number, string]> = [[0, "I don't run yet"], [1, "1 mile"], [2, "2 miles"], [3, "3 miles"], [5, "5 miles"], [8, "8 miles"], [10, "10+ miles"]];
const HEALTH: Array<[string, string]> = [
  ["heart", "A heart condition"],
  ["metabolic", "Diabetes or kidney disease"],
  ["symptoms", "Chest pain, fainting or unusual breathlessness"],
  ["injury", "An injury or ongoing pain"],
];
type Step = "want" | "pick" | "fit" | "safety" | "plan";

export const needsClearance = (h: string[]): boolean => h.some((x) => x === "heart" || x === "metabolic" || x === "symptoms");
export const isGentle = (a: PickerAnswers): boolean => needsClearance(a.health) && a.cleared !== "yes";

/** Turn the answers into a saved plan setup for one profile. */
export function configFromAnswers(id: ProfileId, a: PickerAnswers, today: string): ProfileConfig {
  const { weeks } = planWeeks(id, { longestRun: a.longestRun, eventDate: a.eventDate, startDate: today });
  return normalizeConfig({
    id, days: a.days.length, minutes: a.minutes, weeks, focus: a.focus, longestRun: a.longestRun,
    cardio: a.cardio, test: a.test, eventDate: a.eventDate, gentle: isGentle(a),
  }) as ProfileConfig;
}

/** The extra questions these answers call for, and nothing else. */
export function questionsFor(id: ProfileId, a: PickerAnswers): ProfileQuestion[] {
  return (profileById(id)?.asks || []).filter((q) => {
    if (q === "longest_run") return !(id === "lift_run" && a.cardio === "low") && !(id === "fitness_test" && a.test === "fire");
    return true;
  });
}

function Choice(p: { on: boolean; title: string; sub?: string; extra?: string; onClick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={p.on} class={`pk-choice ${p.on ? "on" : ""}`} onClick={p.onClick}>
      <span class="pk-choice-title">{p.title}</span>
      {p.sub ? <span class="pk-choice-sub">{p.sub}</span> : null}
      {p.extra ? <span class="pk-choice-extra">{p.extra}</span> : null}
    </button>
  );
}
function Chip(p: { on: boolean; label: string; role?: "radio" | "checkbox"; onClick: () => void }) {
  return <button type="button" role={p.role || "radio"} aria-checked={p.on} class={`pk-chip ${p.on ? "on" : ""}`} onClick={p.onClick}>{p.label}</button>;
}
function WeekList({ days, open }: { days: PickerDay[]; open?: boolean }) {
  return (
    <div class="pk-week">
      {days.map((d, i) => (
        <details key={`${d.dow}-${i}`} class="pk-day" open={open && i === 0}>
          <summary><span class="pk-dow">{DOW[d.dow]}</span><span class="pk-day-name">{d.focus}</span><span class="pk-day-min">{d.minutes} min</span></summary>
          <ul>{d.exercises.map((x) => <li key={x}>{x}</li>)}</ul>
        </details>
      ))}
    </div>
  );
}

function ProgramPicker(p: PickerProps) {
  const [a, setA] = useState<PickerAnswers>(() => ({
    want: null, pick: null, experience: "never", days: [1, 3, 5], minutes: 45, equip: GYM, longestRun: 0, eventDate: "",
    test: "military", focus: "none", cardio: "run", life: "general", health: [], cleared: "", weight: 0, name: "", ...p.initial,
    ...(p.startAt ? { want: WANTS.find((w) => w.profiles.includes(p.startAt!))?.id || "start", pick: p.startAt } : {}),
  }));
  const [step, setStep] = useState<Step>(p.startAt ? "fit" : "want");
  const [chosen, setChosen] = useState<ProfileId | null>(null); // "Not quite me" overrides the match
  const [showAlts, setShowAlts] = useState(false);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const set = (x: Partial<PickerAnswers>) => setA((v) => ({ ...v, ...x }));

  const cards = a.want ? (WANTS.find((w) => w.id === a.want)?.profiles || []) : [];
  const steps: Step[] = cards.length === 1 ? ["want", "fit", "safety", "plan"] : ["want", "pick", "fit", "safety", "plan"];
  const at = Math.max(0, steps.indexOf(step));
  const go = (s: Step) => { setStep(s); setShowAlts(false); };
  useEffect(() => { try { top.current?.scrollIntoView({ block: "start" }); top.current?.focus({ preventScroll: true }); } catch { /* not in a browser */ } }, [step]);

  const match = a.want ? matchProfile({ want: a.want, pick: a.pick, experience: a.experience, days: a.days.length, minutes: a.minutes, longestRun: a.longestRun }) : null;
  const id = chosen || match?.id || "first_steps";
  // Ask what the tapped card needs, plus anything the matched plan adds.
  const asks = [...new Set([...(a.pick ? questionsFor(a.pick, a) : []), ...questionsFor(id, a)])];

  const back = () => { if (at > 0) go(steps[at - 1]); else p.onCancel?.(); };
  const next = () => { setChosen(null); go(steps[Math.min(at + 1, steps.length - 1)]); };
  const fitOk = a.days.length >= 3 && a.equip.length > 0;
  const safeOk = !needsClearance(a.health) || a.cleared !== "";

  const head = (title: string, sub: string) => (
    <div ref={top} tabIndex={-1} class="pk-head">
      <h1 class="pk-title">{title}</h1>
      <p class="pk-sub">{sub}</p>
    </div>
  );
  const toggle = <T,>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const planStep = () => {
    const prof = profileById(id)!;
    const cfg = configFromAnswers(id, a, p.today);
    const wk = planWeeks(id, { longestRun: a.longestRun, eventDate: a.eventDate, startDate: p.today });
    const days = p.preview(cfg, a);
    const easy = deloadWeeks(cfg.id, cfg.weeks);
    const mine = !!match && id === match.id;
    const alts = (match ? [match.id, ...match.alternatives] : prof.next).filter((x, i, arr) => x !== id && arr.indexOf(x) === i).slice(0, 2);
    const minutes = days.length ? Math.round(days.reduce((t, d) => t + d.minutes, 0) / days.length) : cfg.minutes;
    return (
      <>
        {head(prof.name, mine ? match!.why : prof.about)}
        {mine ? <p class="pk-about">{prof.about}</p> : null}
        <div class="pk-facts">
          <div><b>{days.length}</b><span>days a week</span></div>
          <div><b>{minutes}</b><span>min each</span></div>
          <div><b>{cfg.weeks}</b><span>weeks</span></div>
        </div>
        {(mine ? match!.notes : []).concat(wk.note ? [wk.note] : [], cfg.gentle ? ["No hard efforts or tests until a doctor clears you."] : []).map((n) => <p key={n} class="pk-note">{n}</p>)}
        {p.before ? <><h2 class="pk-label">Your week now: {p.before.name}</h2><WeekList days={p.before.days} /></> : null}
        <h2 class="pk-label">{p.before ? "Your new first week" : "Your first week"}</h2>
        <WeekList days={days} open={!p.before} />
        <p class="pk-small">{easy.length ? `Lighter ${easy.length > 1 ? "weeks" : "week"}: ${easy.join(" and ")}. ` : ""}Weights and distances adjust to what you log.</p>
        {p.mode === "signup" ? <label class="pk-field">What should we call you? (optional)<input type="text" class="pk-name" autocomplete="given-name" value={a.name} onInput={(e) => set({ name: (e.target as HTMLInputElement).value })} /></label> : null}
        <button type="button" class="pk-primary" disabled={busy} onClick={async () => { setBusy(true); try { await p.onFinish({ config: cfg, answers: a, gentle: cfg.gentle }); } finally { setBusy(false); } }}>{busy ? "Saving…" : p.mode === "signup" ? "Start this plan" : "Switch now"}</button>
        {p.onLater ? <button type="button" class="pk-secondary" onClick={p.onLater}>{p.laterLabel || "Not now"}</button> : null}
        {alts.length ? <button type="button" class="pk-link" aria-expanded={showAlts} onClick={() => setShowAlts(!showAlts)}>Not quite me</button> : null}
        {showAlts ? <div class="pk-list">{alts.map((x) => { const q = profileById(x)!; return <Choice key={x} on={false} title={q.name} sub={q.me} onClick={() => { setChosen(x); go("plan"); }} />; })}
          <button type="button" class="pk-secondary" onClick={() => { setChosen(null); set({ pick: null }); go("want"); }}>Start again from the first question</button></div> : null}
      </>
    );
  };

  return (
    <div class="pk" role="form" aria-label="Choose your plan">
      <div class="pk-bar">
        {at > 0 || p.onCancel ? <button type="button" class="pk-back" onClick={back}>{at > 0 ? "Back" : "Cancel"}</button> : <span />}
        <div class="pk-progress" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1}>{steps.map((s, i) => <span key={s} class={i <= at ? "on" : ""} />)}</div>
      </div>

      {step === "want" ? <>
        {head("What do you want most?", "Pick one. You can change it later.")}
        <div class="pk-list" role="radiogroup" aria-label="Main goal">
          {WANTS.map((w) => <Choice key={w.id} on={a.want === w.id} title={w.label} sub={w.line} onClick={() => {
            set({ want: w.id, pick: w.profiles.length === 1 ? w.profiles[0] : null, longestRun: a.longestRun });
            setChosen(null); go(w.profiles.length === 1 ? "fit" : "pick");
          }} />)}
        </div>
      </> : null}

      {step === "pick" ? <>
        {head("Which sounds most like you?", "We'll check it fits your week next.")}
        <div class="pk-list" role="radiogroup" aria-label="Closest match">
          {cards.map((x) => { const q = profileById(x)!; return <Choice key={x} on={a.pick === x} title={q.me} sub={`${q.name} · ${q.days[0] === q.days[1] ? q.days[0] : `${q.days[0]}–${q.days[1]}`} days · ${q.minutes[0]}–${q.minutes[1]} min`} extra={p.sample(x).join(" · ")} onClick={() => {
            set({ pick: x, ...(x === "first_steps" ? { experience: "never" as Experience } : a.want === "strength" || a.want === "muscle" || x === "lean_strong" ? { experience: a.experience === "never" ? "some" as Experience : a.experience } : {}) });
            setChosen(null); go("fit");
          }} />; })}
        </div>
      </> : null}

      {step === "fit" ? <>
        {head("Fit it to your week", "Be honest. A plan you can keep beats a perfect one.")}
        <h2 class="pk-label" id="pk-days">Which days can you train?</h2>
        <div class="pk-days" role="group" aria-labelledby="pk-days">{WEEK.map((d) => <button key={d} type="button" role="checkbox" aria-checked={a.days.includes(d)} aria-label={DOW[d]} class={`pk-dayb ${a.days.includes(d) ? "on" : ""}`} onClick={() => set({ days: toggle(a.days, d) })}>{DOW[d]}</button>)}</div>
        {a.days.length < 3 ? <p class="pk-note" role="status">Pick at least 3 days. Every plan needs three.</p> : null}
        <h2 class="pk-label">How long is a session?</h2>
        <div class="pk-chips" role="radiogroup" aria-label="Session length">{[30, 45, 60, 75, 90].map((m) => <Chip key={m} on={a.minutes === m} label={`${m} min`} onClick={() => set({ minutes: m })} />)}</div>
        <h2 class="pk-label">Have you lifted weights before?</h2>
        <div class="pk-chips" role="radiogroup" aria-label="Lifting experience">{([["never", "Not really"], ["some", "On and off"], ["regular", "Yes, regularly"]] as Array<[Experience, string]>).map(([v, l]) => <Chip key={v} on={a.experience === v} label={l} onClick={() => set({ experience: v })} />)}</div>
        <h2 class="pk-label">What can you train with?</h2>
        <div class="pk-chips" role="radiogroup" aria-label="Where you train">{PLACES.map(([k, l, inv]) => <Chip key={k} on={inv.length === a.equip.length && inv.every((x) => a.equip.includes(x))} label={l} onClick={() => set({ equip: inv })} />)}</div>
        <details class="pk-more"><summary>Choose exact equipment</summary>
          <div class="pk-chips">{EQUIP.map(([k, l]) => <Chip key={k} role="checkbox" on={a.equip.includes(k)} label={l} onClick={() => { const n = toggle(a.equip.filter((x) => x !== "bodyweight"), k); set({ equip: n.length ? n : ["bodyweight"] }); }} />)}</div>
        </details>

        {asks.includes("test_type") ? <><h2 class="pk-label">Which test?</h2><div class="pk-list" role="radiogroup" aria-label="Test type">{TEST_TYPES.map((t) => <Choice key={t.id} on={a.test === t.id} title={t.label} sub={t.line} onClick={() => set({ test: t.id })} />)}</div></> : null}
        {asks.includes("cardio") ? <><h2 class="pk-label">Running, or something gentler on the joints?</h2><div class="pk-chips" role="radiogroup" aria-label="Cardio type"><Chip on={a.cardio === "run"} label="Running" onClick={() => set({ cardio: "run" })} /><Chip on={a.cardio === "low"} label="Bike, row or walk" onClick={() => set({ cardio: "low" })} /></div></> : null}
        {asks.includes("longest_run") ? <><h2 class="pk-label">Longest run in the last 30 days</h2><div class="pk-chips" role="radiogroup" aria-label="Longest recent run">{RUNS.map(([v, l]) => <Chip key={v} on={a.longestRun === v} label={l} onClick={() => set({ longestRun: v })} />)}</div></> : null}
        {asks.includes("event_date") ? <label class="pk-field">Race, meet or test date (optional)<input type="date" class="pk-date" min={p.today} value={a.eventDate} onInput={(e) => set({ eventDate: (e.target as HTMLInputElement).value })} /></label> : null}
        {asks.includes("focus") ? <><h2 class="pk-label">Want extra work anywhere?</h2><div class="pk-chips" role="radiogroup" aria-label="Focus muscle">{FOCUS_OPTIONS.map((f) => <Chip key={f.id} on={a.focus === f.id} label={f.label} onClick={() => set({ focus: f.id })} />)}</div></> : null}
        {p.mode === "signup" ? <label class="pk-field">Body weight in {p.weightUnit} (optional, for your starting loads)<input type="number" inputmode="decimal" class="pk-weight" min="0" value={a.weight || ""} onInput={(e) => set({ weight: Number((e.target as HTMLInputElement).value) || 0 })} /></label> : null}
        <button type="button" class="pk-primary" disabled={!fitOk} onClick={next}>Continue</button>
      </> : null}

      {step === "safety" ? <>
        {head("Quick safety check", "Do any of these apply? We don't save these answers, only whether to keep your plan gentle.")}
        <div class="pk-list" role="group" aria-label="Health conditions">
          {HEALTH.map(([k, l]) => <button key={k} type="button" role="checkbox" aria-checked={a.health.includes(k)} class={`pk-choice ${a.health.includes(k) ? "on" : ""}`} onClick={() => set({ health: toggle(a.health, k), cleared: "" })}><span class="pk-choice-title">{l}</span></button>)}
          <button type="button" role="checkbox" aria-checked={!a.health.length} class={`pk-choice ${a.health.length ? "" : "on"}`} onClick={() => set({ health: [], cleared: "" })}><span class="pk-choice-title">None of these</span></button>
        </div>
        {needsClearance(a.health) ? <>
          {a.health.includes("symptoms") ? <p class="pk-note">See a doctor about these before you train. Get emergency help if chest pain or fainting is happening now.</p> : null}
          <h2 class="pk-label">Has a doctor said hard exercise is OK?</h2>
          <div class="pk-chips" role="radiogroup" aria-label="Medical clearance"><Chip on={a.cleared === "yes"} label="Yes" onClick={() => set({ cleared: "yes" })} /><Chip on={a.cleared === "no"} label="Not yet" onClick={() => set({ cleared: "no" })} /></div>
          {a.cleared === "no" ? <p class="pk-note">We'll leave out hard efforts and tests. Please check with a doctor before you start.</p> : null}
        </> : null}
        {a.health.includes("injury") ? <p class="pk-note">Skip or swap anything that hurts. Every exercise has a Swap button.</p> : null}
        <h2 class="pk-label">Pregnancy</h2>
        <div class="pk-chips" role="radiogroup" aria-label="Pregnancy">{([["general", "Doesn't apply"], ["pregnancy", "Pregnant"], ["postpartum", "Recently gave birth"]] as Array<[LifeStage, string]>).map(([v, l]) => <Chip key={v} on={a.life === v} label={l} onClick={() => set({ life: v })} />)}</div>
        {a.life !== "general" ? <p class="pk-note">We'll adjust your sessions. Follow your doctor or midwife's advice first.</p> : null}
        <button type="button" class="pk-primary" disabled={!safeOk} onClick={next}>See my plan</button>
      </> : null}

      {step === "plan" ? planStep() : null}
    </div>
  );
}

export { ProgramPicker };
export function mountProgramPicker(container: Element, props: PickerProps): void {
  render(<ProgramPicker {...props} />, container as unknown as import("preact").ContainerNode);
}
export function unmountProgramPicker(container: Element): void {
  render(null, container as unknown as import("preact").ContainerNode);
}
