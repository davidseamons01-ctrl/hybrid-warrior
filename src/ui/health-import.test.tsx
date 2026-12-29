// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render } from "preact";
import { HealthImport, type HealthImportProps } from "./health-import";

const tick = () => new Promise((r) => setTimeout(r, 0));
function mount(over: Partial<HealthImportProps> = {}) {
  const el = document.createElement("div"); document.body.appendChild(el);
  const p: HealthImportProps = { ready: true, onIphone: true, getUrl: "./x.shortcut", runUrl: "shortcuts://run", readClipboard: vi.fn(async () => "copied"), add: vi.fn(async () => ({ ok: true, lines: ["45 min"], notes: [] })), onCopyLink: vi.fn(), onUndo: vi.fn(), onClose: vi.fn(), ...over };
  render(<HealthImport {...p} />, el);
  return { el, p, tap: async (t: string) => { [...el.querySelectorAll("button")].find((b) => b.textContent === t)!.click(); await tick(); await tick(); await tick(); } };
}
describe("HealthImport", () => {
  it("shows setup first, then the two steps", async () => {
    const { el, tap } = mount({ ready: false });
    expect(el.textContent).toContain("Allow Sharing Large Amounts of Data");
    await tap("I've done this");
    expect(el.querySelector('a[href="shortcuts://run"]')).toBeTruthy();
  });
  it("adds what was copied and can undo it", async () => {
    const { el, p, tap } = mount(); await tap("Add it");
    expect(p.add).toHaveBeenCalledWith("copied"); expect(el.textContent).toContain("45 min");
    await tap("Undo"); expect(p.onUndo).toHaveBeenCalled();
  });
  it("lets people paste when the clipboard is blocked", async () => {
    const { el, p, tap } = mount({ readClipboard: async () => { throw new Error("no"); } }); await tap("Add it");
    const box = el.querySelector("textarea")!; box.value = "by hand"; box.dispatchEvent(new Event("input", { bubbles: true })); await tick();
    await tap("Add it"); expect(p.add).toHaveBeenCalledWith("by hand");
  });
  it("says what went wrong and stays open", async () => {
    const { el, tap } = mount({ add: async () => ({ ok: false, lines: [], notes: ["Run the Shortcut first."] }) }); await tap("Add it");
    expect(el.querySelector("[role=alert]")!.textContent).toBe("Run the Shortcut first.");
  });
  it("hands the file over from the Home Screen app, where file links do nothing", async () => {
    const onShare = vi.fn(), { el, tap } = mount({ ready: false, onShare });
    expect(el.querySelector('a[href="./x.shortcut"]')).toBeNull(); expect(el.textContent).toContain("Save to Files");
    await tap("Get it"); expect(onShare).toHaveBeenCalled();
  });
});
