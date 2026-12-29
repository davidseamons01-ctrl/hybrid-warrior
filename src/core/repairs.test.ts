import { describe, it, expect } from "vitest";
import { findRepairs, repairedRep } from "./repairs";
import type { LiftLog } from "./types";
const log = (x: Record<string, unknown>) => ({ aS: 1, aR: 1, aW: 0, ...x }) as unknown as LiftLog;
const T = "2026-03-10", at = (d: string) => new Date(d + "T18:00:00").getTime();

describe("findRepairs", () => {
  it("spots 400 m times saved as mile paces and groups them by day", () => {
    const r = findRepairs([log({ id: "a", date: "2026-03-01", exercise: "Interval Run", aW: 125 }), log({ id: "b", date: "2026-03-01", exercise: "Interval Run", aW: 120 })], T);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ kind: "pace", ids: ["a", "b"], to: [500, 480] });
    expect(repairedRep(125, 0.25)).toEqual({ aW: 500, aR: 2.08, aDist: 0.25 });
  });
  it("halves for 800s", () => expect(findRepairs([log({ id: "a", date: T, exercise: "800m Repeats", aW: 200 })], T)[0]).toMatchObject({ to: [400] }));
  it("leaves good entries alone", () => expect(findRepairs([
    log({ id: "a", date: T, exercise: "Interval Run", aW: 480 }), log({ id: "b", date: T, exercise: "Interval Run", aW: 125, aDist: 0.5 }),
    log({ id: "c", date: T, exercise: "Back Squat", aW: 125 }), log({ id: `log_${at("2026-03-10")}_x`, date: "2026-03-08", exercise: "Back Squat", aW: 125 }),
  ], T)).toEqual([]));
  it("moves sets saved ahead of time to the day they were saved, or today", () => {
    const r = findRepairs([log({ id: `log_${at("2026-03-04")}_x`, date: "2026-03-06", exercise: "Back Squat" }), log({ id: "u", date: "2026-03-14", exercise: "Back Squat" })], T);
    expect(r.map((x) => [x.date, x.kind === "date" && x.to])).toEqual([["2026-03-14", T], ["2026-03-06", "2026-03-04"]]);
  });
  it("forgets what you said is right", () => expect(findRepairs([log({ id: "a", date: T, exercise: "Interval Run", aW: 125 })], T, ["a"])).toEqual([]));
});
