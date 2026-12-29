// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { render } from "preact";
import { PlanView, type PlanProps } from "./plan";

function mount(actions: Partial<PlanProps["actions"]> = {}) {
  const el = document.createElement("div");
  const weeks = Array.from({ length: 13 }, (_, i) => ({
    week: i + 1, phase: "Base", dates: "Jun 8 – 14", light: i === 3, done: false, isCurrent: i === 1, isOpen: i === 1,
    days: i === 1 ? [{ dateIso: "2026-06-11", label: "Thu, Jun 11", focus: "Lower power", estMin: 52, isToday: true, exercises: [{ eid: "squat", name: "Back Squat", rx: "3 × 5 · 225 lb" }, { eid: "rdl", name: "Romanian Deadlift", rx: "3 × 8 · 185 lb" }] }] : null,
  }));
  render(<PlanView weeks={weeks} actions={{ toggleWeek: () => {}, reorder: () => {}, ...actions }} />, el);
  return el;
}

describe("PlanView", () => {
  it("lists every week and marks the current and lighter ones", () => {
    const rows = [...mount().querySelectorAll(".aw-week")];
    expect(rows.length).toBe(13);
    expect(rows[1].textContent).toContain("This week");
    expect(rows[3].textContent).toContain("Lighter");
  });
  it("shows the open week's sessions only", () => {
    const el = mount();
    expect(el.querySelectorAll(".aw-day").length).toBe(1);
    expect(el.textContent).toContain("3 × 5 · 225 lb");
  });
  it("opens a week when tapped", () => {
    const toggleWeek = vi.fn();
    (mount({ toggleWeek }).querySelectorAll(".aw-week")[4] as HTMLElement).click();
    expect(toggleWeek).toHaveBeenCalledWith(5);
  });
  it("moves an exercise above the one before it, and never the first one", () => {
    const reorder = vi.fn(), up = [...mount({ reorder }).querySelectorAll(".aw-day li button")] as HTMLElement[];
    expect(up.length).toBe(1);
    up[0].click();
    expect(reorder).toHaveBeenCalledWith("2026-06-11", "rdl", "squat");
  });
});
