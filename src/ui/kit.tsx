// Shared controls: one Sheet, one Stepper, one set of icons. New screens use
// these; styles live under "Shared controls" in css/styles.css.
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Keep keyboard focus inside a dialog, close it on Escape, and give focus back after. */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    const el = ref.current, before = document.activeElement as HTMLElement | null;
    if (!el) return;
    if (!el.contains(before)) el.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close.current(); return; }
      if (e.key !== "Tab") return;
      const all = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((x) => !x.closest("[hidden]"));
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], cur = document.activeElement;
      if (e.shiftKey && (cur === first || cur === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
    };
    el.addEventListener("keydown", key);
    return () => { el.removeEventListener("keydown", key); try { if (before && before.isConnected) before.focus(); } catch {} };
  }, []);
  return ref;
}

/** Pull a sheet down to close it, as on the rest of the phone. */
export function dragToClose(el: HTMLElement, close: () => void): () => void {
  let y0 = -1, x0 = 0, t0 = 0, dy = 0, on = false;
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && el.contains(document.activeElement);
  // Something inside that is scrolled or slides sideways keeps its own gesture.
  const held = (n: Element | null): boolean => { for (; n && n !== el.parentElement; n = n.parentElement) if (n.scrollTop > 0 || /^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(n.tagName)) return true; return false; };
  const start = (e: TouchEvent) => {
    const t = e.touches[0];
    on = false; dy = 0;
    y0 = e.touches.length === 1 && !typing() && !held(e.target as Element) ? t.clientY : -1;
    x0 = t.clientX; t0 = Date.now();
  };
  const move = (e: TouchEvent) => {
    if (y0 < 0) return;
    const t = e.touches[0], dx = Math.abs(t.clientX - x0);
    dy = t.clientY - y0;
    if (!on) {
      if (Math.abs(dy) < 8 && dx < 8) return;
      if (dy <= 0 || dx > dy) { y0 = -1; return; }
      on = true; el.style.transition = "none";
    }
    e.preventDefault();
    el.style.transform = `translateY(${Math.max(0, dy)}px)`;
  };
  const end = () => {
    if (!on) return;
    on = false; y0 = -1;
    const go = dy > 120 || (dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6);
    el.style.transition = "transform .18s ease";
    el.style.transform = go ? "translateY(100%)" : "";
    if (go) setTimeout(close, 170);
  };
  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchmove", move, { passive: false });
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", end);
  return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", end); };
}

export function Sheet(p: { title: string; onClose: () => void; children: ComponentChildren; full?: boolean }) {
  const ref = useDialog(p.onClose);
  const close = useRef(p.onClose);
  close.current = p.onClose;
  useLayoutEffect(() => (ref.current ? dragToClose(ref.current, () => close.current()) : undefined), []);
  return (
    <div class="k-backdrop" onClick={(e) => { if (e.target === e.currentTarget) p.onClose(); }}>
      <div class={`k-sheet sp-sheet ${p.full ? "k-sheet-full" : ""}`} role="dialog" aria-modal="true" aria-label={p.title} tabIndex={-1} ref={ref}>
        <div class="k-sheet-head"><h2 class="k-sheet-title">{p.title}</h2><button type="button" class="k-x" aria-label="Close" onClick={p.onClose}>×</button></div>
        {p.children}
      </div>
    </div>
  );
}

export function Stepper(p: { label: string; name: string; value: string; big?: boolean; onStep: (dir: 1 | -1) => void; children?: ComponentChildren }) {
  return (
    <div class={`k-stepper sp-adjust ${p.big ? "k-stepper-big" : ""}`} role="group" aria-label={p.name}>
      <button type="button" class="k-step" aria-label={`Decrease ${p.name}`} onClick={() => p.onStep(-1)}>−</button>
      <div class="k-stepper-val" aria-live="polite"><b>{p.value}</b>{p.label ? <span>{p.label}</span> : null}</div>
      <button type="button" class="k-step" aria-label={`Increase ${p.name}`} onClick={() => p.onStep(1)}>+</button>
      {p.children ? <div class="k-stepper-more">{p.children}</div> : null}
    </div>
  );
}

export const FEELS: ReadonlyArray<readonly [string, string, string]> = [["easy", "Too easy", "Easy"], ["ok", "Just right", "Solid"], ["hard", "Too hard", "Grind"]];
export const feelLabel = (v: string | undefined, coached: boolean): string => { const f = FEELS.find((x) => x[0] === v); return f ? f[coached ? 1 : 2] : ""; };

export function FeelRow(p: { value: string; coached: boolean; onPick: (v: string) => void; question: string }) {
  return (
    <div class="k-feel" role="radiogroup" aria-label={p.question}>
      <p class="k-feel-q">{p.question}</p>
      <div class="k-feel-row">{FEELS.map(([v, c, pro]) => <button key={v} type="button" role="radio" aria-checked={p.value === v} class={`sp-feel ${p.value === v ? "on" : ""}`} onClick={() => p.onPick(v)}>{p.coached ? c : pro}</button>)}</div>
    </div>
  );
}

/** Seconds as m:ss, or h:mm:ss past an hour. */
export function clockText(sec: number): string {
  const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
/** "42:10", "1:05:00" or plain minutes ("42") → seconds; 0 if it isn't a time. */
export function parseClock(raw: string): number {
  const v = raw.trim();
  if (/^\d+([.,]\d+)?$/.test(v)) return Math.round(Number(v.replace(",", ".")) * 60);
  const p = v.split(":").map(Number);
  if (p.length < 2 || p.length > 3 || p.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  return p.reduce((t, n) => t * 60 + n, 0);
}
