import { spacedDays } from "./profiles";
import { describe, expect, it } from "vitest";
import {
  PROFILES, PRIMARY, PATTERN, WANTS, buildSession, defaultConfig, deloadWeeks, doubleProgression, firstFiveK, isHardRun, isHeavyLegs,
  longRunMiles, matchProfile, mockTestWeeks, normalizeConfig, parseSlot, planWeeks, profileById, profileForLegacyPlan, weekInfo, weekSlots,
} from "./profiles";
import type { BuildInputs, BuiltSession, ProfileConfig, ProfileId } from "./profiles";
import { paceZonesFromBenchmark } from "./running";
import { canDo, equipmentSet } from "./equipment";

const zones = paceZonesFromBenchmark({ kind: "fivek", value: 1650 });
const inp = (o: Partial<BuildInputs> = {}): BuildInputs => ({ equip: "gym", max: { bench: 185, squat: 245, dead: 315 }, zones, ...o });
const cfg = (id: ProfileId, o: Partial<ProfileConfig> = {}): ProfileConfig => normalizeConfig({ ...defaultConfig(id), ...o, id }) as ProfileConfig;
const week = (c: ProfileConfig, w: number, i = inp()): BuiltSession[] => weekSlots(c).map((_, k) => buildSession(c, k, w, i));
const eids = (ss: BuiltSession[]): string[] => ss.flatMap((s) => s.exs.map((e) => e.eid));
const LIFT: ProfileId[] = ["first_steps", "healthy_start", "lean_strong", "three_day_muscle", "muscle_45", "glutes_back", "thirty_minute", "strength_34", "serious_strength", "meet_prep"];

/** Every profile × day count × shortest/longest session. */
const variants = PROFILES.flatMap((p) => {
  const out: ProfileConfig[] = [];
  for (let d = p.days[0]; d <= p.days[1]; d++) for (const m of p.minutes) for (const k of p.asks.includes("test_type") ? (["military", "fire", "police_job", "police_norms"] as const) : (["military"] as const))
    out.push(cfg(p.id, { days: d, minutes: m, test: k }));
  return out;
});
const tag = (c: ProfileConfig): string => `${c.id} ${c.days}d ${c.minutes}m ${c.test}`;

describe("every profile, every week", () => {
  for (const equip of ["gym", "home", ["bodyweight"], ["exact", "barbell"], ["exact", "kettlebell"], ["exact", "bands", "pullup_bar"], ["exact", "dumbbell", "bench"], ["barbell", "bench", "dumbbell"]] as BuildInputs["equip"][])
    it(`builds real sessions with ${JSON.stringify(equip)}`, () => {
      const set = equipmentSet(equip);
      for (const c of variants) for (let w = 1; w <= c.weeks + 1; w++) for (const s of week(c, w, inp({ equip }))) {
        const at = `${tag(c)} w${w} ${s.focus}`;
        expect(s.exs.length, at).toBeGreaterThan(0);
        expect(new Set(s.exs.map((e) => e.eid)).size, at + " repeats").toBe(s.exs.length);
        for (const e of s.exs) {
          expect(canDo(e.eid, set), `${at} ${e.eid}`).toBe(true);
          expect(Number.isFinite(e.sets) && e.sets >= 1 && Number.isFinite(e.reps) && e.reps >= 1 && Number.isFinite(e.target) && e.target >= 0, `${at} ${e.eid} ${JSON.stringify(e)}`).toBe(true);
          expect(e.reason, at).not.toMatch(/NaN|undefined/);
        }
      }
    });

  it("fits the minutes the user chose", () => {
    const over: string[] = [];
    for (const c of variants) for (let w = 1; w <= c.weeks; w++) for (const s of week(c, w)) {
      if (c.id === "half_marathon" && /Long Run|Race/.test(s.focus)) continue;
      if (c.id === "first_5k" && /Longer|First 5K/.test(s.focus)) continue;
      if (s.kind === "test" || /Test/.test(s.focus)) continue;
      if (s.minutes > c.minutes + 3) over.push(`${tag(c)} w${w} ${s.focus}: ${s.minutes}`);
    }
    expect(over).toEqual([]);
  });

  it("changes when the session length changes", () => {
    for (const id of ["lean_strong", "three_day_muscle", "muscle_45", "strength_34", "lift_run"] as ProfileId[]) {
      const [lo, hi] = profileById(id)!.minutes;
      const sets = (m: number): number => week(cfg(id, { minutes: m }), 2).flatMap((s) => s.exs).reduce((t, e) => t + e.sets, 0);
      expect(sets(hi), id).toBeGreaterThan(sets(lo));
    }
  });

  it("covers every movement in each lifting week", () => {
    for (const c of variants.filter((v) => LIFT.includes(v.id))) for (let w = 1; w <= c.weeks; w++) {
      if (weekInfo(c, w).kind !== "build") continue;
      const got = new Set(eids(week(c, w)).map((e) => PATTERN[e]));
      for (const p of ["squat", "hinge", "hpush", "hpull", "vpull", "core"]) expect(got.has(p), `${tag(c)} w${w} missing ${p}`).toBe(true);
    }
  });

  it("never prescribes burpees or an unasked finisher", () => {
    for (const c of variants) for (let w = 1; w <= c.weeks; w++) for (const s of week(c, w)) {
      expect(s.exs.some((e) => e.eid === "burpee" || e.eid === "shadow")).toBe(false);
      if (c.id !== "glutes_back") expect(s.finisher).toBe("");
    }
  });
});

describe("what each profile promises", () => {
  it("running plans contain runs, for everyone", () => {
    for (const c of variants.filter((v) => ["first_5k", "faster_5k", "half_marathon", "lift_run"].includes(v.id))) for (let w = 1; w <= c.weeks; w++)
      expect(week(c, w).flatMap((s) => s.exs).some((e) => e.runType), `${tag(c)} w${w}`).toBe(true);
  });
  it("Healthy Start never runs", () => {
    const c = cfg("healthy_start");
    for (let w = 1; w <= 8; w++) expect(week(c, w).flatMap((s) => s.exs).some((e) => e.runType)).toBe(false);
  });
  it("the firefighter test has no running", () => {
    for (const d of [4, 5]) { const c = cfg("fitness_test", { test: "fire", days: d }); for (let w = 1; w <= 12; w++) expect(week(c, w).flatMap((s) => s.exs).some((e) => e.runType)).toBe(false); }
  });
  it("First 5K is never timed or fast", () => {
    for (const L of [0, 1, 2.5]) { const c = cfg("first_5k", { longestRun: L }); for (let w = 1; w <= c.weeks; w++) for (const s of week(c, w)) { expect(isHardRun(s.exs)).toBe(false); expect(s.exs.some((e) => e.isBenchmark)).toBe(false); } }
  });
  it("strength plans squat, bench and deadlift", () => {
    for (const c of variants.filter((v) => ["strength_34", "serious_strength", "meet_prep"].includes(v.id))) for (let w = 1; w <= c.weeks; w++) {
      const e = new Set(eids(week(c, w)));
      expect(e.has("squat") && (e.has("bench") || e.has("paused_bench")), `${tag(c)} w${w}`).toBe(true);
      if (weekInfo(c, w).kind !== "test") expect(e.has("deadlift"), `${tag(c)} w${w}`).toBe(true);
    }
  });
  it("Three-Day Muscle gives each muscle enough sets, evenly", () => {
    const c = cfg("three_day_muscle", { minutes: 75 }), n: Record<string, number> = {};
    for (const s of week(c, 2)) for (const e of s.exs) for (const m of PRIMARY[e.eid] || []) n[m] = (n[m] || 0) + e.sets;
    for (const m of ["chest", "back", "quads"]) { expect(n[m], m).toBeGreaterThanOrEqual(10); expect(n[m], m).toBeLessThanOrEqual(20); }
    expect(n.hams).toBeGreaterThanOrEqual(8); expect(n.calves).toBeGreaterThanOrEqual(6);
  });
  it("Glutes & Back trains thrusts, hip abduction and back every day", () => {
    for (const s of week(cfg("glutes_back"), 3)) {
      const e = s.exs.map((x) => x.eid);
      expect(e.includes("hip_abduction"), s.focus).toBe(true);
      expect(e.some((x) => x.includes("thrust")), s.focus).toBe(true);
      expect(e.some((x) => (PRIMARY[x] || []).includes("back")), s.focus).toBe(true);
    }
  });
  it("30-Minute Lifter stays under 30 and works in pairs", () => {
    for (let w = 1; w <= 8; w++) for (const s of week(cfg("thirty_minute", { minutes: 29 }), w)) { expect(s.minutes).toBeLessThan(30); expect(s.exs.filter((e) => e.pair).length).toBeGreaterThanOrEqual(4); }
  });
  it("focus adds sets and removes nothing", () => {
    for (const id of ["three_day_muscle", "muscle_45"] as ProfileId[]) {
      const count = (f: "none" | "glutes"): number => week(cfg(id, { focus: f, minutes: 75 }), 2).flatMap((s) => s.exs).filter((e) => (PRIMARY[e.eid] || []).includes("glutes")).reduce((t, e) => t + e.sets, 0);
      expect(count("glutes"), id).toBeGreaterThan(count("none"));
      const main = (f: "none" | "glutes"): string[] => week(cfg(id, { focus: f, minutes: 75 }), 2).map((s) => s.exs[0].eid);
      expect(main("glutes")).toEqual(main("none"));
    }
  });
});

describe("block shape", () => {
  it("lighter weeks do less work", () => {
    for (const c of variants) for (const w of deloadWeeks(c.id, c.weeks)) {
      if (w < 2 || !LIFT.includes(c.id)) continue;
      const sets = (x: number): number => week(c, x).flatMap((s) => s.exs).reduce((t, e) => t + e.sets, 0);
      expect(sets(w), `${tag(c)} w${w}`).toBeLessThan(sets(w - 1));
    }
  });
  it("matches the review: 5 and 10, 6 and 12, 6 then taper", () => {
    expect(deloadWeeks("serious_strength", 13)).toEqual([5, 10]);
    expect(deloadWeeks("three_day_muscle", 12)).toEqual([6, 12]);
    expect(deloadWeeks("meet_prep", 13)).toEqual([6]);
    expect(weekInfo(cfg("meet_prep"), 12).kind).toBe("taper");
    expect(deloadWeeks("first_steps", 8)).toEqual([]);
    expect(mockTestWeeks(12)).toEqual([5, 9]);
  });
  it("beginners ease off only after two hard sessions", () => {
    const c = cfg("first_steps");
    const sets = (tired: boolean): number => week(c, 5, inp({ tired })).flatMap((s) => s.exs).reduce((t, e) => t + e.sets, 0);
    expect(sets(true)).toBeLessThan(sets(false));
  });
  it("keeps the last heavy deadlift, squat and bench apart in Meet Prep", () => {
    const c = cfg("meet_prep", { days: 5 });
    const heavy = (w: number, id: string): number[] => week(c, w).map((s, i) => (s.exs.some((e) => e.eid === id && e.target >= 0.85 * (id === "deadlift" ? 315 : 245)) ? i : -1)).filter((i) => i >= 0);
    expect(heavy(12, "deadlift")).toEqual([0]);
    expect(heavy(12, "squat")).toEqual([4]);
  });
  it("never puts heavy legs the day before a hard run", () => {
    for (const c of variants.filter((v) => ["lift_run", "half_marathon", "faster_5k", "fitness_test"].includes(v.id))) for (let w = 1; w <= c.weeks; w++) {
      const ss = week(c, w);
      for (let i = 1; i < ss.length; i++) if (isHardRun(ss[i].exs) && isHeavyLegs(ss[i - 1].exs) && ss[i].kind !== "test") throw new Error(`${tag(c)} w${w} day ${i + 1}`);
    }
  });
});

describe("running safety", () => {
  it("no run goes more than 10% past the last four weeks", () => {
    for (const id of ["faster_5k", "half_marathon", "lift_run", "fitness_test"] as ProfileId[]) for (const L of [1, 2, 3, 5, 8]) {
      const c = cfg(id, { longestRun: L });
      const hist = [Math.max(1, L)];
      for (let w = 1; w <= c.weeks; w++) {
        const mi = longRunMiles(c, w);
        expect(mi, `${id} from ${L} w${w}`).toBeLessThanOrEqual(1.1 * Math.max(...hist.slice(-4)) + 1e-9);
        for (const e of week(c, w).flatMap((s) => s.exs)) if (e.miles && !["race", "benchmark"].includes(e.runType || "")) expect(e.miles, `${id} from ${L} w${w} ${e.eid}`).toBeLessThanOrEqual(1.1 * Math.max(...hist.slice(-4)) + 1e-9);
        hist.push(mi);
      }
    }
  });
  it("restarts from what was really run", () => {
    const c = cfg("half_marathon", { longestRun: 8 });
    expect(longRunMiles(c, 7, { week: 7, miles: 4 })).toBeLessThanOrEqual(4.4);
    expect(longRunMiles(c, 7)).toBeGreaterThan(8);
  });
  it("builds a half marathon to 11 miles or more, and won't prescribe the race if it can't", () => {
    for (const L of [3, 5, 8]) { const w = planWeeks("half_marathon", { longestRun: L }).weeks; expect(longRunMiles(cfg("half_marathon", { longestRun: L, weeks: w }), w - 2), `from ${L}`).toBeGreaterThanOrEqual(10); }
    const short = cfg("half_marathon", { longestRun: 3, weeks: 13 });
    expect(week(short, 13).some((s) => s.focus === "Race Day")).toBe(false);
  });
  it("First 5K grows from 1.5 to 3.1 miles", () => {
    const c = cfg("first_5k", { longestRun: 1.5 });
    expect(firstFiveK(c, 1).total).toBe(1.5);
    expect(firstFiveK(c, c.weeks).total).toBe(3.1);
  });
  it("health flags and pregnancy remove hard efforts, tests and running", () => {
    for (const c of variants) for (let w = 1; w <= c.weeks; w++) {
      for (const s of week({ ...c, gentle: true }, w)) { expect(s.exs.some((e) => e.isBenchmark || e.runType === "race"), tag(c)).toBe(false); expect(isHardRun(s.exs), `${tag(c)} w${w} ${s.focus}`).toBe(false); }
      for (const s of week(c, w, inp({ lifeStage: "pregnancy" }))) expect(s.exs.some((e) => e.runType || e.eid === "box_jump")).toBe(false);
    }
  });
});

describe("double progression", () => {
  it("adds reps, then weight, and holds after a hard session", () => {
    const h = { weight: 100, minReps: 10, sets: 3, hard: false, easy: false };
    expect(doubleProgression(h, 50, 8, 12, true)).toMatchObject({ weight: 100, reps: 11 });
    expect(doubleProgression({ ...h, minReps: 12 }, 50, 8, 12, true)).toMatchObject({ weight: 105, reps: 8 });
    expect(doubleProgression({ ...h, minReps: 12, hard: true }, 50, 8, 12, true)).toMatchObject({ weight: 100, reps: 12 });
    expect(doubleProgression(null, 50, 8, 12, true)).toMatchObject({ weight: 50, reps: 8 });
  });
});

describe("choosing a profile", () => {
  const base = { days: 3, minutes: 60, experience: "regular" as const };
  it("never recommends lifting to a new runner", () => {
    for (const e of ["never", "some", "regular"] as const) for (const L of [0, 1, 2.9]) for (const d of [3, 4, 5, 6]) expect(matchProfile({ want: "run", experience: e, days: d, minutes: 45, longestRun: L }).id).toBe("first_5k");
  });
  it("starts people who have never lifted on a starter plan", () => {
    for (const w of WANTS) for (const pick of w.profiles) {
      const m = matchProfile({ ...base, want: w.id, pick, experience: "never", days: 5, longestRun: 6 });
      expect(["first_steps", "healthy_start", "first_5k", "faster_5k", "half_marathon", "lift_run", "fitness_test"], `${w.id}/${pick}`).toContain(m.id);
    }
  });
  it("offers 30-Minute Lifter to busy lifters", () => { expect(matchProfile({ ...base, want: "muscle", pick: "three_day_muscle", minutes: 30 }).id).toBe("thirty_minute"); });
  it("says why when days don't fit", () => {
    const m = matchProfile({ ...base, want: "strength", pick: "serious_strength", days: 3 });
    expect(m.id).toBe("strength_34"); expect(m.notes.join(" ")).toMatch(/needs 5 days/);
  });
  it("can reach every profile, with two alternatives", () => {
    const got = new Set<string>();
    for (const w of WANTS) for (const pick of [null, ...w.profiles]) for (const e of ["never", "some", "regular"] as const) for (const d of [3, 4, 5, 6]) for (const mins of [30, 60]) for (const L of [0, 5]) { const m = matchProfile({ want: w.id, pick, experience: e, days: d, minutes: mins, longestRun: L }); got.add(m.id); expect(m.alternatives.length).toBe(2); expect(m.alternatives).not.toContain(m.id); }
    expect([...got].sort()).toEqual(PROFILES.map((p) => p.id).sort());
  });
});

describe("settings and old plans", () => {
  it("round-trips slots and repairs bad values", () => {
    expect(parseSlot("glutes_back:2")).toEqual({ id: "glutes_back", index: 1 });
    expect(parseSlot("HL")).toBeNull();
    expect(normalizeConfig({ id: "nope" as ProfileId })).toBeNull();
    const c = normalizeConfig({ id: "strength_34", days: 9, minutes: NaN, weeks: 99, focus: "x" as never })!;
    expect([c.days, c.weeks, c.focus]).toEqual([4, 13, "none"]); expect(c.minutes).toBeGreaterThan(0);
  });
  it("maps all 128 old plans the way the review counts them", () => {
    const n: Record<string, number> = {};
    for (let i = 0; i < 128; i++) { const m = profileForLegacyPlan(i); n[m.id] = (n[m.id] || 0) + 1; }
    expect(n).toEqual({ first_steps: 17, healthy_start: 8, lean_strong: 8, three_day_muscle: 2, muscle_45: 8, glutes_back: 14, thirty_minute: 2, strength_34: 10, serious_strength: 7, meet_prep: 8, first_5k: 2, faster_5k: 21, half_marathon: 9, lift_run: 11, fitness_test: 1 });
  });
  it("times a block to an event", () => {
    expect(planWeeks("meet_prep", { startDate: "2027-01-04", eventDate: "2027-03-28" }).weeks).toBe(12);
    expect(planWeeks("meet_prep", { startDate: "2027-01-04", eventDate: "2027-01-20" }).note).toMatch(/only/);
  });
});

describe("spacedDays", () => {
  it("spreads sessions out and avoids three days in a row", () => {
    expect(spacedDays([1, 2, 3, 4, 5], 3)).toEqual([1, 3, 5]);
    expect(spacedDays([1, 2, 3, 4, 5], 4)).toEqual([1, 2, 4, 5]);
    expect(spacedDays([0, 2, 4, 6], 4)).toEqual([2, 4, 6, 0]); // Sunday last
    expect(spacedDays([1, 3], 3)).toEqual([1, 3]);
  });
});

describe("when only some maxes are known", () => {
  it("still gives every weighted exercise a weight", () => {
    for (const max of [{ bench: 0, squat: 185, dead: 0 }, { bench: 135, squat: 0, dead: 0 }, { bench: 0, squat: 0, dead: 225 }])
      for (const id of LIFT) for (const equip of ["gym", ["exact", "kettlebell", "dumbbell"]] as Array<BuildInputs["equip"]>)
        for (const s of week(cfg(id), 1, inp({ max, equip }))) for (const x of s.exs) if (/^lb/.test(x.unit)) expect(x.target, `${id} ${x.eid}`).toBeGreaterThan(0);
  });
  it("doesn't tell people to pick a weight for a bodyweight move", () => {
    expect(doubleProgression(null, 0, 8, 20, false).basis).not.toMatch(/weight/);
  });
});
