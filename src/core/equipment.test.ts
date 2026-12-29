import { describe, expect, it } from "vitest";
import { canDo, capLoad, equipmentSet, exerciseGear, fitEid } from "./equipment";
// @ts-expect-error plain JS catalog
import { EX } from "../../js/exercises.js";

const ids = (EX as Array<{ id: string }>).map((e) => e.id);
const floor = equipmentSet(["exact"]);

describe("home equipment", () => {
  it("every exercise that takes gear has a version that needs none", () => {
    const stuck = ids.filter((id) => fitEid(id, floor) === null);
    expect(stuck).toEqual([]);
    for (const id of ids) expect(exerciseGear(fitEid(id, floor)!)).toEqual([]);
  });
  it("only ever offers exercises in the catalog", () => {
    for (const gear of [["exact"], ["exact", "dumbbell"], ["exact", "kettlebell"], ["exact", "bands"], ["exact", "barbell"]] as const)
      for (const id of ids) expect(ids).toContain(fitEid(id, equipmentSet([...gear])));
  });
  it("a barbell alone means no squats or bench presses", () => {
    const have = equipmentSet(["exact", "barbell"]);
    expect(fitEid("deadlift", have)).toBe("deadlift");
    expect(fitEid("bench", have)).toBe("floor_press");
    expect(canDo("squat", have)).toBe(false);
  });
  it("older lists still count a rack with a barbell and cables with machines", () => {
    const have = equipmentSet(["barbell", "machine"]);
    expect(canDo("squat", have) && canDo("lat_pulldown", have)).toBe(true);
    expect(canDo("bench", have)).toBe(false);
  });
  it("a kettlebell covers goblet squats and rows", () => {
    const have = equipmentSet(["exact", "kettlebell"]);
    expect(fitEid("squat", have)).toBe("goblet_squat");
    expect(fitEid("row", have)).toBe("db_row");
  });
  it("skips what is already in the session", () => {
    expect(fitEid("bench", floor, new Set(["pushup"]))).toBe("decline_pushup");
  });
  it("a light dumbbell means more reps, then one more each time", () => {
    expect(capLoad(40, 8, 50)).toEqual({ weight: 40, reps: 8 });
    const first = capLoad(50, 8, 40);
    expect(first.weight).toBe(40);
    expect(first.reps).toBeGreaterThan(12);
    expect(capLoad(45, 8, 40, { weight: 40, reps: 20 }).reps).toBe(21);
    expect(capLoad(200, 5, 20).reps).toBe(25);
  });
});
