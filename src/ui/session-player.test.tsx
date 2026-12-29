// @vitest-environment happy-dom
import { GYM_BAR, loadBar } from "../core/plates";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "preact";
import { SessionPlayer, type SessionPlayerProps, type PlayerExercise } from "./session-player";

const mkEx = (over: Partial<PlayerExercise> = {}): PlayerExercise => ({
  eid: "squat", origEid: "squat", name: "Back Squat", sets: 2, reps: 8, tReps: 8, target: 65, weightLb: 65, stepLb: 5,
  restSec: 60, isRun: false, runTempo: false, doneSets: 0, cue: "Brace and sit back.", rx: "2×8 @ 65 lb",
  howTo: ["Bar on upper traps.", "Sit back and down."], videoUrl: "https://youtube.com/watch?v=x", group: "main",
  ...over,
});

function mount(over: Partial<SessionPlayerProps> = {}, actions: Partial<SessionPlayerProps["actions"]> = {}) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const props: SessionPlayerProps = {
    title: "Full Body",
    coached: false,
    exercises: [mkEx(), mkEx({ eid: "bench", name: "Bench Press", sets: 1, weightLb: 50, rx: "1×8 @ 50 lb" })],
    warmup: [],
    finisherOffer: "",
    finisherText: "",
    formatW: (lb) => `${lb} lb`,
    actions: {
      logSet: vi.fn(async () => ({ ok: true, id: "set" + ++nextId })), rateSet: vi.fn(async () => true), removeSet: vi.fn(async () => true), editSet: vi.fn(async () => true),
      logRun: vi.fn(async () => ({ ok: true, id: "run1" })), toggleWarmup: vi.fn(),
      addFinisher: vi.fn(async () => []),
      getAlternatives: vi.fn(async () => [{ eid: "front_squat", name: "Front Squat", tag: "quads" }]),
      swapExercise: vi.fn(async () => [mkEx({ eid: "front_squat", name: "Front Squat" })]),
      cue: vi.fn(), finish: vi.fn(), exit: vi.fn(), ...actions,
    },
    ...over,
  };
  render(<SessionPlayer {...props} />, el);
  return { el, props };
}

const flush = () => new Promise((r) => setTimeout(r, 0));
const btn = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll("button")].find((b) => b.textContent?.trim() === text) as HTMLButtonElement;

// This test environment has no localStorage of its own.
const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), clear: () => store.clear() });
let nextId = 0;
const type = (i: Element | null, v: string) => { (i as HTMLInputElement).value = v; i!.dispatchEvent(new Event("input", { bubbles: true })); };

describe("SessionPlayer", () => {

  it("alternates paired exercises set by set", async () => {
    const { el } = mount({ exercises: [mkEx({ pair: "A" }), mkEx({ eid: "bench", name: "Bench Press", pair: "A" }), mkEx({ eid: "row", name: "Row", sets: 1 })] });
    const order: string[] = [];
    for (let i = 0; i < 5; i++) {
      order.push(el.querySelector(".sp-exname")!.textContent!);
      btn(el, "Log set").click(); await flush();
      btn(el, "Skip rest")?.click(); await flush();
    }
    expect(order).toEqual(["Back Squat", "Bench Press", "Back Squat", "Bench Press", "Row"]);
  });

  it("asks only for minutes when there is no load or pace", () => {
    const { el } = mount({ exercises: [mkEx({ name: "Run-Walk", sets: 1, isRun: true, runTempo: true, timeOnly: true, note: "Run 2 minutes, walk 1." })] });
    expect(el.querySelectorAll(".sp-adjust").length).toBe(1);
    expect(el.textContent).toContain("Run 2 minutes, walk 1.");
  });
  it("shows the first exercise with set counter and prescription", () => {
    const { el } = mount();
    expect(el.textContent).toContain("Back Squat");
    expect(el.textContent).toContain("Set 1 of 2");
    expect(el.textContent).toContain("2×8 @ 65 lb");
  });

  it("logging passes the exercise descriptor and enters rest with a −30s control", async () => {
    const { el, props } = mount();
    btn(el, "Log set").click();
    await flush();
    const call = (props.actions.logSet as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(call[0].eid).toBe("squat");
    expect(call[1]).toEqual({ reps: 8, weightLb: 65, outcome: "ok" });
    expect(el.textContent).toContain("Rest");
    expect(btn(el, "−30s")).toBeTruthy();
    btn(el, "Skip rest").click();
    await flush();
    expect(el.textContent).toContain("Set 2 of 2");
  });

  it("warm-up phase shows first when items exist, toggles persist, and skips to main work", async () => {
    const { el, props } = mount({ warmup: [{ idx: 0, line: "5 min cardio", checked: false }] });
    expect(el.textContent).toContain("Warm-up");
    expect(el.textContent).toContain("5 min cardio");
    btn(el, "5 min cardio")?.click();
    ([...el.querySelectorAll(".sp-wu-item")][0] as HTMLButtonElement).click();
    await flush();
    expect(props.actions.toggleWarmup).toHaveBeenCalled();
    btn(el, "Start main work").click();
    await flush();
    expect(el.textContent).toContain("Back Squat");
  });

  it("how-to sheet opens with instructions and video link", async () => {
    const { el } = mount();
    btn(el, "How to").click();
    await flush();
    expect(el.textContent).toContain("Bar on upper traps.");
    expect(el.querySelector(".sp-video-link")).toBeTruthy();
    btn(el, "Back to the set").click();
    await flush();
    expect(el.querySelector(".sp-sheet")).toBeFalsy();
  });

  it("X opens the exit sheet; Finish & save appears once sets are logged and calls finish", async () => {
    const { el, props } = mount();
    btn(el, "Log set").click();
    await flush();
    (el.querySelector(".sp-close") as HTMLButtonElement).click();
    await flush();
    expect(el.textContent).toContain("Done for today?");
    btn(el, "Finish & save").click();
    expect(props.actions.finish).toHaveBeenCalled();
  });

  it("exit sheet without logged sets offers leave, not finish", async () => {
    const { el } = mount();
    (el.querySelector(".sp-close") as HTMLButtonElement).click();
    await flush();
    expect(btn(el, "Finish & save")).toBeFalsy();
    expect(btn(el, "Leave — resume later")).toBeTruthy();
  });

  it("done screen offers the finisher; adding it appends exercises and continues", async () => {
    const base = mkEx({ sets: 1 });
    const finisherEx = mkEx({ eid: "cable_crunch", name: "Cable Crunch", sets: 1, group: "finisher" });
    const addFinisher = vi.fn(async () => [ { ...base, doneSets: 1 }, finisherEx ]);
    const { el } = mount({ exercises: [base], finisherOffer: "Add 5-min core finisher" }, { addFinisher });
    btn(el, "Log set").click();
    await flush();
    expect(el.textContent).toContain("Session complete");
    btn(el, "Add 5-min core finisher").click();
    await flush();
    expect(addFinisher).toHaveBeenCalled();
    expect(el.textContent).toContain("Cable Crunch");
    expect(el.textContent).toContain("Finisher");
  });

  it("swap sheet lists alternatives and swapping replaces the exercise", async () => {
    const { el, props } = mount({ exercises: [mkEx()] });
    btn(el, "Swap").click();
    await flush();
    btn(el, "Someone's using it").click();
    await flush();
    await flush();
    expect(el.textContent).toContain("Front Squat");
    (el.querySelector(".sp-swap-opt") as HTMLButtonElement).click();
    await flush();
    expect(props.actions.swapExercise).toHaveBeenCalled();
    expect((el.querySelector(".sp-exname") as HTMLElement).textContent).toBe("Front Squat");
  });

  it("shows the last load as a hint and recalculates plates for the load on screen", async () => {
    const platesFor = vi.fn((lb: number) => loadBar(lb, GYM_BAR.lb));
    const { el } = mount({ exercises: [mkEx({ lastLb: 275 })], platesFor });
    expect(el.textContent).toContain("Last time 275 lb");
    expect(el.textContent).toContain("10 lb each side");
    (el.querySelector('[aria-label="Increase load"]') as HTMLButtonElement).click();
    await flush();
    expect(el.textContent).toContain("10 + 2.5 lb each side");
  });

  it("a lift with no weight yet asks for one, and + starts at the empty bar", async () => {
    const { el } = mount({ exercises: [mkEx({ weightLb: 0, barbell: true })] });
    expect(el.textContent).toContain("Weight");
    (el.querySelector('[aria-label="Increase load"]') as HTMLButtonElement).click();
    await flush();
    expect(el.textContent).toContain("45 lb");
  });

  it("completing every set reaches done and finish calls the action", async () => {
    const { el, props } = mount({ exercises: [mkEx({ sets: 1 })] });
    btn(el, "Log set").click();
    await flush();
    expect(el.textContent).toContain("Session complete");
    btn(el, "Finish session").click();
    expect(props.actions.finish).toHaveBeenCalled();
  });

  it("asks for effort after the set, during rest", async () => {
    const { el, props } = mount();
    expect(el.textContent).not.toContain("How was that?");
    btn(el, "Log set").click(); await flush();
    expect(el.querySelector('[role="radio"][aria-checked="true"]')).toBeNull();
    btn(el, "Grind").click(); await flush();
    expect(props.actions.rateSet).toHaveBeenCalledWith("set" + nextId, "hard");
  });

  it("undoes the last set in one tap from rest", async () => {
    const { el, props } = mount();
    btn(el, "Log set").click(); await flush();
    btn(el, "Undo set").click(); await flush();
    expect(props.actions.removeSet).toHaveBeenCalledWith("set" + nextId);
    expect(el.textContent).toContain("Set 1 of 2");
  });

  it("fixes the last set from rest, and rejects an empty one", async () => {
    const { el, props } = mount({ coached: true });
    btn(el, "Log set").click(); await flush();
    btn(el, "Fix last set").click(); await flush();
    const [load, reps] = [...el.querySelectorAll(".rec-fields input")];
    type(reps, ""); await flush(); btn(el, "Save change").click(); await flush();
    expect(el.textContent).toContain("Enter reps.");
    expect(props.actions.editSet).not.toHaveBeenCalled();
    type(load, "70"); type(reps, "7"); await flush(); btn(el, "Save change").click(); await flush();
    expect((props.actions.editSet as ReturnType<typeof vi.fn>).mock.calls[0][2]).toMatchObject({ weightLb: 70, reps: 7 });
    expect(el.querySelector(".rec-list")!.textContent).toContain("70 lb × 7");
  });

  it("a skipped exercise stays skipped until you go back to it", async () => {
    const { el } = mount();
    btn(el, "Skip").click(); await flush();
    expect(el.querySelector(".sp-exname")!.textContent).toBe("Bench Press");
    btn(el, "Log set").click(); await flush();
    expect(el.textContent).toContain("1 of 2 done");
    btn(el, "Back Squat").click(); await flush();
    expect(el.textContent).toContain("Set 1 of 2");
  });

  it("offers lighter, different or skip when something hurts", async () => {
    const { el } = mount();
    btn(el, "Swap").click(); await flush();
    btn(el, "It hurts").click(); await flush(); await flush();
    expect(el.textContent).toContain("Stop if the pain is sharp");
    btn(el, "Same exercise, about 30% lighter").click(); await flush();
    expect(el.textContent).toContain("45 lb");
  });

  it("keeps keyboard focus in the player and closes sheets with Escape", async () => {
    const { el } = mount();
    btn(el, "How to").click(); await flush();
    const sheet = el.querySelector(".k-sheet") as HTMLElement;
    expect(sheet.contains(document.activeElement)).toBe(true);
    sheet.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await flush();
    expect(el.querySelector(".k-sheet")).toBeNull();
  });
});

describe("RunPlayer", () => {
  const steps = [{ kind: "warmup" as const, label: "Warm up", sec: 600, cue: "Easy" }, { kind: "work" as const, label: "400 m · 1 of 1", sec: 120, cue: "Fast" }];
  const run = mkEx({ eid: "intervals", name: "Interval Run", isRun: true, sets: 6, run: { steps, miles: 2, needsDistance: true } });
  const field = (el: HTMLElement, label: string) => [...el.querySelectorAll("label")].find((l) => l.textContent!.startsWith(label))!.querySelector("input");
  afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

  it("moves through the steps on its own and then asks what happened", async () => {
    vi.useFakeTimers({ now: 1_000_000 });
    const tick = async (ms: number) => { await vi.advanceTimersByTimeAsync(ms); };
    const { el, props } = mount({ exercises: [run] });
    btn(el, "Start timer").click(); await tick(300);
    expect(el.textContent).toContain("Warm up");
    await tick(600_500);
    expect(el.textContent).toContain("400 m · 1 of 1");
    btn(el, "Pause").click(); await tick(300_000);
    expect(el.textContent).toContain("Paused");
    btn(el, "Keep going").click(); await tick(121_000);
    expect(el.textContent).toContain("How did it go?");
    type(field(el, "Distance"), "1.5"); await tick(10);
    btn(el, "Save run").click(); await tick(50);
    expect((props.actions.logRun as ReturnType<typeof vi.fn>).mock.calls[0][1]).toMatchObject({ miles: 1.5, seconds: 720, workDone: 1 });
    expect(el.textContent).toContain("Session complete");
  });

  it("comes back to a running timer after a reload", async () => {
    localStorage.setItem("hw5-run:intervals", JSON.stringify({ clock: { step: 0, stepStart: Date.now() - 630_000, pausedAt: null, spent: [] }, treadmill: false }));
    const { el } = mount({ exercises: [run] });
    expect(el.textContent).toContain("400 m · 1 of 1");
  });

  it("accepts a run entered by hand, but not an impossible one", async () => {
    const { el, props } = mount({ exercises: [run] });
    btn(el, "Already did it").click(); await flush();
    type(field(el, "Distance"), "3"); type(field(el, "Time"), "5:00"); await flush();
    btn(el, "Save run").click(); await flush();
    expect(el.textContent).toContain("world record");
    type(field(el, "Time"), "27:00"); await flush();
    btn(el, "Save run").click(); await flush();
    expect((props.actions.logRun as ReturnType<typeof vi.fn>).mock.calls[0][1]).toMatchObject({ miles: 3, seconds: 1620 });
  });
});
