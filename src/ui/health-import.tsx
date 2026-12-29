// "Add from Apple Health": one-time setup of the Shortcut, then read what it
// copied. ui.js reads the text and saves; this only asks and shows the result.
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet } from "./kit";

export interface HealthResult { ok: boolean; lines: string[]; notes: string[] }
export interface HealthImportProps {
  ready: boolean;                       // it has worked here before: skip the setup steps
  onIphone: boolean;
  getUrl: string;                       // the signed Shortcut file
  onShare?: () => void;                 // Home Screen app: links to files do nothing there, so hand it over
  runUrl: string;                       // opens Shortcuts and runs it
  readClipboard: () => Promise<string>;
  add: (text: string) => Promise<HealthResult>;
  onCopyLink: () => void;
  onUndo: () => void;
  onClose: () => void;
}

export function HealthImport(p: HealthImportProps) {
  const [setup, setSetup] = useState(!p.ready), [paste, setPaste] = useState(false), [text, setText] = useState("");
  const [busy, setBusy] = useState(false), [asking, setAsking] = useState(false), [res, setRes] = useState<HealthResult | null>(null);
  const take = async (t: string) => { setBusy(true); try { setRes(await p.add(t)); } finally { setBusy(false); } };
  const read = async () => {
    let t = "";
    setAsking(true); // iOS can take a few seconds to show its Paste bubble
    try { t = await p.readClipboard(); } catch { setPaste(true); setRes({ ok: false, lines: [], notes: ["Your phone didn't let us read the clipboard. Paste it below instead."] }); return; } finally { setAsking(false); }
    await take(t);
  };
  if (res && res.ok) return (
    <Sheet title="Added from your watch" onClose={p.onClose}>
      <ul class="hi-list">{res.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      {res.notes.map((n) => <p key={n} class="k-sub">{n}</p>)}
      <button type="button" class="k-btn k-btn-main" onClick={p.onClose}>Done</button>
      <button type="button" class="k-btn" onClick={() => { p.onUndo(); p.onClose(); }}>Undo</button>
    </Sheet>
  );
  return (
    <Sheet title="Add from Apple Health" onClose={p.onClose}>
      {setup ? <>
        <p class="k-sub">Adds your heart rate, workout time, active calories and steps. An Apple Shortcut copies the last 24 hours, and this app reads the copy.</p>
        <h3 class="hi-h">Set it up once, on your iPhone</h3>
        <ol class="hi-steps">
          <li>{p.onShare ? "Tap Get it, then Save to Files, then Save. Open the Files app, tap Hybrid Health, then Add Shortcut." : "Tap Get it, then Download. Tap the button beside the web address (it shows a blue arrow), then Downloads, Hybrid Health and Add Shortcut."}
            <div class="k-row">{p.onShare ? <button type="button" class="k-btn" onClick={p.onShare}>Get it</button> : <a class="k-btn" href={p.getUrl} target="_blank" rel="noopener">Get it</a>}<button type="button" class="k-btn" onClick={p.onCopyLink}>Copy link</button></div>
            {p.onIphone ? <small>{p.onShare ? "It can take a few seconds to open. If it doesn't, copy the link and open it in Safari." : "If nothing downloads, copy the link and open it in Safari."}</small> : <small>You're not on an iPhone. Copy the link and open it in Safari there.</small>}
          </li>
          <li>Open iPhone Settings → Apps → Shortcuts → Advanced, and turn on Allow Sharing Large Amounts of Data.</li>
          <li>The first run asks about heart rate, active energy and steps, one at a time. Turn on the switch, tap Allow, and pick Past 30 Days. When it asks to copy, tap Always Allow. It can pause for half a minute between questions.</li>
        </ol>
        <button type="button" class="k-btn k-btn-main" onClick={() => setSetup(false)}>I've done this</button>
      </> : <>
        <ol class="hi-steps">
          <li>Run the Shortcut, and wait until it says Copied. If it says sharing is not allowed, do step 2 of Setup steps.<div class="k-row"><a class="k-btn" href={p.runUrl}>Run the Shortcut</a></div></li>
          <li>Come back here{p.onShare ? " (tap ◀ Hybrid at the top left)" : ""} and add it. If your iPhone asks, tap Paste.</li>
        </ol>
        {res ? res.notes.map((n) => <p key={n} class="k-err" role="alert">{n}</p>) : null}
        {paste ? <label class="k-field">Paste here<textarea rows={4} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label> : null}
        <button type="button" class="k-btn k-btn-main" disabled={busy || (paste && !text.trim())} onClick={() => (paste ? take(text) : read())}>{busy ? "Reading…" : asking ? "Tap Paste when it shows" : "Add it"}</button>
        <div class="k-row">{paste ? null : <button type="button" class="k-btn" onClick={() => setPaste(true)}>Paste it myself</button>}<button type="button" class="k-btn" onClick={() => setSetup(true)}>Setup steps</button></div>
        <p class="k-sub">For heart rate and time, start a workout on your watch when you train, and end it when you finish. Give your phone a minute to catch up.</p>
      </>}
    </Sheet>
  );
}
export function mountHealthImport(c: Element, p: HealthImportProps): void { render(<HealthImport {...p} />, c as unknown as import("preact").ContainerNode); }
