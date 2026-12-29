import { describe, expect, it } from "vitest";
import { barLadder, GYM_BAR, KG_TO_LB, loadBar, type PlateSetup } from "./plates";

const kit = (barLb: number, plateUnit: "lb" | "kg", o: Record<string, number>): PlateSetup => ({ barLb, plateUnit, plates: Object.entries(o).map(([w, pairs]) => ({ w: Number(w), pairs })) });
const text = (l: { plates: Array<{ w: number; n: number }> }) => l.plates.map((p) => `${p.n}x${p.w}`).join("+");
const home = kit(28.5, "kg", { 20: 2, 15: 2, 10: 2, 5: 2, 2.5: 2 });
const side = (kg: number, bar = 28.5) => bar + 2 * kg * KG_TO_LB;

describe("loading the bar", () => {
  it("uses two 20s, not two 15s and a 10", () => {
    expect(text(loadBar(side(40), home))).toBe("2x20");
    expect(text(loadBar(side(20), home))).toBe("1x20");
    expect(text(loadBar(side(37.5), home))).toBe("1x20+1x15+1x2.5");
  });
  it("prefers the heavier plates when the count is the same", () => expect(text(loadBar(side(50), home))).toBe("2x20+1x10"));

  it("never uses more plates than needed, for any weight each set can make", () => {
    const sets = [home, kit(45, "kg", { 25: 2, 20: 3, 15: 2, 10: 3, 5: 2, 2.5: 2, 1.25: 1 }), kit(45, "lb", { 45: 3, 35: 2, 25: 2, 10: 3, 5: 2, 2.5: 1 }), GYM_BAR.kg, GYM_BAR.lb];
    for (const s of sets) {
      const fewest = new Map<number, number>([[0, 0]]);
      for (const p of s.plates) for (const [sum, n] of [...fewest]) for (let k = 1; k <= p.pairs; k++) {
        const key = sum + k * p.w * 100;
        fewest.set(key, Math.min(fewest.get(key) ?? Infinity, n + k));
      }
      const ladder = barLadder(s);
      expect(ladder.length).toBe(fewest.size);
      for (const t of ladder) {
        const l = loadBar(t, s), sum = l.plates.reduce((a, p) => a + p.w * p.n * 100, 0);
        expect(l.totalLb).toBe(t);
        expect(l.exact).toBe(true);
        expect(l.plates.reduce((a, p) => a + p.n, 0)).toBe(fewest.get(sum));
        for (const p of l.plates) expect(p.n).toBeLessThanOrEqual((s.plates.find((x) => x.w === p.w) as { pairs: number }).pairs);
      }
    }
  });
  it("says when the weight can't be made, and gives the closest", () => {
    const l = loadBar(137, GYM_BAR.lb);
    expect([text(l), l.totalLb, l.exact]).toEqual(["1x45", 135, false]);
  });
  it("starts at the empty bar and respects the bar's limit", () => {
    expect(loadBar(10, home).plates).toEqual([]);
    expect(Math.max(...barLadder({ ...home, capLb: 150 }))).toBeLessThanOrEqual(150);
    expect(barLadder({ ...home, plates: [] })).toEqual([28.5]);
  });
});
