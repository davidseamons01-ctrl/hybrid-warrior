import { describe, expect, it } from "vitest";
import { findWorkouts, mergeWorkouts, readDate, readHealth, readNumber, sumBetween, withoutDoubles } from "./health";
import type { Pulse } from "./health";

const T0 = Date.parse("2026-12-28T18:00:00-07:00"), MIN = 60_000;
const day = (ms: number) => new Date(ms - 7 * 60 * MIN).toISOString().slice(0, 10);
const iso = (ms: number) => new Date(ms - 7 * 60 * MIN).toISOString().slice(0, 19) + "-07:00";
/** A pulse every `gap` seconds. */
const beats = (from: number, minutes: number, gap: number, bpm = 130): Pulse[] =>
  Array.from({ length: Math.floor((minutes * 60) / gap) + 1 }, (_, i) => ({ t: from + i * gap * 1000, v: bpm + (i % 3) }));
const copied = (hr: Pulse[], cal: number[][] = [], steps: Array<[number, number, number, string]> = []) => ["HYBRID HEALTH 1", "#now", iso(T0 + 90 * MIN),
  "#hr.start", ...hr.map((p) => iso(p.t)), "#hr.value", ...hr.map((p) => String(p.v)),
  "#cal.start", ...cal.map((c) => iso(c[0])), "#cal.end", ...cal.map((c) => iso(c[1])), "#cal.value", ...cal.map((c) => String(c[2])), "#cal.unit", ...cal.map(() => "kcal"), "#cal.source", ...cal.map(() => "Test’s Apple Watch"),
  "#steps.start", ...steps.map((c) => iso(c[0])), "#steps.end", ...steps.map((c) => iso(c[1])), "#steps.value", ...steps.map((c) => String(c[2])), "#steps.source", ...steps.map((c) => c[3])].join("\n");

describe("reading what the Shortcut copied", () => {
  it("reads every date style a phone may use", () => {
    expect(readDate("2026-12-28T18:00:05-07:00")).toBe(T0 + 5000);
    expect(readDate("2026-12-28T18:00:05-0700")).toBe(T0 + 5000);
    expect(readDate("Dec 28, 2026 at 6:00\u202fPM")).toBe(new Date(2026, 11, 28, 18).getTime());
    expect(readDate("nonsense")).toBeNaN();
  });
  it("reads numbers written the US and the European way", () => {
    expect([readNumber("1,008.1"), readNumber("7,25"), readNumber("1.008,5"), readNumber("12,345"), readNumber("72 count/min")]).toEqual([1008.1, 7.25, 1008.5, 12345, 72]);
    expect(readNumber("")).toBeNaN();
  });
  it("refuses other text", () => { for (const x of ["", "hello", "8420"]) expect(readHealth(x)).toBeNull(); });
  it("keeps what came before when the Shortcut stopped early", () => {
    const h = readHealth(copied(beats(T0, 30, 5)).split("\n#cal.start")[0])!;
    expect(h.hr).toHaveLength(361);
    expect(h.missing).toEqual(["cal", "steps"]);
  });
  it("drops a list whose columns don't line up", () => {
    const h = readHealth(copied(beats(T0, 6, 5)).replace("#hr.value\n130\n", "#hr.value\n"))!;
    expect([h.hr.length, h.missing.includes("hr")]).toEqual([0, true]);
  });
  it("turns kilojoules and beats per second into the usual units", () => {
    const h = readHealth(copied([{ t: T0, v: 2 }], [[T0, T0 + MIN, 41.84]]).replace("#cal.unit\nkcal", "#cal.unit\nkJ"))!;
    expect([h.hr[0].v, Math.round(h.cal[0].v)]).toEqual([120, 10]);
  });
});

describe("steps from two devices", () => {
  it("counts the watch, and the phone only when the watch has nothing", () => {
    const at = (m: number) => T0 + m * MIN;
    const kept = withoutDoubles([{ s: at(0), e: at(10), v: 900, src: "iPhone" }, { s: at(1), e: at(9), v: 1000, src: "My Apple Watch" }, { s: at(30), e: at(35), v: 200, src: "iPhone" }]);
    expect(kept.reduce((t, r) => t + r.v, 0)).toBe(1200);
  });
  it("still counts once when both devices have unusual names", () => {
    const rows = [{ s: T0, e: T0 + 10 * MIN, v: 1000, src: "Bolt" }, { s: T0 + MIN, e: T0 + 9 * MIN, v: 900, src: "Dave" }, { s: T0 + 20 * MIN, e: T0 + 21 * MIN, v: 50, src: "Dave" }];
    expect(withoutDoubles(rows).reduce((t, r) => t + r.v, 0)).toBe(1050);
  });
  it("keeps back-to-back records", () => {
    const rows = Array.from({ length: 50 }, (_, i) => ({ s: T0 + i * MIN, e: T0 + (i + 1) * MIN, v: 1, src: i % 2 ? "Watch" : "iPhone" }));
    expect(withoutDoubles(rows)).toHaveLength(50);
  });
  it("splits a record that crosses midnight", () => expect(sumBetween([{ s: T0, e: T0 + 10 * MIN, v: 100, src: "" }], T0 + 5 * MIN, T0 + 60 * MIN)).toBe(50));
});

describe("finding workouts", () => {
  const rest = beats(T0 - 300 * MIN, 299, 300, 70), after = beats(T0 + 60 * MIN, 25, 300, 80);
  it("finds the workout among all-day readings", () => {
    const h = readHealth(copied([...rest, ...beats(T0, 45, 5), ...after], Array.from({ length: 60 }, (_, i) => [T0 + i * MIN, T0 + (i + 1) * MIN, 8])))!;
    const w = findWorkouts(h, day);
    expect(w).toHaveLength(1);
    expect(w[0]).toMatchObject({ date: "2026-12-28", min: 45, avg: 131, max: 132, cal: 360 });
  });
  it("joins a workout with a short pause, and keeps two workouts apart", () => {
    const h = (hr: Pulse[]) => readHealth(copied(hr))!;
    expect(findWorkouts(h([...beats(T0, 20, 5), ...beats(T0 + 23 * MIN, 20, 5)]), day)).toHaveLength(1);
    expect(findWorkouts(h([...beats(T0 - 120 * MIN, 20, 5), ...beats(T0, 20, 5)]), day)).toHaveLength(2);
  });
  it("ignores a one-minute breathing session and a quiet day", () => expect(findWorkouts(readHealth(copied([...rest, ...beats(T0, 1, 5)]))!, day)).toEqual([]));
  it("falls back to when sets were logged", () => {
    const h = readHealth(copied(beats(T0, 60, 300, 100)))!;
    expect(findWorkouts(h, day, { "2026-12-28": [T0, T0 + 20 * MIN, T0 + 40 * MIN] })[0]).toMatchObject({ rough: true, min: 40 });
    expect(findWorkouts(h, day, { "2026-12-28": [T0] })).toEqual([]);
  });
  it("reading the same workout twice keeps one, in full", () => {
    const [full] = findWorkouts(readHealth(copied(beats(T0, 45, 5)))!, day), [cut] = findWorkouts(readHealth(copied(beats(T0 + 20 * MIN, 25, 5)))!, day);
    expect(mergeWorkouts([full], [cut])).toEqual([full]);
    expect(mergeWorkouts([cut], [full])).toEqual([full]);
    expect(mergeWorkouts([{ ...full, rough: true, min: 99 }], [full])).toEqual([full]);
  });
});
