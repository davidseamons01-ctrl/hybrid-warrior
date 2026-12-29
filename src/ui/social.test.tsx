// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render } from "preact";
import { SocialView, type SocialProps, type SocialActions } from "./social";

const noop: SocialActions = {
  join: () => {}, editHandle: () => {}, pushStats: () => {}, leave: () => {},
  setLeaderTab: () => {}, post: () => {}, heart: () => {}, del: () => {},
};

function mount(props: Partial<SocialProps>, actions: Partial<SocialActions> = {}): HTMLElement {
  const el = document.createElement("div");
  const full: SocialProps = {
    mode: "active",
    totalAthletes: 3,
    optedIn: true,
    handle: "Dave",
    myStats: { level: 24, weeks: 3, bench: "222 lb", squat: "251 lb", deadlift: "368 lb", distance: "0 mi" },
    leaderTab: "weeks",
    leaderRows: [],
    posts: [],
    ...props,
    actions: { ...noop, ...actions },
  };
  render(<SocialView {...full} />, el);
  return el;
}

describe("SocialView", () => {
  it("renders the community header + handle", () => {
    const el = mount({ handle: "SteelMike" });
    expect(el.textContent).toContain("3 weeks in a row");
    expect(el.textContent).not.toMatch(/streak/i);
    expect(el.textContent).toContain("SteelMike");
  });

  it("ESCAPES a malicious handle — no element is injected (XSS fix)", () => {
    const el = mount({ optedIn: true, handle: "<img src=x onerror=alert(1)>" });
    expect(el.querySelector("img")).toBeNull();
    expect(el.textContent).toContain("<img src=x onerror=alert(1)>");
  });

  it("ESCAPES malicious post text and leaderboard handles", () => {
    const el = mount({
      posts: [{ id: "p1", uid: "u", handle: "<script>x</script>", text: "<b>hi</b> <script>bad</script>", ago: "1m ago", liked: false, own: false, hearts: 0 }],
      leaderRows: [{ uid: "u", handle: "<svg/onload=1>", level: 5, me: false, rank: 1, display: "1000 lb" }],
    });
    expect(el.querySelector("script")).toBeNull();
    expect(el.querySelector("svg")).toBeNull();
    expect(el.textContent).toContain("<b>hi</b>"); // rendered as text, not bold
    expect(el.textContent).toContain("<script>bad</script>");
    expect(el.textContent).toContain("<svg/onload=1>");
  });

  it("shows the join card when not opted in", () => {
    expect(mount({ optedIn: false }).textContent).toContain("Join the community");
  });

  it("renders signed-out and offline states", () => {
    expect(mount({ mode: "signed-out" }).textContent).toContain("Sign in to see");
    expect(mount({ mode: "offline" }).textContent).toContain("needs an internet connection");
  });

  it("wires deterministic actions (leaderboard tab, heart, delete, MeCard buttons)", () => {
    const setLeaderTab = vi.fn(), heart = vi.fn(), del = vi.fn(), pushStats = vi.fn(), leave = vi.fn(), editHandle = vi.fn();
    const el = mount(
      { posts: [{ id: "p9", uid: "me", handle: "Me", text: "go", ago: "now", liked: false, own: true, hearts: 2 }] },
      { setLeaderTab, heart, del, pushStats, leave, editHandle }
    );
    const sel = el.querySelector("select") as HTMLSelectElement; sel.value = "bench"; sel.dispatchEvent(new Event("change", { bubbles: true }));
    expect(setLeaderTab).toHaveBeenCalledWith("bench");
    (el.querySelector("[data-act=heart]") as HTMLButtonElement).click();
    expect(heart).toHaveBeenCalledWith("p9");
    (el.querySelector("[data-act=delete]") as HTMLButtonElement).click();
    expect(del).toHaveBeenCalledWith("p9");
    (el.querySelector("[data-act=push]") as HTMLButtonElement).click();
    expect(pushStats).toHaveBeenCalled();
    (el.querySelector("[data-act=edit]") as HTMLButtonElement).click();
    expect(editHandle).toHaveBeenCalled();
  });
});
