// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render } from "preact";
import { ProgramPicker, type PickerProps, type PickerResult } from "./program-picker";

const flush = () => new Promise((r) => setTimeout(r, 0));
function mount(over: Partial<PickerProps> = {}) {
  const el = document.createElement("div");
  const onFinish = vi.fn();
  const props: PickerProps = {
    mode: "signup", today: "2026-01-05", weightUnit: "lb", initial: {}, sample: () => ["A", "B"],
    preview: (c) => Array.from({ length: c.days }, (_, i) => ({ dow: i + 1, focus: `Day ${i + 1}`, minutes: 40, exercises: ["Squat: 3 × 8"] })),
    onFinish, ...over,
  };
  render(<ProgramPicker {...props} />, el);
  const tap = async (t: string) => {
    const b = [...el.querySelectorAll("button")].find((x) => (x.textContent || "").includes(t));
    if (!b) throw new Error(`no button "${t}" in: ${el.textContent}`);
    b.click(); await flush();
  };
  return { el, tap, onFinish, result: () => onFinish.mock.calls[0][0] as PickerResult };
}

describe("ProgramPicker", () => {
  it("goes from one goal to one plan in five steps", async () => {
    const m = mount();
    await m.tap("Build muscle"); await m.tap("three solid sessions"); await m.tap("60 min"); await m.tap("Continue"); await m.tap("See my plan");
    expect(m.el.querySelector(".pk-title")!.textContent).toBe("Three-Day Muscle");
    await m.tap("Start this plan");
    expect(m.result().config).toMatchObject({ id: "three_day_muscle", days: 3, minutes: 60, weeks: 12, gentle: false });
  });

  it("starts someone who has never lifted on First Steps and says what comes next", async () => {
    const m = mount();
    await m.tap("Get stronger"); await m.tap("new maxes"); await m.tap("Not really"); await m.tap("Continue"); await m.tap("See my plan");
    expect(m.el.querySelector(".pk-title")!.textContent).toBe("First Steps");
    expect(m.el.textContent).toContain("Serious Strength comes next");
  });

  it("sends a new runner to First 5K", async () => {
    const m = mount();
    await m.tap("Run"); await m.tap("13.1 miles"); await m.tap("1 mile"); await m.tap("Continue"); await m.tap("See my plan");
    expect(m.el.querySelector(".pk-title")!.textContent).toBe("First 5K");
  });

  it("asks for medical clearance and keeps the plan gentle without it", async () => {
    const m = mount();
    await m.tap("Lose fat"); await m.tap("where to begin"); await m.tap("Continue"); await m.tap("A heart condition");
    expect(([...m.el.querySelectorAll("button")].find((b) => b.textContent === "See my plan") as HTMLButtonElement).disabled).toBe(true);
    await m.tap("Not yet"); await m.tap("See my plan"); await m.tap("Start this plan");
    expect(m.result().config.gentle).toBe(true);
  });

  it("needs three days", async () => {
    const m = mount();
    await m.tap("Lift and run"); await m.tap("Mon");
    expect(m.el.textContent).toContain("Pick at least 3 days");
    expect(([...m.el.querySelectorAll("button")].find((b) => b.textContent === "Continue") as HTMLButtonElement).disabled).toBe(true);
  });

  it("\"Not quite me\" swaps in a nearby plan", async () => {
    const m = mount({ startAt: "strength_34", mode: "change", initial: { experience: "regular" } });
    await m.tap("Continue"); await m.tap("See my plan");
    expect(m.el.querySelector(".pk-title")!.textContent).toBe("Strength 3–4 Days");
    await m.tap("Not quite me");
    const alt = m.el.querySelector(".pk-choice") as HTMLButtonElement, name = alt.querySelector(".pk-choice-title")!.textContent;
    alt.click(); await flush();
    expect(m.el.querySelector(".pk-title")!.textContent).toBe(name);
  });
});
