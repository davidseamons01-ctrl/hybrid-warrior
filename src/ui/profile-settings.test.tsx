// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render } from "preact";
import { ProfileSettings, type ProfileSettingsProps, type ProfileSettingsActions, type ProfileFormValues } from "./profile-settings";

const initial: ProfileFormValues = {
  bench: "225", squat: "315", dead: "405", weight: "185", goalWt: "175", run: "35:00",
  waist: "34", hips: "40", shoulders: "46", bodyFat: "18", neck: "15.5", age: "30",
  sex: "male", lifeStage: "general", womenMode: "auto", equipment: "gym", style: "balanced", units: "imperial", quick: "0",
  light: false, oled: false, uiMode: "pro", accent: "ember", audioCues: false, altitude: false, biometric: false, shareMaxes: true, tabSwipe: true,
};

const noopActions: ProfileSettingsActions = {
  save: () => {}, applyAppearance: () => {}, applyAccent: () => {}, applyUiMode: () => {}, applyUnits: () => {},
  setAudioCues: () => {}, setAltitude: () => {}, setBiometric: () => true, openHomeKit: () => {}, resetAdaptation: () => {},
};

function mount(actions: Partial<ProfileSettingsActions> = {}, over: Partial<ProfileSettingsProps> = {}) {
  const el = document.createElement("div");
  const props: ProfileSettingsProps = {
    initial,
    homeKit: "Not set", massLabel: "lb",
    isFemale: false,
    biometricAvailable: false,
    womenModeOptions: [["auto", "Auto"]],
    adapt: { bench: 1, squat: 1, dead: 1, run: 1 },
    actions: { ...noopActions, ...actions },
    ...over,
  };
  render(<ProfileSettings {...props} />, el);
  return el;
}
async function sheet(el: Element, name: string) {
  ([...el.querySelectorAll(".set-row")].find((b) => b.textContent!.includes(name)) as HTMLButtonElement).click();
  await flush();
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("ProfileSettings", () => {
  it("renders initial field values", async () => {
    const el = mount();
    await sheet(el, "Lifts and run");
    const nums = [...el.querySelectorAll('input[type="number"]')] as HTMLInputElement[];
    expect(nums[0].value).toBe("225"); // bench
    expect(el.querySelector('input.input-mmss') as HTMLInputElement).toBeTruthy();
    expect((el.querySelector('input.input-mmss') as HTMLInputElement).value).toBe("35:00");
  });

  it("shows the same fields whatever the profile type", () => {
    expect(mount({}, { isFemale: true }).textContent).toBe(mount({}, { isFemale: false }).textContent);
  });

  it("toggling light mode calls applyAppearance immediately", async () => {
    const applyAppearance = vi.fn();
    const el = mount({ applyAppearance });
    await sheet(el, "Look and units");
    const lightCb = el.querySelector('#s-light') as HTMLInputElement;
    lightCb.checked = true;
    lightCb.dispatchEvent(new Event("change", { bubbles: true }));
    expect(applyAppearance).toHaveBeenCalledWith(true, false);
  });

  it("Save collects the edited form", async () => {
    const save = vi.fn();
    const el = mount({ save });
    await sheet(el, "Lifts and run");
    const bench = el.querySelector('input[type="number"]') as HTMLInputElement;
    bench.value = "235";
    bench.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    const btn = [...el.querySelectorAll("button")].find((b) => b.textContent === "Save") as HTMLButtonElement;
    btn.click();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0].bench).toBe("235");
  });

  it("changing experience mode calls applyUiMode immediately", async () => {
    const applyUiMode = vi.fn();
    const el = mount({ applyUiMode });
    await sheet(el, "Look and units");
    const sel = [...el.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "coached")) as HTMLSelectElement;
    sel.value = "coached";
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    expect(applyUiMode).toHaveBeenCalledWith("coached");
  });

  it("changing accent calls applyAccent immediately", async () => {
    const applyAccent = vi.fn();
    const el = mount({ applyAccent });
    await sheet(el, "Look and units");
    const sel = [...el.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "ocean")) as HTMLSelectElement;
    sel.value = "violet";
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    expect(applyAccent).toHaveBeenCalledWith("violet");
  });

  it("reset adaptation button calls resetAdaptation", async () => {
    const resetAdaptation = vi.fn();
    const el = mount({ resetAdaptation });
    await sheet(el, "Load tuning");
    ([...el.querySelectorAll("button")].find((b) => b.textContent?.includes("Reset to 1.000")) as HTMLButtonElement).click();
    expect(resetAdaptation).toHaveBeenCalled();
  });

  it("closing a text sheet without saving keeps the old numbers", async () => {
    const save = vi.fn(), el = mount({ save });
    await sheet(el, "Lifts and run");
    const bench = el.querySelector('input[type="number"]') as HTMLInputElement;
    bench.value = "999"; bench.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    (el.querySelector(".k-x") as HTMLButtonElement).click();
    await flush();
    expect(save).not.toHaveBeenCalled();
    expect(el.textContent).toContain("225 / 315 / 405");
  });
  it("a switch is kept when its sheet closes", async () => {
    const save = vi.fn(), el = mount({ save });
    await sheet(el, "Privacy");
    const cb = el.querySelector("#s-share-maxes") as HTMLInputElement;
    cb.checked = false; cb.dispatchEvent(new Event("change", { bubbles: true }));
    await flush();
    (el.querySelector(".k-x") as HTMLButtonElement).click();
    expect(save.mock.calls[0][0].shareMaxes).toBe(false);
  });
});
