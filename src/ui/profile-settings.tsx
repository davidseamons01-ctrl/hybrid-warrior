// "Profile, body & app settings" form — second screen of the UI rebuild, and
// the first CONTROLLED FORM in the component model. Owns its field state; the
// data layer (writing S, persist, theme) stays in ui.js behind action props.
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet } from "./kit";

export interface ProfileFormValues {
  bench: string; squat: string; dead: string;
  weight: string; goalWt: string; run: string;
  waist: string; hips: string; shoulders: string;
  bodyFat: string; neck: string; age: string;
  sex: string; lifeStage: string; womenMode: string;
  equipment: string; style: string; units: string; quick: string;
  light: boolean; oled: boolean;
  uiMode: string; accent: string;
  audioCues: boolean; altitude: boolean; biometric: boolean; shareMaxes: boolean; tabSwipe: boolean;
}

export interface ProfileSettingsActions {
  save: (form: ProfileFormValues) => void;
  applyAppearance: (light: boolean, oled: boolean) => void; // live, no re-render
  applyAccent: (accent: string) => void;                    // live, no re-render
  applyUiMode: (mode: string) => void;                      // re-renders (layout density changes)
  applyUnits: (units: string) => void;                      // re-renders (reconverts)
  setAudioCues: (v: boolean) => void;
  setAltitude: (v: boolean) => void;
  setBiometric: (v: boolean) => Promise<boolean> | boolean;
  resetAdaptation: () => void;
  openHomeKit: () => void;
}

export interface ProfileSettingsProps {
  initial: ProfileFormValues;
  massLabel: string;
  homeKit: string;               // "Dumbbells and bench"
  isFemale: boolean;
  biometricAvailable: boolean;
  womenModeOptions: ReadonlyArray<readonly [string, string]>;
  adapt: { bench: number; squat: number; dead: number; run: number };
  actions: ProfileSettingsActions;
}

function Num({ label, value, step, onInput }: { label: string; value: string; step?: string; onInput: (v: string) => void }) {
  // A number nobody has set yet is stored as 0. Show it empty, so there's no 0 to delete first.
  const [typed, setTyped] = useState(false);
  return <label class="k-field">{label}<input type="number" inputMode="decimal" step={step || "any"} placeholder="–" value={!typed && Number(value) === 0 ? "" : value} onInput={(e) => { setTyped(true); onInput((e.target as HTMLInputElement).value); }} /></label>;
}

function Toggle({ id, checked, onChange, title, desc }: { id: string; checked: boolean; onChange: (v: boolean) => void; title: string; desc: string }) {
  return (
    <label class="set-toggle" for={id}>
      <span><b>{title}</b><small>{desc}</small></span>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
    </label>
  );
}
function Pick({ label, value, options, onPick, hint }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onPick: (v: string) => void; hint?: string }) {
  return (
    <label class="k-field">{label}
      <select value={value} onChange={(e) => onPick((e.target as HTMLSelectElement).value)}>{options.map(([v, l]) => <option key={v} value={v} selected={v === value}>{l}</option>)}</select>
      {hint ? <span class="set-hint">{hint}</span> : null}
    </label>
  );
}

type Section = "lifts" | "body" | "training" | "look" | "workout" | "privacy" | "tuning";
const EQUIP = [["gym", "Gym"], ["home", "Home"]] as const, QUICK = [["0", "Full session"], ["15", "About 15 minutes, first two exercises"]] as const, MODES = [["coached", "Coached: short and plain"], ["pro", "Pro: every number"]] as const;
const ACCENTS = [["ember", "Orange"], ["ocean", "Blue"], ["forest", "Green"], ["violet", "Purple"]] as const;
const name = (o: ReadonlyArray<readonly [string, string]>, v: string): string => (o.find((x) => x[0] === v) || ["", ""])[1];

function ProfileSettings(props: ProfileSettingsProps) {
  const [f, setF] = useState<ProfileFormValues>(props.initial), [open, setOpen] = useState<Section | null>(null);
  const set = <K extends keyof ProfileFormValues>(k: K, v: ProfileFormValues[K]) => setF((p) => ({ ...p, [k]: v }));
  const u = props.massLabel, a = props.actions, or = (v: string) => (Number(v) > 0 ? v : "–");
  const rows: ReadonlyArray<readonly [Section, string, string, string]> = [
    ["lifts", "Lifts and run", ([f.bench, f.squat, f.dead].some((x) => Number(x) > 0) ? `${or(f.bench)} / ${or(f.squat)} / ${or(f.dead)} ${u}` : "Not set"), "strength bench squat deadlift one rep max 1rm run pace mile"],
    ["body", "Body", Number(f.weight) > 0 ? `${f.weight} ${u}` : "Not set", "weight goal measurements waist hips shoulders body fat neck age sex pregnancy postpartum life stage"],
    ["training", "Training", `${name(EQUIP, f.equipment)}${f.quick === "15" ? ", short sessions" : ""}`, "equipment gym home dumbbells barbell bench rack bands session style quick time"],
    ["look", "Look and units", `${f.light ? "Light" : "Dark"}, ${f.units === "metric" ? "kg" : "lb"}`, "appearance theme light dark oled black accent color units metric imperial kg lb coached pro mode"],
    ["workout", "During workouts", f.audioCues ? "Sound on" : "Sound off", "audio cues voice altitude swipe tabs"],
    ["privacy", "Privacy", f.biometric ? "Locked" : "", "share maxes partners biometric lock face id touch id"],
    ["tuning", "Load tuning", "", "adaptation reset multiplier advanced"],
  ];
  // Text fields wait for Save; switches and menus are kept as soon as the sheet closes.
  const typed = open === "lifts" || open === "body" || open === "tuning";
  const close = () => { setOpen(null); if (typed) setF(props.initial); else if (JSON.stringify(f) !== JSON.stringify(props.initial)) a.save(f); };
  const save = () => { setOpen(null); a.save(f); };
  return (
    <div id="settings-profile">
      <div class="set-group">
        {rows.map(([id, label, value, k]) => (
          <div class="settings-section" data-k={k} key={id}><button type="button" class="set-row" onClick={() => setOpen(id)}><span>{label}</span><span class="set-val">{value}</span><span class="pg-chev" aria-hidden="true">›</span></button></div>
        ))}
      </div>
      {open ? (
        <Sheet title={rows.find((r) => r[0] === open)![1]} onClose={close}>
          {open === "lifts" ? <>
            <p class="k-sub">The most you can lift once. A good guess is fine: the plan adjusts as you log.</p>
            <div class="rec-fields"><Num label={`Bench (${u})`} value={f.bench} onInput={(v) => set("bench", v)} /><Num label={`Squat (${u})`} value={f.squat} onInput={(v) => set("squat", v)} /><Num label={`Deadlift (${u})`} value={f.dead} onInput={(v) => set("dead", v)} />
              <label class="k-field">4-mile time<input class="input-mmss" value={f.run} placeholder="35:00" autocomplete="off" spellcheck={false} onInput={(e) => set("run", (e.target as HTMLInputElement).value)} /></label></div>
          </> : null}
          {open === "body" ? <>
            <div class="rec-fields"><Num label={`Weight (${u})`} value={f.weight} onInput={(v) => set("weight", v)} /><Num label={`Goal weight (${u})`} value={f.goalWt} onInput={(v) => set("goalWt", v)} /><Num label="Age" step="1" value={f.age} onInput={(v) => set("age", v)} />
              <Pick label="Sex" value={f.sex} options={[["male", "Male"], ["female", "Female"]]} onPick={(v) => set("sex", v)} /></div>
            <Pick label="Pregnancy" value={f.lifeStage} options={[["general", "Not applicable"], ["pregnancy", "Pregnant"], ["postpartum", "Postpartum"]]} onPick={(v) => set("lifeStage", v)} />
            <details class="run-more"><summary>Measurements</summary><div class="rec-fields"><Num label="Waist (in)" step="0.1" value={f.waist} onInput={(v) => set("waist", v)} /><Num label="Hips (in)" step="0.1" value={f.hips} onInput={(v) => set("hips", v)} /><Num label="Shoulders (in)" step="0.1" value={f.shoulders} onInput={(v) => set("shoulders", v)} /><Num label="Neck (in)" step="0.1" value={f.neck} onInput={(v) => set("neck", v)} /><Num label="Body fat %" step="0.1" value={f.bodyFat} onInput={(v) => set("bodyFat", v)} /></div></details>
          </> : null}
          {open === "training" ? <>
            <Pick label="Where you usually train" value={f.equipment} options={EQUIP} onPick={(v) => set("equipment", v)} />
            <div class="k-field">Home equipment<button type="button" class="set-row hk-row" onClick={() => { close(); a.openHomeKit(); }}><span>{props.homeKit}</span><span class="set-val" /><span class="pg-chev" aria-hidden="true">›</span></button></div>
            <Pick label="Session style" value={f.style} options={[["balanced", "Balanced"], ["burner", "Burner (10 to 20 minutes)"]]} onPick={(v) => set("style", v)} />
            <Pick label="When time is tight" value={f.quick} options={QUICK} onPick={(v) => set("quick", v)} />
          </> : null}
          {open === "look" ? <>
            <Pick label="Detail" value={f.uiMode} options={MODES} hint="Same plan either way." onPick={(v) => { set("uiMode", v); a.applyUiMode(v); }} />
            <Pick label="Weight units" value={f.units} options={[["imperial", "Pounds (lb)"], ["metric", "Kilograms (kg)"]]} onPick={(v) => { set("units", v); a.applyUnits(v); }} />
            <Pick label="Accent color" value={f.accent} options={ACCENTS} onPick={(v) => { set("accent", v); a.applyAccent(v); }} />
            <Toggle id="s-light" checked={f.light} title="Light mode" desc="Bright background" onChange={(v) => { set("light", v); a.applyAppearance(v, f.oled); }} />
            <Toggle id="s-oled" checked={f.oled} title="True black" desc="Saves battery on some phones" onChange={(v) => { set("oled", v); a.applyAppearance(f.light, v); }} />
          </> : null}
          {open === "workout" ? <>
            <Toggle id="s-audio-cues" checked={f.audioCues} title="Audio cues" desc="Says the next set when rest ends, and calls run changes" onChange={(v) => { set("audioCues", v); a.setAudioCues(v); }} />
            <Toggle id="s-altitude" checked={f.altitude} title="Training at altitude" desc="Slows target run paces by 5%" onChange={(v) => { set("altitude", v); a.setAltitude(v); }} />
            <Toggle id="s-tab-swipe" checked={f.tabSwipe} title="Swipe between tabs" desc="Turn off if it gets in the way of scrolling" onChange={(v) => set("tabSwipe", v)} />
          </> : null}
          {open === "privacy" ? <>
            <Toggle id="s-share-maxes" checked={f.shareMaxes} title="Share maxes with gym partners" desc="Lets shared workouts set each person's load" onChange={(v) => set("shareMaxes", v)} />
            {props.biometricAvailable ? <Toggle id="s-biometric" checked={f.biometric} title="Biometric lock" desc="Ask for Face ID or Touch ID when the app opens" onChange={async (v) => { const ok = await a.setBiometric(v); set("biometric", v ? !!ok : false); }} /> : null}
          </> : null}
          {open === "tuning" ? <>
            <p class="k-sub">These start at 1.000 and move as you log. Reset them only if loads feel wrong across the board.</p>
            <ul class="pg-recent">{([["Bench", props.adapt.bench], ["Squat", props.adapt.squat], ["Deadlift", props.adapt.dead], ["Run", props.adapt.run]] as const).map(([l, v]) => <li key={l}><span>{l}</span><span>{v.toFixed(3)}</span></li>)}</ul>
            <button type="button" class="k-btn" onClick={() => a.resetAdaptation()}>Reset to 1.000</button>
          </> : null}
          {open === "lifts" || open === "body" ? <button type="button" class="k-btn k-btn-main" onClick={save}>Save</button> : open === "tuning" ? null : <button type="button" class="k-btn k-btn-main" onClick={close}>Done</button>}
        </Sheet>
      ) : null}
    </div>
  );
}

export { ProfileSettings };

/** Mount the profile-settings form into a container (called from ui.js). */
export function mountProfileSettings(container: Element, props: ProfileSettingsProps): void {
  render(<ProfileSettings {...props} />, container as unknown as import("preact").ContainerNode);
}
