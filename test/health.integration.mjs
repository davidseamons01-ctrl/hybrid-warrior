// Apple Health import through the real app: a copied reading becomes a workout
// on the right day, and reading it again never adds to it.
// Run: node test/health.integration.mjs
process.env.TZ = "America/Denver";
const RealDate = Date; let T0 = new RealDate("2026-01-05T10:00:00").getTime(); // a Monday
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(T0); }
  static now() { return T0; }
};
const setDay = (isoDay) => { T0 = new RealDate(isoDay + "T10:00:00").getTime(); };
const addDays = (isoDay, n) => { const d = new RealDate(isoDay + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const store = new Map();
const { Window } = await import("happy-dom");
const { readFileSync } = await import("node:fs");
const win = new Window({ url: "http://app.example/#train" });
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
win.document.body.innerHTML = html.slice(html.indexOf("<body"), html.indexOf("</body>")).replace(/^<body[^>]*>/, "").replace(/<script[\s\S]*?<\/script>/g, "");
const setGlobal = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
for (const k of ["document", "location", "history", "navigator", "sessionStorage", "HTMLElement", "Element", "Node", "Event", "MutationObserver", "DOMParser", "XMLSerializer"]) setGlobal(k, win[k]);
for (const k of ["getComputedStyle", "matchMedia"]) setGlobal(k, win[k].bind(win));
setGlobal("requestAnimationFrame", (f) => setTimeout(f, 0)); setGlobal("cancelAnimationFrame", clearTimeout); setGlobal("scrollTo", () => {});
setGlobal("localStorage", { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) });
setGlobal("fetch", () => new Promise(() => {})); setGlobal("window", globalThis);
setGlobal("addEventListener", win.addEventListener.bind(win)); setGlobal("removeEventListener", win.removeEventListener.bind(win));
globalThis.firebase = { app() {}, apps: [], initializeApp: () => ({}), auth: () => ({ onAuthStateChanged() {} }), firestore: () => ({}) };

const ui = await import("../js/ui.js");
const core = await import("../js/programming.js");
const { S } = ui;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("✓ " + m); } else { fail++; console.log("✗ " + m); } };
const isRun = (eid) => ((ui.exById(eid) || {}).tags || []).includes("running");

Object.assign(S.profile, { weight: 180, bench1RM: 150, squat1RM: 200, dead1RM: 260, run4mi: 2400, onboarded: true, sex: "male" });
S.profile.prefs = { equipment: "gym", experienceMonths: 12, units: "imperial", uiMode: "pro", lifeStage: "general" };
S.planId = 13;


const MIN = 60_000, at = (hm) => new RealDate(`2026-03-10T${hm}:00`).getTime();
const stamp = (ms) => new RealDate(ms - 6 * 60 * MIN).toISOString().slice(0, 19) + "-06:00"; // Denver, summer time
const now = (hm) => { T0 = at(hm); };
const every = (from, to, sec, f) => { const o = []; for (let t = at(from), i = 0; t <= at(to); t += sec * 1000, i++) o.push(f(t, i)); return o; };
const copy = ({ hr = [], cal = [], steps = [] }, clock) => ["HYBRID HEALTH 1", "#now", stamp(at(clock)),
  ...(hr.length ? ["#hr.start", ...hr.map((x) => stamp(x[0])), "#hr.value", ...hr.map((x) => x[1])] : []),
  ...(cal.length ? ["#cal.start", ...cal.map((x) => stamp(x[0])), "#cal.end", ...cal.map((x) => stamp(x[1])), "#cal.value", ...cal.map((x) => x[2]), "#cal.unit", ...cal.map(() => "kcal"), "#cal.source", ...cal.map(() => "Test’s Apple Watch")] : []),
  ...(steps.length ? ["#steps.start", ...steps.map((x) => stamp(x[0])), "#steps.end", ...steps.map((x) => stamp(x[1])), "#steps.value", ...steps.map((x) => x[2]), "#steps.source", ...steps.map((x) => x[3])] : [])].join("\n");

setDay("2026-03-10"); S.events = []; S.logs = [];
const hr = [...every("07:00", "16:55", 300, (t) => [t, 62]), ...every("17:00", "17:50", 5, (t, i) => [t, i % 2 ? 128 : 132])];
const cal = every("07:00", "17:59", 60, (t) => [t, t + MIN, t >= at("17:00") && t < at("17:50") ? "8" : "1"]);
const steps = [[at("08:00"), at("08:10"), "1,000", "Test’s Apple Watch"], [at("08:00"), at("08:10"), "950", "iPhone"], [at("12:00"), at("12:05"), "400", "iPhone"]];

now("18:00");
S.healthLog = [{ date: "2026-03-10", cal: 0, exMin: 0, steps: 700 }];
const r = await ui.addHealth(copy({ hr, cal, steps }, "18:00"));
const w = S.watchWorkouts[0];
ok(r.ok && S.watchWorkouts.length === 1 && w.date === "2026-03-10" && w.min === 50 && w.avg === 130 && w.max === 132 && w.cal === 400, `the workout is found: ${JSON.stringify(w)}`);
ok(ui.todaySteps() === 1400, `phone, watch and typed-in steps aren't counted twice (${ui.todaySteps()})`);
ok(S.healthLog.find((x) => x.src === "apple").cal === 1010, `active calories for the day (${S.healthLog.find((x) => x.src === "apple").cal})`);
ok(ui.watchLines("2026-03-10")[0] === "50 min · 130 bpm average · 132 highest · 400 active cal", ui.watchLines("2026-03-10")[0]);
const before = JSON.stringify([S.watchWorkouts, S.healthLog]);
await ui.addHealth(copy({ hr, cal, steps }, "18:00"));
ok(JSON.stringify([S.watchWorkouts, S.healthLog]) === before, "adding the same copy again changes nothing");
ok(ui.buildSessionSummaryProps && !/watchWorkouts|bpm/.test(JSON.stringify(ui.buildSocialProps())), "heart rate never reaches Community");

for (const [t, name] of [["hello", "other text"], ["", "an empty clipboard"]]) { const x = await ui.addHealth(t); ok(!x.ok && /Run the Shortcut/.test(x.notes[0]) && JSON.stringify([S.watchWorkouts, S.healthLog]) === before, `${name} is refused and changes nothing`); }
now("18:01"); { const x = await ui.addHealth(copy({}, "18:01")); ok(!x.ok && /no readings/.test(x.notes[0]), "a Shortcut without permission says where to allow it"); }
{ const old = copy({ hr }, "18:00"); setDay("2026-03-12"); const x = await ui.addHealth(old); ok(!x.ok && /more than a day old/.test(x.notes[0]), "an old copy is refused"); }

{ const h = core.readHealth(readFileSync(new URL("./fixtures/hybrid-health.txt", import.meta.url), "utf8")), t = RealDate.parse("2026-12-28T18:00:00-07:00");
  ok(!h.missing.length && h.hr.map((p) => (p.t - t) / 1000 + ":" + p.v).join() === "5:118,10:121.5,15:125" && h.cal.map((c) => c.v).join() === "7.25,1008.1" && h.steps[0].v === 412, "reads real Shortcuts output (the --test build, run on macOS 27)"); }

// No workout on the watch: the sets logged in the app give the time.
S.watchWorkouts = []; S.healthLog = []; now("18:00");
S.events = ["17:00", "17:20", "17:40"].map((hm, i) => ({ id: "e" + i, ts: at(hm), type: "SetLogged", logId: "l" + i, date: "2026-03-10", exercise: "Barbell Bench Press", weight: 100, reps: 5, sets: 1 })); ui.reprojectLogs();
{ const x = await ui.addHealth(copy({ hr: every("07:00", "17:55", 300, (t) => [t, 90]) }, "18:00"));
  ok(x.ok && S.watchWorkouts[0].rough && S.watchWorkouts[0].min === 40 && /start a workout on your watch/.test(x.notes[0]), "without a watch workout the time is a labelled estimate");
  ok(/active calories, steps/.test(x.notes[1]), `says what is missing: ${x.notes[1]}`); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
