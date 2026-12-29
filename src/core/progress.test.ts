import { describe, it, expect } from "vitest";
import { liftTrend, trendOf, forecast, runWeeks, trainingWeeks, longestWeekRun, progressAnswer, type TrendPoint } from "./progress";
import { addDaysIso } from "./schedule";
import type { LiftLog } from "./types";

const today = "2026-03-02";
const line = (from: number, perWeek: number, weeks: number): TrendPoint[] => Array.from({ length: weeks + 1 }, (_, i) => ({ date: addDaysIso(today, -(weeks - i) * 7), value: from + perWeek * i }));
const log = (o: Partial<LiftLog>): LiftLog => ({ id: "x", exercise: "Squat", date: today, aW: 100, aR: 5, aS: 1, ...o } as LiftLog);

describe("trends and forecasts", () => {
  it("finds a steady gain and dates the goal", () => {
    const t = trendOf(line(200, 5, 6), today);
    expect(t.perWeek).toBeCloseTo(5); expect(t).toMatchObject({ now: 230, pct: 15, weeks: 6 });
    expect(forecast(t, 250, today)).toEqual({ state: "date", weeks: 4, date: "2026-03-30" });
  });
  it("won't guess from two sessions or from three days", () => {
    expect(trendOf(line(200, 5, 1), today)).toMatchObject({ perWeek: null, need: 1 });
    expect(trendOf([0, 1, 2].map((d) => ({ date: addDaysIso(today, -d), value: 200 + d })).reverse(), today).perWeek).toBeNull();
  });
  it("gives no date when flat, going backwards or years away", () => {
    expect(forecast(trendOf(line(200, 0, 6), today), 250, today).state).toBe("flat");
    expect(forecast(trendOf(line(230, -3, 6), today), 250, today).state).toBe("away");
    expect(forecast(trendOf(line(200, 1, 6), today), 400, today).state).toBe("far");
  });
  it("handles goals that go down, like weight or a 5K time", () => {
    const t = trendOf(line(1600, -10, 6), today);
    expect(forecast({ ...t, now: 1540 }, 1500, today, true)).toMatchObject({ state: "date", weeks: 4 });
    expect(forecast({ ...t, now: 1490 }, 1500, today, true).state).toBe("reached");
  });
  it("uses the best set of the day", () => {
    expect(liftTrend([log({ aW: 100 }), log({ aW: 120 }), log({ exercise: "Row", aW: 900 })], ["Squat"])).toEqual([{ date: today, value: 140 }]);
  });
});

describe("weeks", () => {
  it("adds up miles, and leaves intervals and mis-saved paces out of easy pace", () => {
    const w = runWeeks([log({ exercise: "Run", aW: 600, aDist: 3 }), log({ exercise: "Run", aW: 480, aDist: 2, runType: "interval" }), log({ exercise: "Run", aW: 125, aDist: 1 })], (n) => n === "Run", (l) => Number(l.aDist) || 0, today, 2);
    expect(w).toEqual([{ week: "2026-02-23", miles: 0, pace: 0 }, { week: "2026-03-02", miles: 6, pace: 600 }]);
  });
  it("counts training days, not sets, and weeks in a row", () => {
    const logs = [log({}), log({}), log({ date: "2026-02-24" }), log({ date: "2026-02-27" }), log({ date: "2026-02-02" })];
    expect(trainingWeeks(logs, today, 2).map((x) => x.days)).toEqual([2, 1]);
    expect(longestWeekRun(logs)).toBe(2);
  });
});

describe("the answer", () => {
  const up = { name: "Squat", trend: trendOf(line(200, 5, 6), today) }, down = { name: "Bench", trend: trendOf(line(200, -4, 6), today) };
  it("says yes, and names what is slipping", () => { const a = progressAnswer([up, down], 20); expect(a.text).toBe("Yes. Squat is up 15% in 6 weeks."); expect(a.detail).toContain("Bench is down"); });
  it("is honest when it's going down", () => expect(progressAnswer([down], 20).tone).toBe("down"));
  it("says how much more it needs", () => expect(progressAnswer([{ name: "Squat", trend: trendOf(line(200, 5, 1), today) }], 2).detail).toContain("1 more session"));
  it("calls a lower pace faster", () => expect(progressAnswer([{ name: "Easy pace", trend: trendOf(line(600, -5, 6), today), lowerIsBetter: true }], 9).text).toContain("5% faster"));
});
