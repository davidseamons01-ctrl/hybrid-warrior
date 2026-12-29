// Which plates go on each side of the bar. Sums are kept in whole hundredths of
// the unit stamped on the plates, so 2×10 kg and 1×20 kg are the same load and
// the one with fewer plates always wins. (Adding rounded pounds made them differ
// by 0.01 lb, and the longer stack could win.)
export const KG_TO_LB = 2.2046226;
export type PlateUnit = "lb" | "kg";
export interface PlateSetup { barLb: number; plateUnit: PlateUnit; plates: Array<{ w: number; pairs: number }>; capLb?: number }
export interface PlateLoad {
  plates: Array<{ w: number; n: number }>; // each side, heaviest first
  unit: PlateUnit;
  barLb: number;
  totalLb: number;   // what the bar weighs loaded like this
  exact: boolean;    // false when the asked-for weight can't be made
}

interface Stack { count: number; n: number[] }

/** Fewest plates; between equals, the one with more of the heavier plates. */
const simpler = (a: Stack, b: Stack): boolean => {
  if (a.count !== b.count) return a.count < b.count;
  for (let i = 0; i < a.n.length; i++) if (a.n[i] !== b.n[i]) return a.n[i] > b.n[i];
  return false;
};

function stacks(s: PlateSetup): { sizes: number[]; best: Map<number, Stack> } {
  const own = s.plates.map((p) => ({ u: Math.round(Number(p.w) * 100) || 0, pairs: Math.max(0, Math.floor(Number(p.pairs) || 0)) }))
    .filter((p) => p.u > 0 && p.pairs > 0).sort((a, b) => b.u - a.u);
  const best = new Map<number, Stack>([[0, { count: 0, n: own.map(() => 0) }]]);
  own.forEach((p, i) => {
    for (const [sum, st] of [...best]) {
      for (let k = 1; k <= p.pairs; k++) {
        const n = st.n.slice(); n[i] = k;
        const next = { count: st.count + k, n }, cur = best.get(sum + k * p.u);
        if (!cur || simpler(next, cur)) best.set(sum + k * p.u, next);
      }
    }
  });
  return { sizes: own.map((p) => p.u / 100), best };
}

const barOf = (s: PlateSetup) => Number(s.barLb) || 45;
const totalOf = (s: PlateSetup, side: number) => barOf(s) + 2 * (side / 100) * (s.plateUnit === "kg" ? KG_TO_LB : 1);
const fits = (s: PlateSetup, total: number) => !(Number(s.capLb) > 0) || total <= Number(s.capLb) + 1e-6;
const tenth = (x: number) => Math.round(x * 10) / 10;

/** The closest weight this bar can make, with the fewest plates. Ties go to the lighter one. */
export function loadBar(targetLb: number, s: PlateSetup): PlateLoad {
  const { sizes, best } = stacks(s);
  let pick = 0, off = Infinity;
  for (const side of [...best.keys()].sort((a, b) => a - b)) {
    const t = totalOf(s, side), d = Math.abs(t - targetLb);
    if (fits(s, t) && d < off - 1e-6) { off = d; pick = side; }
  }
  const n = (best.get(pick) as Stack).n, totalLb = tenth(totalOf(s, pick));
  return { plates: sizes.map((w, i) => ({ w, n: n[i] })).filter((p) => p.n > 0), unit: s.plateUnit, barLb: barOf(s), totalLb, exact: Math.abs(totalLb - targetLb) <= 0.35 };
}

/** Every weight this bar can make, lightest first. */
export function barLadder(s: PlateSetup): number[] {
  return [...stacks(s).best.keys()].sort((a, b) => a - b).map((side) => totalOf(s, side)).filter((t) => fits(s, t)).map(tenth);
}

/** A normal gym's bar and plates. */
export const GYM_BAR: Record<PlateUnit, PlateSetup> = {
  lb: { barLb: 45, plateUnit: "lb", plates: [{ w: 45, pairs: 9 }, { w: 35, pairs: 1 }, { w: 25, pairs: 1 }, { w: 10, pairs: 2 }, { w: 5, pairs: 1 }, { w: 2.5, pairs: 1 }] },
  kg: { barLb: 20 * KG_TO_LB, plateUnit: "kg", plates: [{ w: 25, pairs: 8 }, { w: 20, pairs: 1 }, { w: 15, pairs: 1 }, { w: 10, pairs: 1 }, { w: 5, pairs: 1 }, { w: 2.5, pairs: 1 }, { w: 1.25, pairs: 1 }] },
};
