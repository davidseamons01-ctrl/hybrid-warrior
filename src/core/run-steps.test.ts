import { describe, it, expect } from "vitest";
import { paceZonesFromBenchmark } from "./running";
import { runPlanFor, runOutline, startClock, advanceClock, pauseClock, resumeClock, endStep, stopClock, clockReading, isRunOver, runResult, plausiblePace } from "./run-steps";

const z = paceZonesFromBenchmark({ kind: "fivek", value: 1500 });
const six = runPlanFor({ eid: "intervals", runType: "intervals", sets: 6, reps: 1, target: Math.round(z.interval / 4), miles: 2.5, restSec: 90, isRun: true }, z);

describe("runPlanFor", () => {
  it("lays out 6 × 400 m with warm-up, jogs and cool-down", () => {
    expect(six.steps.map((s) => s.kind)).toEqual(["warmup", ...Array(5).fill(["work", "recover"]).flat(), "work", "cooldown"]);
    expect(six.steps[1]).toMatchObject({ label: "400 m · 1 of 6", miles: 0.25, pace: z.interval });
    expect(runOutline(six, false)).toHaveLength(3);
    expect(runOutline(six, false)[1]).toMatch(/^6 × 400 m, .* easy jog between$/);
    expect(runOutline(six, true)[1]).toContain("/mi");
  });
  it("turns a run-walk note into alternating steps that add up", () => {
    const p = runPlanFor({ eid: "run_walk", sets: 1, reps: 24, target: 0, miles: 1.5, reason: "About 1.5 miles. Run 2 minutes, walk 1, and repeat.", isRun: true }, z);
    expect(p.steps.slice(0, 3).map((s) => s.label)).toEqual(["Walk", "Run", "Walk"]);
    expect(Math.abs(p.steps.reduce((t, s) => t + (s.sec || 0), 0) - 24 * 60)).toBeLessThanOrEqual(20);
  });
  it("counts a timed test up, and a 12-minute test down", () => {
    expect(runPlanFor({ eid: "test_run", runType: "benchmark", sets: 1, reps: 13, target: 0, miles: 1.5, isRun: true }, z).steps[1].sec).toBeNull();
    expect(runPlanFor({ eid: "cooper_test", runType: "benchmark", sets: 1, reps: 12, target: 0, isRun: true }, z)).toMatchObject({ testMinutes: 12 });
  });
  it("needs no distance for a bike or a walk", () => {
    expect(runPlanFor({ eid: "easy_bike", sets: 1, reps: 20, target: 0, isRun: false }, z)).toMatchObject({ needsDistance: false, steps: [{ sec: 1200 }] });
  });
});

describe("the run clock", () => {
  it("catches up across several steps after the phone was locked", () => {
    const p = runPlanFor({ eid: "intervals", runType: "intervals", sets: 3, reps: 1, target: 60, restSec: 30, miles: 0, isRun: true }, { ...z, interval: 240 });
    const c = advanceClock(p, startClock(0), (600 + 60 + 30 + 10) * 1000);
    expect(c.step).toBe(3);
    expect(clockReading(p, c, 700_000)).toMatchObject({ inStep: 10, left: 50, total: 700 });
  });
  it("does not count paused time", () => {
    let c = pauseClock(startClock(0), 10_000);
    expect(advanceClock(six, c, 9e9)).toBe(c);
    c = resumeClock(c, 70_000);
    expect(clockReading(six, c, 75_000).inStep).toBe(15);
  });
  it("keeps what was done when a run is stopped early", () => {
    let c = endStep(six, startClock(0), 300_000);
    c = stopClock(six, c, 300_000 + six.steps[1].sec! * 1000);
    expect(isRunOver(six, c)).toBe(true);
    const r = runResult(six, c);
    expect(r.workDone).toBe(1);
    expect(r.miles).toBeGreaterThan(0);
    expect(r.miles).toBeLessThan(six.miles);
  });
  it("uses only the timed part of a test for its pace", () => {
    const p = runPlanFor({ eid: "mile_test", sets: 1, reps: 10, target: 0, isRun: true }, z);
    let c = endStep(p, startClock(0), 600_000); c = endStep(p, c, 600_000 + 480_000); c = stopClock(p, c, 1_100_000);
    expect(runResult(p, c)).toMatchObject({ miles: 1, pace: 480, testSeconds: 480 });
  });
  it("rejects paces no one runs", () => { expect(plausiblePace(125)).toBe(false); expect(plausiblePace(540)).toBe(true); });
});
