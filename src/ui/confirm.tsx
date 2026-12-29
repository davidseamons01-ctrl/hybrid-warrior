// One question in the shared sheet: "Delete this?", "What's the new name?".
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet } from "./kit";

export interface AskProps { title: string; html: string; input?: { label: string; value: string } | null; confirm: string; cancel: string; onDone: (v: string | true | null) => void }
export function Ask(p: AskProps) {
  const [v, setV] = useState(p.input ? p.input.value : "");
  return (
    <Sheet title={p.title} onClose={() => p.onDone(null)}>
      <form onSubmit={(e) => { e.preventDefault(); p.onDone(p.input ? v : true); }}>
        {p.html ? <p class="k-sub" dangerouslySetInnerHTML={{ __html: p.html }} /> : null}
        {p.input ? <label class="k-field">{p.input.label}<input type="text" autocomplete="off" value={v} onInput={(e) => setV((e.target as HTMLInputElement).value)} /></label> : null}
        <div class="k-stack ask-actions"><button type="submit" class="k-btn k-btn-main">{p.confirm}</button><button type="button" class="k-btn" data-act="cancel" onClick={() => p.onDone(null)}>{p.cancel}</button></div>
      </form>
    </Sheet>
  );
}
export function mountAsk(c: Element, p: AskProps): void { render(<Ask {...p} />, c as unknown as import("preact").ContainerNode); }
