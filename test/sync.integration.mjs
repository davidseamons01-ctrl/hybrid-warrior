// Sync regression test (docs/repair-plan.md items 3, 4 and 5).
//
// Boots the real ui.js once per simulated phone against one fake Firestore
// with transactions, a no-signal switch and a "subcollection denied" switch.
//
// Run: node test/sync.integration.mjs
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("✓ " + m); } else { fail++; console.log("✗ " + m); } };
const flush = (ms = 15) => new Promise((r) => setTimeout(r, ms));

// ── The cloud ──
const cloud = new Map(), listeners = new Set();
let online = true, denyHistory = false;
const err = (code) => Object.assign(new Error(code), { code });
const guard = (path) => { if (!online) throw err("unavailable"); if (denyHistory && path.includes("/history")) throw err("permission-denied"); };
const snap = (path) => ({ id: path.split("/").pop(), exists: cloud.has(path), data: () => clone(cloud.get(path)), metadata: { fromCache: false, hasPendingWrites: false } });
const docRef = (path) => ({
  path, get: async () => { guard(path); return snap(path); },
  set: async (v) => { guard(path); cloud.set(path, clone(v)); },
  onSnapshot: (fn) => { const l = { path, fn, doc: true }; listeners.add(l); return () => listeners.delete(l); },
  collection: (n) => colRef(path + "/" + n)
});
const kids = (path) => [...cloud.keys()].filter((k) => k.startsWith(path + "/") && !k.slice(path.length + 1).includes("/")).map(snap);
const colRef = (path) => ({ doc: (id) => docRef(path + "/" + id), get: async () => { guard(path); return kids(path); }, onSnapshot: (fn) => { const l = { path, fn }; listeners.add(l); return () => listeners.delete(l); } });
const deliver = () => { for (const l of [...listeners]) l.fn(l.doc ? snap(l.path) : kids(l.path)); };
const db = {
  enablePersistence: async () => {}, collection: (n) => colRef(n),
  runTransaction: async (fn) => { const w = []; const r = await fn({ get: async (ref) => { guard(ref.path); return snap(ref.path); }, set: (ref, v) => { guard(ref.path); w.push([ref.path, clone(v)]); }, update: (ref, v) => { guard(ref.path); const d = clone(cloud.get(ref.path)); for (const [k, x] of Object.entries(v)) { const ks = k.split("."), last = ks.pop(); ks.reduce((o, y) => (o[y] ||= {}), d)[last] = clone(x); } w.push([ref.path, d]); } }); for (const [p, v] of w) cloud.set(p, v); return r; }
};
const authFn = () => ({ setPersistence: async () => {}, signOut: async () => {}, onAuthStateChanged() {} });
authFn.Auth = { Persistence: { LOCAL: "local" } };
globalThis.firebase = { app() {}, apps: [], initializeApp: () => ({}), auth: authFn, firestore: () => db };

// ── The phones: one page, but separate storage and a separate copy of the app ──
const win = new Window({ url: "http://app.example/#train" });
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
win.document.body.innerHTML = html.slice(html.indexOf("<body"), html.indexOf("</body>")).replace(/^<body[^>]*>/, "").replace(/<script[\s\S]*?<\/script>/g, "");
let phone = null;
const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
for (const k of ["document", "location", "history", "navigator", "sessionStorage", "HTMLElement", "Element", "Node", "Event", "MutationObserver", "DOMParser", "XMLSerializer"]) set(k, win[k]);
for (const k of ["getComputedStyle", "matchMedia"]) set(k, win[k].bind(win));
set("requestAnimationFrame", (f) => setTimeout(f, 0)); set("cancelAnimationFrame", clearTimeout); set("scrollTo", () => {});
set("localStorage", { getItem: (k) => (phone.has(k) ? phone.get(k) : null), setItem: (k, v) => phone.set(k, String(v)), removeItem: (k) => phone.delete(k) });
set("fetch", () => new Promise(() => {})); set("window", globalThis);
set("addEventListener", () => {}); set("removeEventListener", () => {});
console.warn = () => {}; console.error = () => {};

let n = 0;
async function boot(storage) {
  phone = storage; listeners.clear();
  const ui = await import("../js/ui.js?phone=" + ++n);
  await ui.initFB({ apiKey: "x" });
  return ui;
}
const settle = async (ui) => { await ui.cloudPush(); await flush(); };
const log = (ui, exercise, date, w = 100) => { ui.recordLoggedSet({ date, exercise, aW: w, aR: 5, aS: 1 }); return ui.persist(); };
const names = (ui) => ui.S.logs.map((l) => l.exercise).sort().join();
const seed = (o = {}) => JSON.stringify({ v: 7, profile: { onboarded: true, weight: 180, name: "Ana", bench1RM: 200 }, schedule: { days: [1, 3, 5], sessionMin: 60 }, program: { week: 1, start: "2026-01-05", weekAnchor: { iso: "2026-01-05", week: 1 } }, planId: 13, logs: [], ...o });
const A = { uid: "ana", email: "a@example.test" }, B = { uid: "ben", email: "b@example.test" };
const months = () => [...cloud.keys()].filter((k) => k.startsWith("hw/ana/history/"));

// ── 3. Workouts survive a failed save and a relaunch ──
const p1 = new Map([["hw5", seed({ logs: [{ id: "old", date: "2026-01-05", exercise: "Old Set", aW: 90, aR: 5, aS: 1 }] })]]);
let ui = await boot(p1);
await ui.enterApp(A); await settle(ui);
ok(names(ui) === "Old Set" && !p1.has("hw5") && p1.has("hw5:ana"), "data from the old version moves to the signed-in account");
ok(months().join() === "hw/ana/history/2026-01" && !cloud.get("hw/ana").state.events && !cloud.get("hw/ana").state.logs, "history is stored by month, not in the main document");
online = false;
await log(ui, "Set 1", "2026-01-07"); await log(ui, "Set 2", "2026-02-02"); await flush();
ok(p1.get("hw5-unsynced:ana") === "1", "sets logged with no signal are marked unsynced");
online = true;
ui = await boot(p1); // closed and reopened
ok(names(ui) === "Old Set,Set 1,Set 2", "the reopened app still has them");
await ui.enterApp(A); await settle(ui);
ok(names(ui) === "Old Set,Set 1,Set 2" && months().length === 2, "opening against an older cloud copy keeps them, then uploads them");
ok(!p1.has("hw5-unsynced:ana"), "and marks the phone synced");

// ── Two phones at once ──
const p2 = new Map();
const ui2 = await boot(p2); await ui2.enterApp(A); await flush();
ok(names(ui2) === "Old Set,Set 1,Set 2" && ui2.S.profile.name === "Ana", "a new phone gets the history and settings");
online = false; phone = p1; await log(ui, "From phone 1", "2026-02-03"); await flush(); phone = p2; await log(ui2, "From phone 2", "2026-02-03"); await flush();
online = true; await settle(ui2); phone = p1; await settle(ui); phone = p2; await ui2.cloudPullOnce();
ok(names(ui) === names(ui2) && ui.S.logs.length === 5, "sets logged on two offline phones both arrive on both");
ui2.tombstoneLogs((l) => l.exercise === "Set 1"); await ui2.persist(); await settle(ui2);
phone = p1; await ui.cloudPullOnce(); await settle(ui);
ok(!names(ui).includes("Set 1"), "a deleted set stays deleted on the other phone");
const id = ui.S.logs.find((l) => l.exercise === "Set 2").id;
ui.editLog(id, { date: "2026-01-20", aW: 140 }); await ui.persist(); await settle(ui);
phone = p2; await ui2.cloudPullOnce(); await log(ui2, "After", "2026-02-04"); await settle(ui2);
const moved = ui2.S.logs.find((l) => l.id === id);
ok(moved.date === "2026-01-20" && moved.aW === 140, "a moved and corrected set stays moved after the next log");
const keep = ui2.S.events.slice(); ui2.tombstoneLogs((l) => l.exercise === "After"); await ui2.persist(); await settle(ui2);
ui2.revertHistory(keep); await ui2.persist(); await settle(ui2); await ui2.cloudPullOnce();
ok(ui2.S.logs.filter((l) => l.exercise === "After").length === 1, "undoing a delete that already synced brings the set back");

// ── 4. Deleted settings stay deleted ──
phone = p1; await ui.cloudPullOnce();
await ui.pauseProgram(7); ui.S.scheduleOverrides = { "2030-01-07": { slot: null }, "2030-01-08": { slot: "HP" } }; await ui.persist(); await settle(ui);
await ui.resumeProgramNow(); delete ui.S.scheduleOverrides["2030-01-07"]; await ui.persist(); await settle(ui);
ui = await boot(p1); await ui.enterApp(A); await settle(ui);
ok(!ui.S.program.pause, "a break that was ended does not come back after a relaunch");
ok(Object.keys(ui.S.scheduleOverrides).join() === "2030-01-08", "a removed schedule change does not come back");
phone = p2; await ui2.cloudPullOnce();
ok(!ui2.S.program.pause && Object.keys(ui2.S.scheduleOverrides).join() === "2030-01-08", "and is gone on the other phone too");
phone = p1; ui.S.profile.name = "Newest"; await ui.persist(); await settle(ui);
phone = p2; ui2.S.schedule.sessionMin = 45; await ui2.persist(); await settle(ui2);
ok(ui2.S.profile.name === "Newest" && cloud.get("hw/ana").state.schedule.sessionMin === 45, "changes to different settings on two phones are both kept");
const many = ui2.S.logs.length; ui2.parkCurrentProgram(); await log(ui2, "While parked", "2026-02-06"); ui2.resumeParkedProgram(ui2.S.parkedPrograms[0].id);
ok(ui2.S.logs.length === many + 1 && !ui2.S.parkedPrograms[0].events, "returning to a parked plan keeps every workout");
await ui2.persist(); await settle(ui2);

// ── 5. Accounts do not mix ──
online = false; phone = p2; await log(ui2, "Ana unsynced", "2026-02-07"); await flush();
await ui2.doSignOut();
ok(!ui2.S.logs.length && !ui2.S.profile.onboarded && !ui2.currentUser, "signing out clears the previous person from the app");
online = true;
await ui2.enterApp(B); await flush();
ok(!ui2.S.logs.length && ui2.S.profile.name === "" && ui2.S.profile.weight === 0, "the next account sees nothing from the previous one");
ui2.S.profile.onboarded = true; ui2.S.profile.name = "Ben"; await log(ui2, "Ben set", "2026-02-07"); await settle(ui2);
ok(!JSON.stringify([...cloud].filter(([k]) => k.startsWith("hw/ben"))).includes("Ana"), "nothing from the previous account is uploaded to it");
await ui2.doSignOut(); await ui2.enterApp(A); await settle(ui2);
ok(names(ui2).includes("Ana unsynced") && ui2.S.profile.name === "Newest", "signing back in restores the first account, including unsynced sets");
ok(JSON.stringify([...cloud].filter(([k]) => k.startsWith("hw/ana"))).includes("Ana unsynced"), "and those sets then upload");

// ── No cloud library at all ──
const uiOff = await boot(p2);
ok(uiOff.openLocalCopy() && names(uiOff).includes("Ana unsynced"), "with no cloud library the app opens on the saved copy");
await log(uiOff, "Offline launch", "2026-02-08");
ui = await boot(p2); await ui.enterApp(A); await settle(ui);
ok(names(ui).includes("Offline launch") && !p2.has("hw5-unsynced:ana"), "sets from that session upload next time");

// ── Opening before sign-in has finished ──
{
  const el = (id) => document.getElementById(id), shown = (id) => el(id).style.display !== "none";
  ui = await boot(new Map());
  ok(!ui.openKnownAccount(), "a phone nobody has used waits for sign-in");
  ui = await boot(new Map([["hw5", seed()]]));
  ok(!ui.openKnownAccount(), "so does a phone that has never synced");
  ui = await boot(p2);
  ok(ui.openKnownAccount() && shown("app") && !shown("authScreen") && names(ui).includes("Offline launch"), "a known phone shows the plan before sign-in finishes");
  await log(ui, "Early set", "2026-02-09");
  await ui.enterApp(A); await settle(ui);
  ok(shown("app") && !shown("authScreen") && names(ui).includes("Early set") && !p2.has("hw5-unsynced:ana"), "a set logged before sign-in finished is kept and uploads");
  ui = await boot(p2); ui.openKnownAccount(); ui.closeEarlyAccount();
  ok(!shown("app") && !shown("mainNav") && shown("authScreen"), "if that account is no longer signed in, the plan is hidden again");
  await ui.enterApp(B); await settle(ui);
  ok(!names(ui).includes("Early set") && ui.S.profile.name === "Ben", "and someone else signing in sees only their own");
  await ui.doSignOut();
  ok(!ui.openKnownAccount(), "after signing out nothing opens early");
}

// ── Live rules that don't allow the history subcollection yet ──
cloud.clear(); denyHistory = true;
const p3 = new Map([["hw5", seed()]]);
ui = await boot(p3); await ui.enterApp(A); await log(ui, "Fallback", "2026-03-01"); await settle(ui);
ok(cloud.get("hw/ana").state.events.length === 1 && !p3.has("hw5-unsynced:ana"), "without the new rules, history stays in the main document");
denyHistory = false;
ui = await boot(p3); await ui.enterApp(A); await settle(ui);
ok(months().length === 1 && !cloud.get("hw/ana").state.events, "and moves to months once the rules allow it");
// An older copy of the app writes sets into the main document.
const m = cloud.get("hw/ana"); m.by = "old"; m.state.logs = [{ id: "w1", date: "2026-03-02", exercise: "Old app set", aW: 50, aR: 5, aS: 1 }];
deliver(); await flush(); await settle(ui);
ok(names(ui).includes("Old app set") && JSON.stringify(cloud.get("hw/ana/history/2026-03")).includes("Old app set"), "a set saved by an older copy of the app is kept");

// ── The watch only adds sets ──
{
  online = true; denyHistory = false; cloud.clear();
  const store = new Map([["hw5:ana", seed()]]), realUi = await boot(store);
  await realUi.enterApp(A); await realUi.persist(); await settle(realUi);
  const today = new Date(), day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const sent = cloud.get("hw/ana").watch;
  ok(sent && Object.keys(sent.days).length === 8 && sent.days[day], "the phone leaves the next 8 days for the watch");
  const main = clone(cloud.get("hw/ana"));
  main.watch.days[day] = { title: "Test day", week: 1, exs: [{ name: "Back Squat", rx: "2 × 5", sets: 2, reps: 5, lb: 100, rest: 0, unit: "reps" }] };
  cloud.set("hw/ana", main);
  const { startWatch } = await import("../js/watch.js");
  const root = document.createElement("div"); let signedIn;
  const watch = startWatch(root, { db, auth: { onAuthStateChanged: (f) => { signedIn = f; }, signOut() {} } });
  const press = async (t) => { const b = [...root.querySelectorAll("button")].find((x) => x.textContent === t || x.getAttribute("aria-label") === t); if (!b) throw new Error("no button " + t + ": " + root.textContent); b.click(); await flush(); };
  // The phone refreshes the plan whenever it syncs; put the test day back each time.
  const refresh = async () => { deliver(); await flush(); await settle(realUi); cloud.set("hw/ana", { ...cloud.get("hw/ana"), watch: main.watch }); deliver(); await flush(); };
  signedIn(null); ok(!!root.querySelector("input[type=password]"), "the watch asks you to sign in");
  signedIn(A); deliver(); await flush();
  ok(/Back Squat/.test(root.textContent) && /Set 1 of 2/.test(root.textContent), "the watch shows today's lifts");
  await press("More reps"); await press("Log set 1"); await refresh();
  ok(/Set 2 of 2/.test(root.textContent) && realUi.S.logs.some((l) => l.exercise === "Back Squat" && l.aR === 6 && l.aW === 100 && l.date === day), "a set logged on the watch reaches the phone");
  ok(cloud.get("hw/ana").state.profile.weight === 180 && cloud.get("hw/ana").state.profile.bench1RM === 200, "settings are untouched");
  online = false; await press("Log set 2");
  ok(/All your sets are done/.test(root.textContent) && /No signal/.test(root.textContent), "no signal: the set is kept on the watch");
  online = true; await watch.send(); await refresh();
  ok(realUi.S.logs.filter((l) => l.exercise === "Back Squat").length === 2, "and sent when the signal is back, once");
  await press("Back Squat2/2"); await press("Undo last set"); await refresh();
  ok(realUi.S.logs.filter((l) => l.exercise === "Back Squat").length === 1, "undo on the watch removes it on the phone too");
  denyHistory = true; const before = clone(cloud.get("hw/ana").state);
  await press("Log set 2"); const after = clone(cloud.get("hw/ana").state), n2 = (after.events || []).length; delete after.events; delete before.events;
  ok(n2 === 1 && JSON.stringify(after) === JSON.stringify(before), "with older cloud rules it adds to the main document and changes nothing else");
  denyHistory = false;
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
