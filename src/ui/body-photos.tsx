// Body photos: kept on this device, never uploaded. First and latest side by side.
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

export interface BodyPhotosProps {
  dates: () => Promise<string[]>;
  url: (date: string) => Promise<string>;   // "" when it can't be opened
  add: (file: File) => Promise<boolean>;
  remove: (date: string) => Promise<boolean>;
  label: (date: string) => string;
}
function Shot({ p, date, dates, pick, name }: { p: BodyPhotosProps; date: string; dates: string[]; pick: (d: string) => void; name: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { let on = true, u = ""; setSrc(null); p.url(date).then((x) => { u = x; if (on) setSrc(x); else if (x) URL.revokeObjectURL(x); }); return () => { on = false; if (u) URL.revokeObjectURL(u); }; }, [date]);
  return (
    <figure class="ph-shot">
      {src ? <img src={src} alt={`Body photo from ${p.label(date)}`} /> : <div class="ph-empty">{src === "" ? "Can't open this photo" : "Loading…"}</div>}
      <figcaption><label class="k-field">{name}<select value={date} onChange={(e) => pick((e.target as HTMLSelectElement).value)}>{dates.map((d) => <option key={d} value={d} selected={d === date}>{p.label(d)}</option>)}</select></label></figcaption>
    </figure>
  );
}
export function BodyPhotos(p: BodyPhotosProps) {
  const [dates, setDates] = useState<string[] | null>(null), [a, setA] = useState(""), [b, setB] = useState(""), [msg, setMsg] = useState("");
  const load = async (latest = false) => { const d = await p.dates(); setDates(d); setA((x) => (d.includes(x) ? x : d[0] || "")); setB((x) => (!latest && d.includes(x) ? x : d[d.length - 1] || "")); };
  useEffect(() => { load().catch(() => setDates([])); }, []);
  const add = async (e: Event) => { const el = e.target as HTMLInputElement, f = el.files && el.files[0]; if (!f) return; setMsg("Saving…"); const ok = await p.add(f).catch(() => false); setMsg(ok ? "Saved on this device." : "That photo didn't save."); el.value = ""; load(true); };
  if (!dates) return null;
  return (
    <div class="ph">
      <p class="k-sub">Photos stay on this device. They aren't uploaded or backed up, and clearing the browser's data deletes them. One photo a day.</p>
      {dates.length ? <div class="ph-pair">
        {dates.length > 1 ? <Shot p={p} date={a} dates={dates} pick={setA} name="Before" /> : null}
        <Shot p={p} date={b} dates={dates} pick={setB} name={dates.length > 1 ? "After" : "Photo"} />
      </div> : null}
      <label class="k-btn ph-add">{dates.length ? "Add today's photo" : "Add your first photo"}<input type="file" accept="image/*" onChange={add} /></label>
      {dates.length ? <button type="button" class="k-btn k-btn-danger" onClick={async () => { if (await p.remove(b)) { setMsg("Photo deleted."); load(); } }}>Delete the {p.label(b)} photo</button> : null}
      <p class="k-sub" role="status">{msg}</p>
    </div>
  );
}
export function mountBodyPhotos(c: Element, p: BodyPhotosProps): void { render(<BodyPhotos {...p} />, c as unknown as import("preact").ContainerNode); }
