// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render } from "preact";
import { HomeKitSheet, homeKitSummary, type HomeKitProps } from "./home-kit";

const tick = () => new Promise((r) => setTimeout(r, 0));
function mount(over: Partial<HomeKitProps> = {}) {
  const el = document.createElement("div"); document.body.appendChild(el);
  const p: HomeKitProps = { ask: true, saved: null, guess: null, metric: false, saveLabel: "Save", sizes: { lb: [45, 25], kg: [20, 10] }, bar: { barLb: 45, unit: "lb", pairs: { lb: { 45: 1 }, kg: {} }, capLb: 0 },
    preview: (k) => ({ title: "Today with this", items: k.have, loads: "" }), onGym: vi.fn(), onHome: vi.fn(), onClose: vi.fn(), ...over };
  render(<HomeKitSheet {...p} />, el);
  return { el, p, act: async (s: string) => { (el.querySelector(s) as HTMLElement).click(); await tick(); } };
}

describe("HomeKitSheet", () => {
  it("first time at home: asks what you have and shows today with it", async () => {
    const { el, p, act } = mount();
    await act("[data-act=home]");
    expect(p.onHome).not.toHaveBeenCalled();
    await act("[data-gear=dumbbell]");
    expect(el.querySelector(".hg-preview")!.textContent).toContain("dumbbell");
    await act(".hk-save");
    expect(p.onHome).toHaveBeenCalledWith({ have: ["dumbbell"], db: 0, kb: 0 }, p.bar);
  });
  it("next time: one tap, with a way to change the list", async () => {
    const saved = { have: ["bands"], db: 0, kb: 0 }, { el, p, act } = mount({ saved });
    expect(el.textContent).toContain("Resistance bands");
    await act("[data-act=home]");
    expect(p.onHome).toHaveBeenCalledWith(saved, p.bar);
  });
  it("only asks about plates when there's a barbell", async () => {
    const { el, act } = mount({ ask: false });
    expect(el.textContent).not.toContain("Bar weight");
    await act("[data-gear=barbell]");
    expect(el.textContent).toContain("Bar weight");
  });
  it("saves nothing-at-home as bodyweight only", async () => {
    const { p, act } = mount({ ask: false }); await act(".hk-save");
    expect(p.onHome).toHaveBeenCalledWith({ have: [], db: 0, kb: 0 }, p.bar);
    expect(homeKitSummary({ have: [], db: 0, kb: 0 })).toBe("Bodyweight only");
    expect(homeKitSummary({ have: ["dumbbell", "bench"], db: 0, kb: 0 })).toBe("Dumbbells and bench");
  });
});
