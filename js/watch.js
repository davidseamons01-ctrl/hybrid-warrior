// The watch page: today's lifts, one at a time, and a rest timer. It only ever
// adds sets to the workout history. Settings and the plan belong to the phone.
import { watchView, watchLog, setLoggedFromLog, setDeletedEvent, eventsByMonth, mergeEvents, projectLogs } from "./programming.js?v=h3b3012986fc1";

const KG = 2.2046226, pad = (n) => String(n).padStart(2, "0");
const iso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const clock = (s) => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const denied = (e) => !!e && (e.code === "permission-denied" || /insufficient permissions/i.test(e.message || ""));
const newId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `w_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const button = (cls, text, fn, label) => { const b = el("button", cls, text); b.type = "button"; b.onclick = fn; if (label) b.setAttribute("aria-label", label); return b; };

export const demoPlan = (today) => ({ v: 1, metric: false, step: 5, days: { [today]: { title: "Full body A", week: 1, exs: [
  { name: "Back Squat", rx: "3 × 5", sets: 3, reps: 5, lb: 135, rest: 150, unit: "reps" }, { name: "Bench Press", rx: "3 × 5", sets: 3, reps: 5, lb: 95, rest: 120, unit: "reps" },
  { name: "Plank", rx: "3 × 30 sec", sets: 3, reps: 30, lb: 0, rest: 45, unit: "sec" }, { name: "Easy Run", rx: "20 min", sets: 1, reps: 20, lb: 0, rest: 0, unit: "reps", phone: true }] } } });

export function startWatch(root, { auth, db, demo }) {
  let user = null, plan = null, cloudEvents = {}, mainEvents = [], ready = false, note = "", pick = null, form = null, rest = 0, restTimer = null, offs = [], sending = false;
  const qKey = () => `hw-watch-queue:${user.uid}`;
  const queue = () => { try { return JSON.parse(localStorage.getItem(qKey()) || "[]"); } catch { return []; } };
  const setQueue = (q) => { try { q.length ? localStorage.setItem(qKey(), JSON.stringify(q)) : localStorage.removeItem(qKey()); } catch {} };
  const doc = () => db.collection("hw").doc(user.uid);
  const logs = () => projectLogs(mergeEvents([...mainEvents, ...Object.values(cloudEvents).flat()], queue()));
  const show = (lb) => String(Math.round((plan.metric ? lb / KG : lb) * 10) / 10), unit = () => (plan.metric ? "kg" : "lb");

  function listen() {
    offs = [
      doc().onSnapshot((d) => { const x = (d.exists && d.data()) || {}; plan = x.watch || null; mainEvents = (x.state && x.state.events) || []; ready = true; draw(); }, () => { ready = true; note = "Can't reach your account."; draw(); }),
      doc().collection("history").onSnapshot((q) => { cloudEvents = {}; q.forEach((d) => { cloudEvents[d.id] = d.data().events || []; }); draw(); }, () => {})
    ];
  }
  /** Adds events to the month they belong to. Nothing else in the cloud is touched. */
  async function send() {
    if (demo || sending || !user || !queue().length) return;
    sending = true;
    const batch = queue();
    try {
      for (const [m, evs] of Object.entries(eventsByMonth(batch, new Set()))) {
        const add = (have) => JSON.parse(JSON.stringify(mergeEvents(have || [], evs)));
        try {
          const ref = doc().collection("history").doc(m);
          cloudEvents[m] = await db.runTransaction(async (tx) => { const d = await tx.get(ref), next = add(d.exists && d.data().events); tx.set(ref, { events: next }); return next; });
        } catch (e) {
          if (!denied(e)) throw e;
          mainEvents = await db.runTransaction(async (tx) => { const d = await tx.get(doc()), next = add(d.exists && d.data().state && d.data().state.events); tx.update(doc(), { "state.events": next, by: "watch" }); return next; });
        }
      }
      const sent = new Set(batch.map((e) => e.id));
      setQueue(queue().filter((e) => !sent.has(e.id)));
      note = "";
    } catch { note = "No signal. Saved here, and it will send itself."; }
    sending = false; draw();
    if (queue().length && !note) send();
  }
  const put = (e) => { setQueue([...queue(), e]); draw(); return send(); };

  function startRest(sec) {
    clearInterval(restTimer);
    if (!(sec > 0)) { rest = 0; return; }
    const end = Date.now() + sec * 1000; rest = sec;
    restTimer = setInterval(() => {
      rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (!rest) { clearInterval(restTimer); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); draw(); return; }
      const t = root.querySelector(".w-rest b"); if (t) t.textContent = clock(rest);
    }, 250);
  }

  function signIn() {
    const f = el("form"), mail = el("input"), pw = el("input"), err = el("p", "w-err"); err.setAttribute("role", "alert");
    Object.assign(mail, { type: "email", autocomplete: "username", placeholder: "Email" }); mail.setAttribute("aria-label", "Email");
    Object.assign(pw, { type: "password", autocomplete: "current-password", placeholder: "Password" }); pw.setAttribute("aria-label", "Password");
    const go = el("button", "w-main", "Sign in"); go.type = "submit";
    f.onsubmit = async (e) => {
      e.preventDefault(); err.textContent = ""; go.disabled = true;
      try { await auth.signInWithEmailAndPassword(mail.value.trim(), pw.value); }
      catch (x) { go.disabled = false; err.textContent = /network/i.test(x.code || "") ? "No signal. Try again." : "Email or password didn't match."; }
    };
    f.append(el("h1", "", "Hybrid"), mail, pw, err, go); return f;
  }
  function stepper(label, value, by, set, text) {
    const w = el("div", "w-step"), v = el("b", "", text(value));
    const move = (d) => { value = Math.max(0, value + d); set(value); v.textContent = text(value); };
    w.append(button("", "−", () => move(-by), `Less ${label}`), v, button("", "+", () => move(by), `More ${label}`)); return w;
  }
  function draw() {
    root.textContent = "";
    if (!user && !demo) { root.append(signIn()); return; }
    if (!ready) { root.append(el("p", "", "Loading…")); return; }
    const today = iso(), v = watchView(plan, logs(), today);
    if (note) { const n = el("p", "w-note", note); n.setAttribute("role", "status"); root.append(n); }
    if (v.state !== "day") {
      root.append(el("h1", "", v.state === "rest" ? "Rest day" : "Open the app on your phone"));
      root.append(el("p", "", v.state === "rest" ? "Nothing planned today." : v.state === "stale" ? "It sends this week's workouts here." : "Sign in there once and your workouts show up here."));
      return;
    }
    const i = pick != null && v.rows[pick] ? pick : v.next;
    root.append(el("h1", "", v.title));
    if (i < 0) { root.append(el("p", "w-done", "All your sets are done.")); const p = v.rows.filter((r) => r.phone && !r.done); if (p.length) root.append(el("p", "", `Still to do on your phone: ${p.map((r) => r.name).join(", ")}.`)); }
    else {
      const x = v.rows[i], n = x.done + 1, key = `${i}:${x.done}`;
      if (!form || form.key !== key) form = { key, reps: x.last ? x.last.reps : x.reps, lb: x.last ? x.last.lb : x.lb };
      const c = el("section", "w-card");
      c.append(el("h2", "", x.name), el("p", "", x.phone ? `${x.rx}. Start this one on your phone.` : n > x.sets ? `${x.sets} sets done. Extra set` : `Set ${n} of ${x.sets} · plan ${x.rx}`));
      if (!x.phone) {
        const by = plan.metric ? plan.step * KG : plan.step;
        if (x.lb > 0 || form.lb > 0) c.append(stepper("weight", form.lb, by, (y) => { form.lb = y; }, (y) => `${show(y)} ${unit()}`));
        c.append(stepper(x.unit === "sec" ? "time" : "reps", form.reps, x.unit === "sec" ? 5 : 1, (y) => { form.reps = y; }, (y) => `${y} ${x.unit === "sec" ? "sec" : y === 1 ? "rep" : "reps"}`));
        const log = (feel) => {
          if (!(form.reps > 0)) return;
          const l = watchLog(x, plan.days[today].week, today, newId(), form.reps, Math.round(form.lb * 100) / 100, feel), last = n >= x.sets;
          form = null; if (last) pick = null;
          startRest(x.rest); put(setLoggedFromLog(l));
        };
        c.append(button("w-main", `Log set ${n}`, () => log("ok")));
        const r = el("div", "w-two"); r.append(button("", "Too easy", () => log("easy")), button("", "Too hard", () => log("hard"))); c.append(r);
        if (x.ids.length) c.append(button("w-link", "Undo last set", () => { form = null; startRest(0); put(setDeletedEvent(x.ids[x.ids.length - 1])); }));
      }
      if (rest > 0) { const t = el("div", "w-rest"); t.append(el("span", "", "Rest"), el("b", "", clock(rest)), button("", "Skip", () => { startRest(0); draw(); })); root.append(t); }
      root.append(c);
    }
    const list = el("div", "w-list");
    v.rows.forEach((r, k) => { const b = button(k === i ? "on" : "", "", () => { pick = k; form = null; draw(); }); b.append(el("span", "", r.name), el("small", "", r.phone ? (r.done ? "done" : "phone") : `${r.done}/${r.sets}`)); list.append(b); });
    root.append(list);
    if (!demo) root.append(button("w-link", "Sign out", () => auth.signOut()));
  }

  if (demo) { user = { uid: "demo" }; plan = demo; ready = true; draw(); return { send, draw }; }
  auth.onAuthStateChanged((u) => {
    offs.forEach((f) => { try { f(); } catch {} }); offs = [];
    user = u || null; plan = null; cloudEvents = {}; mainEvents = []; ready = false; pick = null; form = null; note = "";
    draw(); if (user) { listen(); send(); }
  });
  globalThis.addEventListener("online", () => send());
  document.addEventListener("visibilitychange", () => { if (!document.hidden && user) { draw(); send(); } });
  return { send, draw };
}
