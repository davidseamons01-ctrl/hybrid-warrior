# Redesign plan

Combines the UI and UX reviews of 2026-12-28, against commit `a60d25a`. Both used a separate copy of the app in a browser, mostly at 375x812 with sample history. Bugs are tracked in `docs/repair-plan.md`.

**Status, 2026-12-28:** A, B, C, D and Improve 1–13 are built and not yet released. "Now" describes the app before this work. Checked in a browser at phone size, in light and dark.

**Still open**

- [ ] Try it with a few beginners and a few experienced athletes. None of the success measures has been tested with anyone. The script and score sheet are in `docs/tester-guide.md`.
- [ ] Try the player and run timer on a real phone: sound, vibration, locked screen, and a screen reader. The checklist is in the same guide.
- [x] Shared look: pop-up questions, Community, the partner screens and every button now match the new screens. `css/styles.css` still holds older rules, and some older Settings panels keep their own layout.
- [x] Community counts weeks in a row and uses real run distance. Lifts and distances show in the user's own units.
- [x] Body photos are back, in Progress → Body weight and measurements. They stay on the device.
- [x] Starting shoe distance can be entered in kilometres.

The problems below were seen in the app or read in the code. The designs are proposals, not tested with users.

## Verdict

The look is worth keeping. The structure under it needs rebuilding: runs are handled like lifts, past workouts are hard to correct, changing direction means going through onboarding again, and Progress repeats itself instead of answering "am I improving?"

**Keep:** the warm light look, date strip, floating bottom bar, one-exercise-at-a-time player, rest ring, how-to sheet, Coached/Pro switch, "Why?" explanations, plate solver, "Road to" goal card, exercise library, vacation pause.

## Rebuild completely

### A. Session player and workout record (medium to large)

**Built 2026-12-28.**

**Now**

- Load and reps are 19px with 10px labels, hard to read mid-set. Controls float mid-screen.
- There is no undo, no way back to a logged set, and Skip cycles back round to skipped exercises.
- Effort is pre-set to "Just right" before the set is done.
- The Log tab is a second, conflicting way to enter a workout.

**New set screen, top to bottom**

1. Header, 56px: close, title, one progress segment per exercise.
2. Exercise name 28px. "Set 2 of 3", target and last time at 15px.
3. Two full-width steppers, 88px high, with 56px buttons: load at 48px, reps at 40px. Plates sit inside the load stepper.
4. How-to, Swap and Skip as 48px labelled buttons.
5. Pinned 64px "Log set".

**New rest screen**

- 72px timer, next set's load, and −30 / Skip / +30 as 56px buttons.
- "How was that?" with three 48px buttons, plus Undo.

**Session outline**

- Tapping "Set 2 of 3" lists every exercise and logged set. Tap to edit, delete, add or jump.
- History opens the same outline for any past day, replacing the Session report form.
- Skipped exercises are marked, and the end says "3 of 5 done".
- Future days are preview only, with "Do it today instead".

**Coached:** "Fix last set". **Pro:** full set table with notes.

**Success:** a wrong set is fixed in two taps from rest, and no set exists that the user did not confirm.

### B. Run player (large)

**Built 2026-12-28.**

**Now:** intervals show "Set 1 of 6, 1 intervals, Log set", with no timer, distance or lap. A 16-minute progression run is one static screen. The fitness test has nowhere to enter distance. Finishing a run can say "0 lb, 0 reps". The player's data only holds load, reps and sets (`src/ui/session-player.tsx:10`).

**New flow**

1. Preview: run structure, target effort, Outdoor or Treadmill.
2. Warm-up timer.
3. Work and recovery segments that count down and advance on their own, with sound cues and vibration where the phone supports it. Large Pause and End segment buttons.
4. Finish: enter distance and time (pace is calculated), effort, and optionally heart rate and shoe.
5. Summary in miles and minutes. Fitness tests update pace zones.

**Coached:** talk-test cues such as "you can speak in sentences". **Pro:** pace range, splits, heart rate.

**Limit:** a web app cannot reliably track GPS, or guarantee cues, with the phone locked. Start with timers and typed distance.

**Success:** someone completes 6×400m without another timer, and the distance and time appear in Progress.

### C. Goals, program and week (large)

**Built 2026-12-28.** Differences from the design below: one goal instead of an optional second, and a move onto a busy day swaps the two sessions, so there is no "Unplaced" tray. The success measures still need real users.

**Now**

- Goals can only be changed by repeating onboarding; the alternative is a plan dropdown in Settings with 128 entries.
- "Brand new" with default answers gave five days, including "Heavy Push" and "Heavy Lower". Choosing only "5K Running" put Heavy Push on day one.
- Missed days have three separate routes, and one asks for a typed date.
- Week editor menus are 65px wide and cut session names off. The 13-week block squeezes six items into each row.

**New flow**

1. Onboarding: one main goal and an optional second, then experience, days (three by default for beginners, Sunday included), and equipment.
2. One recommended week in plain words: "3 lifts, 2 runs. Why this fits." Others sit behind "See others".
3. Plan → "Change program" reuses those screens and shows this week before and after.
4. Tapping a day opens one sheet: Move, Swap, Skip or Do today. Missed days use the same sheet. Displaced sessions go to an "Unplaced" tray.
5. The block becomes one 13-segment bar coloured by phase, with the selected week listed below in the current This Week style.

**Coached:** outcomes and day counts. **Pro:** split, run/lift balance, phases, target numbers.

**Remove:** the plan dropdown, dials that do nothing, the missed-day pop-up. **Keep:** plan scoring, per-date overrides, saved default week.

**Depends on:** the "what is a week" decision, repair item 8.

**Success:** a beginner can explain their week, a goal change takes under a minute, and no session disappears unnoticed.

### D. Progress (large)

**Built 2026-12-28.** Consistency is a weekly bar chart, not a heatmap.

**Now:** nearly five screens long. One bench number appears in four cards, and two cards give different forecasts for the same goal. Logged runs show no pace or distance trend.

**New layout**

1. The answer: "Yes, squat is up 11% in 5 weeks", or "Not enough data yet: 2 more sessions".
2. Main goal: 48px number, 160px labelled chart, milestones. One forecast calculation used everywhere.
3. Lifts, as 64px rows that open details and records.
4. Running: weekly distance and pace trend.
5. Consistency: heatmap and planned sessions completed, replacing daily streaks that penalise rest days.
6. Volume, body weight, one achievements row, then workout history.

**Coached:** sentence plus one chart. **Pro:** more columns, not more cards.

**Success:** people answer "am I improving?" within 10 seconds.

### Foundation: shared components (large, done in stages)

`css/styles.css` has 2,275 lines, 73 `!important`, 41 font sizes, 32 corner sizes, and three separate `:root` blocks. Build Button, Card, Row, Chip, Field, Sheet, Stat and Chart in `src/ui`, move one screen at a time, and delete its old CSS as you go. Do not attempt this as one big rewrite.

## Improve

All 13 are built.

| # | Change | Size |
|---|---|---|
| 1 | Open on Today | Small |
| 2 | Raise the Start button. It sits at 740px in Coached and behind the bottom bar in Pro | Small |
| 3 | Darken small grey text. Light `--text3` is about 3.2–3.7:1; aim for 4.5:1. Use `#62656c` light, `#8a92a0` dark | Small |
| 4 | Add `--accent-text:#b34522` for small ember text on light | Small |
| 5 | Show onboarding in the light look | Small |
| 6 | Respect the reduced-motion setting; nothing does today | Small |
| 7 | Ask about gym or home once, then offer "Change" | Small |
| 8 | Call a first-ever lift a "starting point", not a record | Small |
| 9 | Say so when a session is shortened after a missed day (`js/ui.js:1739`) | Small |
| 10 | Touch targets of at least 44px, one primary button style, line icons instead of emoji | Small |
| 11 | Swap by reason: Taken, Don't have it, Hurts. Reset the load for the new exercise. "Hurts" offers lighter, different or skip, and advises stopping | Medium |
| 12 | Accessibility: focusable goal tiles, labelled menus, focus kept inside the player and sheets, Escape to close | Medium |
| 13 | Settings: grouped 56px rows that open an edit sheet | Medium |

## Where things live

| Tab | Contains |
|---|---|
| **Today** | Session, Start, at most one alert, "Train with a friend" |
| **Plan** | This week, block, goals and program, pause, exercise library |
| **Progress** | The answer, goals, lifts, running, body, workout history |
| **You** | Profile, equipment, preferences, reminders, account and data |

- **Move:** Log into Progress; pause, start date and program out of Settings; shoes into Running.
- **Cut:** standalone bar calculator, Firebase ID instructions, references to retired screens, the watch page until it works.
- **Hide:** Community until signed in.

## Visual rules

- **Type:** 12, 13, 15, 17, 22, 28, 38, 40, 48, and 72 for the timer. Nothing under 12. Space Grotesk for titles and numbers, Manrope elsewhere.
- **Spacing:** 4, 8, 12, 16, 24, 32. Page margin 16, card padding 20.
- **Corners:** 14 controls, 20 cards and sheets, 999 pills.
- **Colour:** accent for selection and progress, gold for goals and records, mint for success, blue for running, red for errors.
- **Buttons:** 64, 48 or 44px high. Primary is black in light mode and accent in dark.
- **Cards:** standard, feature (one per screen) and row group. Never nested.

## Where the reviews disagreed

- **Effort rating:** the UI review put it above "Log set"; the UX review put it after the set. This plan uses **after, during rest**: you can't rate a set before doing it, and it leaves room for larger numbers.
- **Order:** the UI review put the player before Plan and Progress; the UX review put the workout record and run player first. This plan builds the player and record together, then runs on the same frame.

## Order of work

1. Repair items 1, 2, 6, 11 and 12, then 3–5.
2. Improve 1–9, the volume chart and the class-name clash.
3. Shared tokens, Button and Sheet.
4. A: player and workout record.
5. B: run player.
6. C: goals, program and week.
7. D: Progress, which needs the new run data.
8. Settings and remaining cleanup.

After each rebuild, try it with a few beginners and a few experienced athletes before starting the next.

## Not reviewed

Sign-in, cloud sync, signed-in Community, partner sessions, the forest and violet accents, a real phone, sound, and an actual screen reader. Home-gym setup, pause and plan switching were read in code only. The UI review did not see running sessions or the Log screen. Motion was judged from code.
