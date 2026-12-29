# Repair plan

From the code analysis on 2026-12-28, against commit `a60d25a`. Line numbers refer to that commit.

**Status, 2026-12-28:** all 16 items are fixed in the code. Nothing is released yet. Tests: `workout-logging`, `sync` and `profiles` in `test/*.integration.mjs`, plus the unit tests.

**Still open**

- [ ] **Database rules (9) are not deployed or tested.** Compare `firestore.rules` with the live Firebase console first. The rules tests can't run on this Mac: Java doesn't work and the Firebase packages are missing.
- [ ] Until the new rules are live, history stays in the single large document. It moves to monthly documents by itself afterwards.
- [ ] Sync has only been tested against a stand-in cloud, not live Firebase or two real phones.
- [ ] The watch page is rebuilt, but not tried on a real watch or live Firebase. It shows today's lifts, adds sets and has a rest timer; runs stay on the phone.
- [x] Old interval paces and sets saved ahead of their date: Progress → Workout history now spots them and offers a fix. Nothing changes until you press it. **Limit:** a set saved to a past date by mistake looks the same as one entered late, so it can't be spotted. "Wrong day? Move it" on that day still fixes it.

**How each item was checked**

- **Run**: reproduced by running the real `js/ui.js` in a separate copy with browser stubs.
- **Read**: confirmed by reading the code.
- **Suspected**: plausible, not proven.

Nothing in this list was tested on a phone or against live Firebase data.

## Order of work

1. **Workout bugs:** 1, 2, 6, 11, 12. Small fixes that affect every session or your history.
2. **Data safety:** 3, 4, 5, together, with sync tests. Export a JSON backup first.
3. **Running:** 7.
4. **Program weeks:** 8. Needs a decision on what "week" means.
5. **Database rules and smaller bugs:** 9, 10.
6. **Program bugs:** 13–16, found in the program review. Do 13 and 16 before anyone else starts a plan. Details in `docs/program-review.md`.

Larger design changes are in `docs/redesign-plan.md`.

## Critical

### [x] 1. Sets open at the last logged weight, not today's target

- **Where:** `js/ui.js:5454` (`buildSessionPlayerProps`)
- **Problem:** `weightLb` comes from `S.lastLiftByEid` and only falls back to `ex.target`. This bypasses deloads, circuits and readiness easing. In one test, a deload squat prescribed at 115 lb opened at 275. Coached mode hides the target. Outside home-gym sessions, the plate hint is worked out from the target, so it can disagree with the weight shown.
- **Fix:** open at `ex.target`, falling back to the last weight only when there is no target. Show the last weight as a hint. Calculate plates from the displayed weight.
- **Done when:** a deload, a circuit and an eased session each open at the prescribed load, and the plates match it.
- **Size:** small. **Checked:** run, read.

### [x] 2. Logging a set freezes without signal

- **Where:** `js/ui.js:369` (`persist`), `js/ui.js:455` (`cloudPush`), `js/ui.js:5437` (`playerLogSet`), `src/ui/session-player.tsx:176` (`logCurrent`)
- **Problem:** each set waits for Firestore's `set()`, which does not resolve offline. The set is saved locally, but the button stays on "Saving…" and the rest timer never starts.
- **Fix:** save locally, return immediately, and sync in the background.
- **Done when:** with a cloud write that never resolves, logging a set still starts the rest timer straight away.
- **Size:** small. **Checked:** run, read.

### [x] 3. Reopening the app can erase workouts

**Fixed:** startup merges history by event instead of replacing it, old snapshots are no longer replayed, and history is stored by month once the new rules are live.

- **Where:** `js/ui.js:480` (`cloudPullOnce`), `js/ui.js:342` (`merge`), `js/ui.js:461` (retry queue)
- **Problem:** `merge` replaces arrays, so startup overwrites local events with the cloud copy. Only the live listener (`js/ui.js:442`) uses `mergeEvents`. If an earlier cloud save failed, those sets are lost; in a simulated failure, 3 sets became 1. The retry queue also replays older snapshots after newer ones.
- **Likely trigger:** all history lives in one document, and Firestore's limit is 1 MiB. Estimated reach: about 3,000 sets, or 1,000–1,500 with a parked program.
- **Fix:** use `mergeEvents` at startup, and stop replaying old snapshots over new state (small). Then store events outside the single document (large).
- **Done when:** local sets missing from the cloud survive a relaunch and are uploaded afterwards.
- **Size:** small, then large. **Checked:** loss by run and read; queue order by read; document size is an estimate.

## High

### [x] 4. Deleted settings come back

**Fixed:** settings carry a time stamp, so a removal wins over an older copy on another phone.

- **Where:** `js/ui.js:461`, `js/ui.js:480`
- **Problem:** cloud writes use `merge:true` and startup merges too, so removed keys survive. A program resumed after a vacation can return to paused, and a deleted schedule override can return.
- **Fix:** write the full state without `merge:true`, and make startup respect deletions.
- **Done when:** resuming a paused program and deleting an override both survive a relaunch.
- **Size:** medium. **Checked:** run, read.

### [x] 5. Accounts can mix on a shared device

**Fixed:** each account has its own saved copy, and signing out clears the app. Unsynced sets are kept and upload when that person signs back in.

- **Where:** `js/ui.js:510` (`doSignOut`), `js/ui.js:474` (`cloudPullOnce`)
- **Problem:** sign-out leaves state in memory and in the shared `hw5` storage key. The next account sees the previous person's profile, weight and logs, and uploads them.
- **Fix:** key local storage by user ID and reset state when the account changes. Existing `hw5` data needs a migration. Unsynced work must not be discarded at sign-out.
- **Done when:** account B sees nothing from account A, and A's data is intact on signing back in.
- **Size:** small to medium. **Checked:** run with simulated accounts, read.

### [x] 6. "Too easy / Too hard" does not change future weights

- **Where:** `js/ui.js:5431` writes `outcome`; `js/ui.js:7097` and `js/ui.js:7190` read `liftFeel`
- **Problem:** all three answers produce the same next load.
- **Fix:** save `liftFeel` as well as `outcome`. That was not enough: the end-of-session step ignored "easy" and only used "hard" when reps were missed. Ratings now move the next load by up to +2.5% or −4% per session. An easy deload never raises it.
- **Done when:** a test shows that the answers lead to different next loads.
- **Size:** small. **Checked:** run, read.

### [x] 7. Running feedback is broken

**Fixed:** a timed run player records distance, time, effort, heart rate and shoe. Fitness tests update the training paces, and deleting a test puts the old ones back.

- **Where:** `js/ui.js:6033`, `js/ui.js:5469`, `js/ui.js:5003`–`5030`
- **Problems:**
  - The "Log fitness test" button (`#run-test-btn`) has no click handler, so tests cannot update pace zones from there.
  - 400m intervals at 8:21/mi display and log as 2:05/mi, which corrupts pace history.
  - The player does not record distance, heart rate or shoe mileage.
  - The 13-week completion badge is only awarded from the retired card path.
- **Fix:** connect the button, store interval pace per mile, and move those effects into `playerLogSet`. Decide what to do with interval paces already logged wrongly.
- **Size:** medium. **Checked:** interval display by run; the rest by read.

### [x] 11. "Save report" records sets nobody did

- **Where:** `js/ui.js:6222` (`renderLog`), the `log-save` handler in `bindLog`
- **Problem:** the Log form is pre-filled with the plan's targets. Saving deletes that day's real sets for each planned exercise, then writes the form's values. In the UX review, two logged sets became a full workout.
- **Fix now:** pre-fill from logged sets only, leave everything else blank, and save only rows the user changed. The redesign replaces this form.
- **Done when:** saving an untouched form changes nothing.
- **Size:** small. **Checked:** seen in the browser, read.

### [x] 12. Workouts save to the day being viewed

- **Where:** `js/ui.js:80` (`activeTrainIso`), `js/ui.js:1555`, `js/ui.js:6788`
- **Problem:** opening a future day and starting logs the sets to that future date. Making up a missed day logs to the missed date.
- **Fix:** another day is now a preview. "Do it today instead" moves that session onto today: future sessions swap with today's, and a missed session replaces today's after asking.
- **Limits:** once today has logged sets, another day's session can't be moved onto it. Sets saved ahead of their date are offered a fix in Workout history; ones saved to a past date must be moved by hand.
- **Done when:** a session done today is dated today, whichever day was open.
- **Size:** small to medium. **Checked:** future date seen in the browser; both by read.

### [x] 13. Sculpt, "Woman" and "Home-Friendly" replace the real workout

- **Where:** `js/ui.js:7045` (`applyWomenBlueprint`), `js/ui.js:566` (`isWomensPlanSelected`), `js/ui.js:570` (`womenBlueprintMode`)
- **Problem:** all 64 Sculpt programs, and every program when profile type is "Woman" or "Home-Friendly Workouts" is chosen, swap each session for glute-band, light arm or core work. Running plans lose every run. Powerlifting plans lose squat, bench and deadlift.
- **Fix:** profile type never changes workouts. Focus adds sets and never replaces a session. Keep the pregnancy and postpartum versions.
- **Done when:** a test shows every running plan contains runs and every powerlifting plan contains the three lifts, for every profile type.
- **Size:** medium. **Checked:** run, all 128 programs.

### [x] 16. New runners get all-out tests and a fixed starting distance

- **Where:** `js/ui.js:7246` (`runDayPlan`)
- **Problem:** the all-out 12-minute test is prescribed on every endurance day in weeks 1, 7 and 13, so endurance plans have it twice in week 1. Long runs start at 5 miles for everyone. Easy runs jump from 3 to 4 miles in week 3.
- **Fix:** no all-out test or speed work for new runners, start from their longest recent run, and cap each run at 10% above it.
- **Size:** medium. **Checked:** run.

## Medium

### [x] 14. Some goals get the wrong recommendation

- **Where:** `src/core/goals.ts:7`, `src/core/goals.ts:18`
- **Problem:** Hybrid Runner (#113–128) can never be recommended because it is missing from `ALL_GOALS`. "5K Running" scores as hybrid, so a new runner is offered mostly lifting.
- **Size:** small, or solved by the new selection flow. **Checked:** run.

### [x] 15. Session length does nothing in Classic programs

**Fixed for the 15 profiles**, which build the session to the chosen time. Old programs now show their real length instead of the chosen one.

- **Where:** `js/ui.js:1121` (`estimateDayMinutes`), `js/ui.js:3771`
- **Problem:** choosing 30 or 90 minutes gives the same workout, but the screen shows the chosen length.
- **Size:** medium. **Checked:** run.

### [x] 8. Two program-week counters disagree

**Fixed:** old programs now follow the calendar too. Missed days do not stretch a plan.

- **Where:** `js/ui.js:1275` (`blockWeekFromGlobalIdx`), `js/ui.js:1293` (`programWeekForDate`)
- **Problem:** one counts sessions and the other counts calendar weeks. On a five-session plan trained three days a week, calendar week 13 serves block week 8, so the peak is never reached. No next-block flow was found after week 13.
- **Decision needed:** should missing days stretch the block, or should it stay on the calendar?
- **Fix:** use one definition everywhere and add block completion.
- **Size:** medium. **Checked:** run.

### [x] 9. Database rules are too open

**Fixed:** in the rules file only; see "Still open". Partner exercises are matched to the catalog, so their IDs never reach the page as HTML.

- **Where:** `firestore.rules`
- **Problems:**
  - Any signed-in user can edit any community post, including its text and author.
  - Any signed-in user can list partner sessions and join codes, and add themselves to a session.
  - Partner exercise IDs may reach unescaped HTML on Today (`js/ui.js:4804` onwards). **Suspected.**
- **Fix:** limit post updates to hearts, allow `get` but not `list` on codes and sessions, and escape names.
- **Before deploying:** compare with the live console rules. This file was reconstructed and may differ from them.
- **Size:** small to medium. **Checked:** rules by read.

## Low

### [x] 10. Smaller bugs

- [x] Switched off. `watch.html` always shows "Rest day" because it reads a schedule format the app does not use. (Read)
- [x] Pro mode shows literal `<span…>` text on tempo lifts. (Run)
- [x] Moving a single log entry reverts at the next log. (Run)
- [x] An offline launch without a cached Firebase SDK shows a login error instead of local data. (Read)

- [x] The app opens on Settings instead of Today on a normal launch and after onboarding (`js/ui.js:592`, `js/ui.js:6904`). (Seen, read)
- [x] Weekly volume bars all draw at the same height once volumes are similar, because the label shares the bar's space (`css/styles.css:1666`, `src/ui/strength-progress.tsx:60`). (Seen, read)
- [x] The week editor and the player share the class names `.sp-overlay` and `.sp-sheet`, so each breaks the other's styling (`css/styles.css:1796`, `:1965`, `:2067`). (Seen, read)
- [x] Leaving the exercise library by changing tab keeps the bottom bar hidden: `closeTransientOverlays` never clears `player-open` (`js/ui.js:2876`). (Seen, read)
- [x] Removed. The "Priority goal" dial says sessions were re-weighted, but it only affects plan suggestions and the goal card (`js/ui.js:1133`, `js/ui.js:5314`). (Read)

- [x] A session queued with "Move to next training day" may be replaced by the normal session after its first set, because `resolveCatchUpQueueAfterLog` clears the queue at once (`js/ui.js:1458`, `js/ui.js:1674`). (Read)
- [x] Starting shared lifts with a partner calls `clearTrainDate`, which only exists inside another function, so it probably fails (`js/ui.js:6137`). (Read)

## Tests

`npm run verify` passes: type check, build, 322 unit tests, 72 artifact tests and 163 integration checks. Not covered: Firestore rules, live Firebase, a real phone.
