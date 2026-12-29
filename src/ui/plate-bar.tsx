// One side of the bar, drawn the way it should look when it's loaded: heaviest
// plate against the collar. The words underneath say the same thing.
import type { PlateLoad } from "../core/plates";

const HEIGHT: Record<string, number> = { kg25: 100, kg20: 100, kg15: 88, kg10: 74, kg5: 58, "kg2.5": 46, "kg1.25": 38, lb45: 100, lb35: 88, lb25: 76, lb10: 58, lb5: 46, "lb2.5": 38 };

/** "2 × 20 + 5 kg" */
export const plateText = (l: PlateLoad): string => (l.plates.length ? `${l.plates.map((p) => (p.n > 1 ? `${p.n} × ${p.w}` : String(p.w))).join(" + ")} ${l.unit}` : "Empty bar");

export function PlateBar(p: { load: PlateLoad; format: (lb: number) => string; small?: boolean }) {
  const { load } = p, each = load.plates.flatMap((x) => Array.from({ length: x.n }, () => x.w));
  return (
    <div class={`plate-bar ${p.small ? "plate-bar-sm" : ""}`}>
      <div class="plate-draw" aria-hidden="true">
        <span class="plate-shaft" /><span class="plate-collar" />
        {each.map((w, i) => <i key={i} style={`height:${HEIGHT[load.unit + w] || 60}%`}>{w}</i>)}
        <span class="plate-sleeve" />
      </div>
      <p class="plate-words"><b>{load.plates.length ? `${plateText(load)} each side` : "Empty bar"}</b> <span>{load.exact ? `${p.format(load.barLb)} bar` : `Closest you can load: ${p.format(load.totalLb)}`}</span></p>
    </div>
  );
}
