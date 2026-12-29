// "Where do you train?" and the list of what's at home. The list decides every
// home workout, so it also shows what today's session becomes with it.
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet } from "./kit";

export interface HomeKit { have: string[]; db: number; kb: number }            // heaviest single weights, lb; 0 = no limit
export interface BarSetup { barLb: number; unit: "lb" | "kg"; pairs: Record<"lb" | "kg", Record<string, number>>; capLb: number }
export interface HomeKitProps {
  ask: boolean;                 // start with "gym or home?"
  saved: HomeKit | null;
  guess: HomeKit | null;        // a starting point from older settings, for the person to correct
  bar: BarSetup;
  metric: boolean;
  saveLabel: string;
  sizes: Record<"lb" | "kg", number[]>;
  preview: (kit: HomeKit, bar: BarSetup) => { title: string; items: string[]; loads: string };
  onGym: () => void;
  onHome: (kit: HomeKit, bar: BarSetup) => void;
  onClose: () => void;
}

const GROUPS: ReadonlyArray<readonly [string, ReadonlyArray<readonly [string, string]>]> = [
  ["Weights", [["dumbbell", "Dumbbells"], ["kettlebell", "Kettlebell"], ["barbell", "Barbell and plates"], ["bands", "Resistance bands"]]],
  ["Stands and bars", [["bench", "Bench"], ["rack", "Squat rack or stands"], ["pullup_bar", "Pull-up bar"], ["dip_bars", "Dip bars"], ["box", "Sturdy jump box"]]],
  ["Machines and cardio", [["cable", "Cable machine"], ["machine", "Leg or chest machines"], ["treadmill", "Treadmill"], ["bike", "Exercise bike"], ["rower", "Rowing machine"], ["jump_rope", "Jump rope"], ["medball", "Medicine ball"]]],
];
export const KIT_NAMES: Record<string, string> = Object.fromEntries(GROUPS.flatMap((g) => g[1].map((x) => [x[0], x[1]])));
const KG = 2.2046226;

export function HomeKitSheet(p: HomeKitProps) {
  const [step, setStep] = useState(p.ask ? "ask" : "kit");
  const [kit, setKit] = useState<HomeKit>(p.saved || p.guess || { have: [], db: 0, kb: 0 }), [bar, setBar] = useState(p.bar);
  const show = (lb: number) => (lb > 0 ? String(Math.round((p.metric ? lb / KG : lb) * 10) / 10) : "");
  const read = (v: string) => { const n = Math.max(0, Number(v) || 0); return p.metric ? n * KG : n; };
  const unit = p.metric ? "kg" : "lb", has = (k: string) => kit.have.includes(k);
  const flip = (k: string) => setKit({ ...kit, have: has(k) ? kit.have.filter((x) => x !== k) : [...kit.have, k] });

  if (step === "ask") return (
    <Sheet title="Where are you training?" onClose={p.onClose}>
      <p class="k-sub">We'll remember. You can change it on Today.</p>
      <div class="hg-choice">
        <button type="button" class="hg-opt" data-act="gym" onClick={p.onGym}><span><span class="hg-opt-tt">At a gym</span><span class="hg-opt-ds">Use the plan as written</span></span></button>
        <button type="button" class="hg-opt" data-act="home" onClick={() => (p.saved ? p.onHome(p.saved, p.bar) : setStep("kit"))}><span><span class="hg-opt-tt">At home</span><span class="hg-opt-ds">{p.saved ? summary(p.saved) : "Tell us what you have and we'll fit the plan to it"}</span></span></button>
      </div>
      {p.saved ? <button type="button" class="link-btn" data-act="edit" onClick={() => setStep("kit")}>Change my home equipment</button> : null}
    </Sheet>
  );

  const v = p.preview(kit, bar);
  return (
    <Sheet title="What do you have at home?" onClose={p.onClose} full>
      <p class="k-sub">Tick only what you can use. Every home workout will stick to it, with a bodyweight version when nothing fits.</p>
      {GROUPS.map(([name, items]) => (
        <fieldset class="hk-group" key={name}><legend>{name}</legend>
          {items.map(([k, label]) => <label class="hk-item" key={k}><input type="checkbox" data-gear={k} checked={has(k)} onChange={() => flip(k)} /><span>{label}</span></label>)}
        </fieldset>
      ))}
      {has("dumbbell") || has("kettlebell") ? <div class="rec-fields">
        {has("dumbbell") ? <label class="k-field">Heaviest dumbbell, each ({unit})<input type="number" inputmode="decimal" min="0" data-max="db" placeholder="No limit" value={show(kit.db)} onChange={(e) => setKit({ ...kit, db: read((e.target as HTMLInputElement).value) })} /></label> : null}
        {has("kettlebell") ? <label class="k-field">Heaviest kettlebell ({unit})<input type="number" inputmode="decimal" min="0" data-max="kb" placeholder="No limit" value={show(kit.kb)} onChange={(e) => setKit({ ...kit, kb: read((e.target as HTMLInputElement).value) })} /></label> : null}
      </div> : null}
      {has("barbell") ? <fieldset class="hk-group"><legend>Your bar and plates</legend>
        <label class="k-field">Bar weight ({unit})<input type="number" inputmode="decimal" min="0" step="0.5" value={show(bar.barLb)} onChange={(e) => setBar({ ...bar, barLb: read((e.target as HTMLInputElement).value) })} /></label>
        <div class="k-seg" role="radiogroup" aria-label="Plates marked in">{(["lb", "kg"] as const).map((u) => <button key={u} type="button" role="radio" aria-checked={bar.unit === u} class={bar.unit === u ? "on" : ""} onClick={() => setBar({ ...bar, unit: u })}>Plates in {u}</button>)}</div>
        {p.sizes[bar.unit].map((w) => { const n = bar.pairs[bar.unit][w] || 0, set = (x: number) => setBar({ ...bar, pairs: { ...bar.pairs, [bar.unit]: { ...bar.pairs[bar.unit], [w]: Math.max(0, Math.min(6, x)) } } });
          return <div class="hg-plate-row" key={w}><div class="hg-plate-name">{w} {bar.unit}<span>{n === 1 ? "1 pair" : `${n} pairs`}</span></div><div class="hg-stepper"><button type="button" aria-label={`Fewer ${w} ${bar.unit} pairs`} onClick={() => set(n - 1)}>−</button><button type="button" aria-label={`More ${w} ${bar.unit} pairs`} onClick={() => set(n + 1)}>+</button></div></div>; })}
        <p class="k-sub" role="status">{v.loads}</p>
      </fieldset> : null}
      {v.items.length ? <div class="hg-preview" role="status"><b>{v.title}</b><ul>{v.items.map((x) => <li key={x}>{x}</li>)}</ul></div> : null}
      <button type="button" class="k-btn k-btn-main hk-save" onClick={() => p.onHome(kit, bar)}>{p.saveLabel}</button>
    </Sheet>
  );
}

/** "Dumbbells, bench and bands" */
function summary(kit: HomeKit | null): string {
  if (!kit) return "Not set";
  const n = kit.have.map((k) => KIT_NAMES[k]).filter(Boolean).map((x, i) => (i ? x.toLowerCase() : x));
  if (!n.length) return "Bodyweight only";
  return n.length > 3 ? `${n.slice(0, 2).join(", ")} and ${n.length - 2} more` : n.length === 1 ? n[0] : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}
export { summary as homeKitSummary };
export function mountHomeKit(c: Element, p: HomeKitProps): void { render(<HomeKitSheet {...p} />, c as unknown as import("preact").ContainerNode); }
