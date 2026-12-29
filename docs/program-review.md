# Program review: the app against the Gemini report

Compares all 128 programs with the [Gemini report](https://share.gemini.google/qgcQVcdD9Qjz) of December 2026.

**Status, 2026-12-28:** the build order below is built and not yet released. "Now" and "Result" describe the app before this work. The 128 old programs still run so current users can finish their block. Everything the app itself needed is done. **Home workouts** follow the list of equipment the person ticked, down to bodyweight. Tests build every session of all 15 plans and the 16 old session types with 12 home setups. Still open, and needing people rather than code: trying the plans with real users (`docs/tester-guide.md`), and review by a coach or clinician (`docs/coach-review.md`, generated from the plan engine). The five plans marked "my design" need that most.

**How it was checked:** every program was run through the app's own workout code for all 13 weeks. Sets count 1 for a muscle worked directly and 0.5 for a helper, as in the report. Session times are my estimates from sets and rests.

**8 types, 10 users:** the app has 8 program types, each with 16 option combinations. The report covers 10 user types, which don't map one-to-one.

## Result

| Match with the report | Programs |
|---|---|
| Close | 3 |
| Partly | 76 |
| No match | 49 |

"Close" means the week is right and needs tuning. "Partly" means the goal is served but days or exercises must change. "No match" means the week works against the goal. These are my judgements, not scores from the report.

## Fix first: programs that don't do what they say

1. **All 64 Sculpt programs replace the real training.** Glute-band, light arm and core work takes over every session. The 16 Sculpt running programs contain no runs. The 8 Sculpt powerlifting programs contain no squat, bench or deadlift.
2. **Choosing "Woman" as profile type does the same to all 64 Classic programs.** The 40 that include running lose every run. Choosing "Home-Friendly Workouts" also triggers it.
3. **Hybrid Runner (#113–128) is never offered.** I tried every combination of up to three goals with every experience, day-count and time setting. None put one in the top three.
4. **"5K Running" recommends a lifting plan.** A new runner with three days is offered full body, speed run, full body.
5. **Session length changes nothing in Classic programs.** Choosing 30 or 90 minutes gives the same workout, while the screen shows the length you chose.

## What lines up

- Full body three times a week for beginners, at light loads.
- Heavy loads late in the strength and powerlifting blocks.
- Warm-up sets calculated from the day's weight.
- Easy / just right / hard ratings, which now change the next load.
- 13 weeks for strength, meet prep and half marathons.
- Lifting and running days already kept separate.

## What changes everywhere

| Rule | Now | Change to |
|---|---|---|
| Block length | 13 weeks for all | 8 weeks: beginners, weight loss, 30-minute. 8–10: first 5K. 12: muscle, glutes. 13: strength, meet, half. 12–24: fitness test |
| Lighter weeks | Weeks 4 and 8 for all | Set by goal. Beginners only when two sessions in a row feel too hard |
| Finishers | Burpees, sprints or 100-rep sets after nearly every lifting day, even in test week | Off by default; optional where conditioning is a goal |
| All-out run test | Weeks 1, 7 and 13 | Never for new runners. Others start from a recent time or an easy run |
| Run distance | Same start for everyone | Start from longest run in the last 30 days, and grow no run more than 10% past it |
| Progression | Load follows a fixed weekly percentage | Muscle and beginner plans: add reps to the top of the range, then weight |
| Exercise balance | Full Body has no hinge or vertical pull | Every week covers squat, hinge, push, pull (both ways) and core |
| Health check | None at sign-up | Short safety questions before the first program |

## Where not to follow the report blindly

- **It only saw day names.** My prompt didn't list the exercises, so some of its criticism is wrong. It says #14 trains legs once a week, but squat and deadlift are both trained twice. It also assumes a week-1 max test for beginners. The app only has that for runs.
- **Periodization is called "strong evidence".** The [2026 ACSM position stand](https://acsm.org/resistance-training-guidelines-update-2026/) it relies on found that periodization [did not consistently change results](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823). Don't spend effort on complex weekly wave patterns first.
- **One key study is overstated.** The report says power-day ordering improved squat and bench. The [study's abstract](https://www.bisp-surf.de/Record/PU201603001220) found a clear 1RM advantage for bench only.
- **The 10% run limit is sensible but not proven.** The [5,205-runner study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110) only observed people, and found more injuries even below 10%. A [randomised trial](https://research.rug.nl/en/publications/no-effect-of-a-graded-training-program-on-the-number-of-running-r/) of a slower 10% build found no fewer injuries.
- **Full body three times is mainly practical for muscle.** The report itself says frequency hardly matters when total sets match. Keep push/legs/pull as an option.
- **Gaps:** five common users have no research here. They are marked "my design" below.

I checked only these headline claims, not all 382 sources. One, the set-volume study by Pelland, I could not confirm.

## Replace 128 programs with 15 profiles

People choose a person, not a code. Days, minutes, experience, equipment and focus muscle become settings inside the profile. Focus adds a few sets and never replaces a session.

| Profile | "This is me" | Days | Time | Weeks | Basis | Replaces |
|---|---|---|---|---|---|---|
| **First Steps** | I've never really lifted | 3 | 35–45 | 8 | Report | 17 |
| **Healthy Start** | I want to lose weight and don't know where to begin | 3 | 35–45 | 8 | Report | 8 |
| **Lean & Strong** | I lift already and want to lose fat, not muscle | 3–5 | 45–60 | 8–12 | My design | 8 |
| **Three-Day Muscle** | I want size from three solid sessions | 3 | 60–75 | 12 | Report | 2 |
| **Muscle 4–5 Days** | I want size and love being in the gym | 4–5 | 45–75 | 12 | My design | 8 |
| **Glutes & Back** | I mainly want glutes and a stronger back | 3 | 45–50 | 12 | Report | 14 |
| **30-Minute Lifter** | I know how to lift but have no time | 3 | 25–29 | 8 | Report | 2 |
| **Strength 3–4 Days** | I want to get stronger around a normal week | 3–4 | 45–75 | 13 | My design | 10 |
| **Serious Strength** | I track every lift and want new maxes | 5 | 60–75 | 13 | Report | 7 |
| **Meet Prep** | I have a powerlifting meet or test date | 3–5 | 65–85 | 13 | Report (5 days) | 8 |
| **First 5K** | I can run a mile or two and want to finish a 5K | 3 | 25–40 | 8–10 | Report | 2 |
| **Faster 5K/10K** | I run already and want to go faster or further | 3–5 | 30–60 | 10–13 | My design | 21 |
| **Half Marathon** | I'm training for 13.1 miles | 4 | 45–120 | 13 | Report | 9 |
| **Lift + Run** | I want to be good at both | 3–5 | 45–75 | 12 | My design | 11 |
| **Fitness Test** | I have a police, fire or military test | 5 | 50–65 | 12–24 | Report | 1 |

"Replaces" is the number of current programs that move there. Underneath, these need about seven workout engines: the report's six plus Lift + Run.

## Easier program selection

**1. "What do you want most?"** One answer only: Get started · Lose fat · Build muscle · Get stronger · Run · Lift and run · Pass a test.

**2. "Which sounds most like you?"** Two to four profiles, each with one line and a sample week.

| First answer | Profiles shown |
|---|---|
| Get started | First Steps · Healthy Start · First 5K |
| Lose fat | Healthy Start · Lean & Strong |
| Build muscle | First Steps · Three-Day Muscle · Muscle 4–5 Days · Glutes & Back |
| Get stronger | First Steps · Strength 3–4 Days · Serious Strength · Meet Prep |
| Run | First 5K · Faster 5K/10K · Half Marathon |
| Lift and run | Lift + Run |
| Pass a test | Fitness Test, then which one |

**3. Fit it to real life.** Days, minutes, equipment, plus one question only that profile needs: longest recent run, race or meet date, test type, or focus muscle.

**4. Short safety check.** Heart, metabolic or kidney conditions, symptoms, injuries, pregnancy.

**5. One recommendation.** "Three-Day Muscle, because you want size, lift already and have three hours a week." Show the real first week, and "Not quite me" with the two nearest profiles.

**Matching rules**

- Never lifted + any lifting goal → First Steps, with the chosen goal shown as what comes next.
- Lifts already + 30 minutes or less + muscle or strength goal → 30-Minute Lifter.
- Longest run under 3 miles + any running goal → First 5K. Lift + Run uses the same easy run rules.
- Fewer days than the profile needs → offer the nearest one that fits, and say why.
- Profile type (woman, man, prefer not to say) never changes the workouts. Pregnancy and postpartum settings still do.

**At the end of a block:** suggest what's next. First Steps leads to Muscle, Strength or Glutes; First 5K leads to Faster 5K/10K.

**Current users:** keep their history and finish the current block, then see "Your plan is now Three-Day Muscle" with before and after weeks. The "Becomes" column below is the mapping.

## Build order

All six steps are built. The engine is `src/core/profiles.ts`, the picker is `src/ui/program-picker.tsx`, and the checks are in `test/profiles.integration.mjs`.

1. Fix the Sculpt, "Woman" and Home-Friendly replacement, with a test that running plans contain runs.
2. Safety: no all-out test or speed work for new runners, start from real distance, no burpees for beginners.
3. New selection flow and 15 profiles, first using corrected versions of today's weeks.
4. Block length, lighter weeks and tapers set by profile.
5. Real session length, including the 30-minute format.
6. Rebuild the remaining weeks: Meet Prep, Half Marathon, Fitness Test tracks, then the five profiles I designed.

## All 128 programs

The week column shows what the app really prescribes. For Sculpt it differs from the labels in the plan browser. d = days, Found = Foundation, Adv = Advanced. Sculpt "Core or bands" days depend on the goals picked at sign-up.

### Strength (#1–16)

**Lines up:** loads reach 80–92% of max in weeks 9–12, as the report wants. #14 already trains squat, bench and deadlift twice a week, because Power day repeats all three.

**Change:** runs take a lifting slot in every Classic program. Below five days, #5 and #6 train each main lift only once a week, and #1 and #2 have no deadlift.

**Match:** 1 close, 13 partly, 2 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 1 | 3d Express Classic Found | Full body · Speed run · Full body | Partly | Add a hinge and a vertical pull (there is no deadlift now). Swap the run for a third lifting day. | Strength 3–4 Days |
| 2 | 3d Express Classic Adv | Full body · Speed run · Full body | Partly | Same week as #1. Swap the run for a third lifting day, pair opposing lifts, cap at 29 minutes. | 30-Minute Lifter |
| 3 | 3d Express Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |
| 4 | 3d Express Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |
| 5 | 4d Full Classic Found | Heavy push · Speed run · Heavy lower · Endurance run | Partly | Train each main lift twice a week, not once. Make both runs optional. | Strength 3–4 Days |
| 6 | 4d Full Classic Adv | Heavy push · Speed run · Heavy lower · Endurance run | Partly | Train each main lift twice a week, not once. Make both runs optional. | Strength 3–4 Days |
| 7 | 4d Full Sculpt Found | Row + light arms · Core or bands · Core or bands · Core or bands | No match | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Strength 3–4 Days, back focus |
| 8 | 4d Full Sculpt Adv | Row + light arms · Core or bands · Core or bands · Core or bands | No match | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Strength 3–4 Days, back focus |
| 9 | 5d Express Classic Found | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Squat and deadlift go from once to twice a week. Replace both runs with lifting; easy cardio optional. | Serious Strength |
| 10 | 5d Express Classic Adv | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Squat and deadlift go from once to twice a week. Replace both runs with lifting; easy cardio optional. | Serious Strength |
| 11 | 5d Express Sculpt Found | Row + light arms · Core or bands · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |
| 12 | 5d Express Sculpt Adv | Row + light arms · Core or bands · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |
| 13 | 5d Full Classic Found | Heavy push · Full body · Heavy lower · Speed run · Full body | Partly | Drop to 3–4 days. Deadlift twice, not once. Remove the run. | Strength 3–4 Days |
| 14 | 5d Full Classic Adv | Heavy push · Heavy pull · Heavy lower · Speed run · Power | Close | Swap the speed run for a squat-focused day and put Power mid-week. Lighter weeks move to 5 and 10. Remove the burpee finishers. | Serious Strength |
| 15 | 5d Full Sculpt Found | Row + light arms · Row + light arms · Core or bands · Core or bands · Hip thrust + bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |
| 16 | 5d Full Sculpt Adv | Row + light arms · Row + light arms · Core or bands · Core or bands · Hip thrust + bands | Partly | Restore squat, bench and deadlift. Glute or back focus adds sets instead of replacing lifts. | Glutes & Back |

### Hybrid Athlete (#17–32)

**The report does not cover this type.** None of its ten users simply wants to lift and run well. #29 is the closest (fitness test). The changes below apply its spacing and running rules, so treat them as my design until researched.

**Match:** 0 close, 12 partly, 4 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 17 | 3d Express Classic Found | Full body · Speed run · Full body | Partly | Not in the report. Add a hinge and a vertical pull, and an easy run beside the speed session. | Lift + Run |
| 18 | 3d Express Classic Adv | Full body · Speed run · Full body | Partly | Not in the report. Add a hinge and a vertical pull, and an easy run beside the speed session. | Lift + Run |
| 19 | 3d Express Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore the lifts. Offer bike, row or incline walk as the cardio. | Glutes & Back |
| 20 | 3d Express Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore the lifts. Offer bike, row or incline walk as the cardio. | Glutes & Back |
| 21 | 4d Full Classic Found | Heavy push · Speed run · Heavy lower · Endurance run | Partly | Not in the report. Keep heavy legs a day or more from the speed run. Lift each pattern twice. | Lift + Run |
| 22 | 4d Full Classic Adv | Heavy push · Speed run · Heavy lower · Endurance run | Partly | Not in the report. Keep heavy legs a day or more from the speed run. Lift each pattern twice. | Lift + Run |
| 23 | 4d Full Sculpt Found | Row + light arms · Core or bands · Core or bands · Core or bands | No match | Restore the lifts. Offer bike, row or incline walk as the cardio. | Lift + Run, no-run cardio |
| 24 | 4d Full Sculpt Adv | Row + light arms · Core or bands · Core or bands · Core or bands | No match | Restore the lifts. Offer bike, row or incline walk as the cardio. | Lift + Run, no-run cardio |
| 25 | 5d Express Classic Found | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Not in the report. As #21, with one hard and one easy run. | Lift + Run |
| 26 | 5d Express Classic Adv | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Not in the report. As #21, with one hard and one easy run. | Lift + Run |
| 27 | 5d Express Sculpt Found | Row + light arms · Core or bands · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore the lifts. Offer bike, row or incline walk as the cardio. | Glutes & Back |
| 28 | 5d Express Sculpt Adv | Row + light arms · Core or bands · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore the lifts. Offer bike, row or incline walk as the cardio. | Glutes & Back |
| 29 | 5d Full Classic Found | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Ask which test: military, firefighter or police. Add timed push-ups and planks, carries and practice tests in weeks 5 and 9. No running for the firefighter test. | Fitness Test |
| 30 | 5d Full Classic Adv | Heavy push · Speed run · Heavy lower · Endurance run · Bench + conditioning | Partly | Not in the report. As #21, with one hard and one easy run. | Lift + Run |
| 31 | 5d Full Sculpt Found | Row + light arms · Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the lifts. Offer bike, row or incline walk as the cardio. | Lift + Run, no-run cardio |
| 32 | 5d Full Sculpt Adv | Row + light arms · Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the lifts. Offer bike, row or incline walk as the cardio. | Lift + Run, no-run cardio |

### Fat Loss (#33–48)

**Biggest conflict with the report.** #33, meant for a first-time weight loser, opens with 75 burpees, 100 push-ups, 75 dips and a burpee finisher, followed by a speed run. The report wants comfortable strength work, low-impact cardio and no running. It only covers beginners, so the Advanced rows are my design.

**Match:** 0 close, 12 partly, 4 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 33 | 3d Express Classic Found | Burpee circuit · Speed run · Full-body circuit | No match | Replace the burpee circuits and speed run with 2 full-body strength days and 1 low-impact cardio day. | Healthy Start |
| 34 | 3d Express Classic Adv | Burpee circuit · Speed run · Full-body circuit | Partly | Not in the report. Lift three times to protect muscle; short low-impact cardio after lifting. | Lean & Strong |
| 35 | 3d Express Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Healthy Start, glute focus |
| 36 | 3d Express Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Lean & Strong, glute focus |
| 37 | 4d Full Classic Found | Bench + conditioning · Speed run · Burpee circuit · Endurance run | No match | As #33. A fourth day is a walk or bike, not a run. | Healthy Start |
| 38 | 4d Full Classic Adv | Bench + conditioning · Speed run · Burpee circuit · Endurance run | Partly | Not in the report. Keep heavy lifting for every pattern (no squat or deadlift now). | Lean & Strong |
| 39 | 4d Full Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Healthy Start, glute focus |
| 40 | 4d Full Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Lean & Strong, glute focus |
| 41 | 5d Express Classic Found | Burpee circuit · Speed run · Bench + conditioning · Endurance run · Burpee circuit | No match | As #33. Extra days are easy walks, not circuits and runs. | Healthy Start |
| 42 | 5d Express Classic Adv | Burpee circuit · Speed run · Bench + conditioning · Endurance run · Burpee circuit | Partly | Not in the report. Replace two circuits with full lifting days. | Lean & Strong |
| 43 | 5d Express Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Healthy Start, glute focus |
| 44 | 5d Express Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Lean & Strong, glute focus |
| 45 | 5d Full Classic Found | Bench + conditioning · Speed run · Heavy lower · Endurance run · Burpee circuit | No match | As #33. Remove Heavy Lower and both runs. | Healthy Start |
| 46 | 5d Full Classic Adv | Bench + conditioning · Speed run · Heavy lower · Endurance run · Burpee circuit | Partly | Not in the report. Keep Heavy Lower, add a second lower and a pull day, make cardio low-impact. | Lean & Strong |
| 47 | 5d Full Sculpt Found | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Healthy Start, glute focus |
| 48 | 5d Full Sculpt Adv | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | Partly | Restore real lifting twice a week or more, plus low-impact cardio. | Lean & Strong, glute focus |

### Hypertrophy (#49–64)

**Lines up:** rep ranges and main-lift volume. **Change:** sets are uneven. In #54, week 10 has 12 chest sets but 5.5 back, 3 hamstring and no calf sets. The report asks for about 12, with 8–9 for hamstrings and calves. It covers 3 days only, so 4–5 days is my design.

**Match:** 0 close, 16 partly, 0 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 49 | 3d Express Classic Found | Full body · Full body · Full body | Partly | Move to machines and dumbbells. Add a hinge and a vertical pull. Remove burpees. | First Steps |
| 50 | 3d Express Classic Adv | Full body · Full body · Full body | Partly | Three full-body days are right, but all three are the same. Rotate A/B/C and add timed pairs. | 30-Minute Lifter |
| 51 | 3d Express Sculpt Found | Hip thrust + bands · Row + light arms · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Glutes & Back |
| 52 | 3d Express Sculpt Adv | Hip thrust + bands · Row + light arms · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Glutes & Back |
| 53 | 3d Full Classic Found | Muscle push · Muscle legs · Muscle pull | Partly | Rotate full-body A/B/C. Hamstrings go from 3 to 8+ sets, add calves, and stop back work falling from 10 to about 5 sets. | Three-Day Muscle |
| 54 | 3d Full Classic Adv | Muscle push · Muscle legs · Muscle pull | Partly | Rotate full-body A/B/C. Hamstrings go from 3 to 8+ sets, add calves, and stop back work falling from 10 to about 5 sets. | Three-Day Muscle |
| 55 | 3d Full Sculpt Found | Core or bands · Hip thrust + bands · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Glutes & Back |
| 56 | 3d Full Sculpt Adv | Core or bands · Hip thrust + bands · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Glutes & Back |
| 57 | 5d Express Classic Found | Muscle push · Muscle pull · Muscle legs · Bench + conditioning · Burpee circuit | Partly | Not in the report. Upper/lower split; replace the circuit and conditioning day. | Muscle 4–5 Days |
| 58 | 5d Express Classic Adv | Muscle push · Muscle pull · Muscle legs · Bench + conditioning · Burpee circuit | Partly | Not in the report. Upper/lower split; replace the circuit and conditioning day. | Muscle 4–5 Days |
| 59 | 5d Express Sculpt Found | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Muscle 4–5 Days, glute focus |
| 60 | 5d Express Sculpt Adv | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Muscle 4–5 Days, glute focus |
| 61 | 5d Full Classic Found | Muscle push · Muscle pull · Muscle legs · Heavy push · Heavy lower | Partly | Not in the report. Even out the sets: chest reaches 22 a week while calves get none. | Muscle 4–5 Days |
| 62 | 5d Full Classic Adv | Muscle push · Muscle pull · Muscle legs · Heavy push · Heavy lower | Partly | Not in the report. Even out the sets: chest reaches 22 a week while calves get none. | Muscle 4–5 Days |
| 63 | 5d Full Sculpt Found | Core or bands · Row + light arms · Core or bands · Row + light arms · Hip thrust + bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Muscle 4–5 Days, glute focus |
| 64 | 5d Full Sculpt Adv | Core or bands · Row + light arms · Core or bands · Row + light arms · Hip thrust + bands | Partly | Train glutes 3 times a week: thrust, squat or hinge, and hip abduction. Weighted, not mostly bands. | Muscle 4–5 Days, glute focus |

### Beginner Foundations (#65–80)

**Best match in the app.** Three full-body days at 50–68% of max is what the report recommends. **Change:** every session is the same squat, bench, row and plank, with a burpee finisher. There is no hinge or vertical pull, and the lighter weeks don't cut any sets.

**Match:** 2 close, 4 partly, 10 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 65 | 3d Express Classic Found | Full body · Full body · Full body | Close | Keep the three full-body days. Use machines and dumbbells, vary A and B, start at 2 sets, remove burpees, end at week 8. | First Steps |
| 66 | 3d Express Classic Adv | Full body · Full body · Full body | Close | Keep the three full-body days. Use machines and dumbbells, vary A and B, start at 2 sets, remove burpees, end at week 8. | First Steps |
| 67 | 3d Express Sculpt Found | Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 68 | 3d Express Sculpt Adv | Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 69 | 4d Full Classic Found | Full body · Full-body circuit · Full body · Full body | Partly | Default to 3 days with an easy fourth. Replace the burpee circuit. | First Steps |
| 70 | 4d Full Classic Adv | Full body · Full-body circuit · Full body · Full body | Partly | Default to 3 days with an easy fourth. Replace the burpee circuit. | First Steps |
| 71 | 4d Full Sculpt Found | Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 72 | 4d Full Sculpt Adv | Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 73 | 5d Express Classic Found | Full body · Full-body circuit · Full body · Full-body circuit · Full body | Partly | 3 lifting days plus 2 easy walks, not squat and bench five times a week. | First Steps |
| 74 | 5d Express Classic Adv | Full body · Full-body circuit · Full body · Full-body circuit · Full body | Partly | 3 lifting days plus 2 easy walks, not squat and bench five times a week. | First Steps |
| 75 | 5d Express Sculpt Found | Core or bands · Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 76 | 5d Express Sculpt Adv | Core or bands · Core or bands · Core or bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 77 | 5d Full Classic Found | Full body · Heavy push · Heavy lower · Full-body circuit · Full body | No match | Remove Heavy Push and Heavy Lower. Use the 3-day beginner plan. | First Steps |
| 78 | 5d Full Classic Adv | Full body · Heavy push · Heavy lower · Full-body circuit · Full body | No match | Remove Heavy Push and Heavy Lower. Use the 3-day beginner plan. | First Steps |
| 79 | 5d Full Sculpt Found | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |
| 80 | 5d Full Sculpt Adv | Core or bands · Row + light arms · Hip thrust + bands · Core or bands · Core or bands | No match | Restore the full-body beginner plan. Focus muscle adds 1–2 sets. | First Steps |

### Powerlifting (#81–96)

**Lines up:** heavy, low-rep work and squat and deadlift twice a week on 5 days. **Change:** the report wants bench four times (now two), pauses, lighter days and a taper. #94 still has deadlift 4×3 at 90% and 100 push-ups in week 13.

**Match:** 0 close, 8 partly, 8 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 81 | 3d Express Classic Found | Heavy push · Heavy lower · Full body | Partly | Name the days Squat, Bench and Deadlift. Bench 3 times and deadlift twice. | Strength 3–4 Days |
| 82 | 3d Express Classic Adv | Heavy push · Heavy lower · Heavy pull | Partly | Each main lift is trained once a week now. Train squat and bench at least twice. | Meet Prep |
| 83 | 3d Express Sculpt Found | Row + light arms · Hip thrust + bands · Core or bands | No match | Restore squat, bench and deadlift. There are none now. | Strength 3–4 Days |
| 84 | 3d Express Sculpt Adv | Row + light arms · Hip thrust + bands · Row + light arms | No match | Restore squat, bench and deadlift. There are none now. | Meet Prep |
| 85 | 4d Full Classic Found | Heavy push · Heavy lower · Full body · Full body | Partly | Squat and bench 3 times is good. Add a second deadlift and paused bench. | Strength 3–4 Days |
| 86 | 4d Full Classic Adv | Heavy push · Heavy lower · Heavy pull · Full body | Partly | Add a second deadlift and more bench. Use heavy, medium and light days. | Meet Prep |
| 87 | 4d Full Sculpt Found | Row + light arms · Hip thrust + bands · Core or bands · Core or bands | No match | Restore squat, bench and deadlift. There are none now. | Strength 3–4 Days |
| 88 | 4d Full Sculpt Adv | Row + light arms · Hip thrust + bands · Row + light arms · Core or bands | No match | Restore squat, bench and deadlift. There are none now. | Meet Prep |
| 89 | 5d Express Classic Found | Heavy push · Heavy lower · Full body · Heavy lower · Heavy push | Partly | Use heavy, medium and light days instead of four heavy ones. | Serious Strength |
| 90 | 5d Express Classic Adv | Heavy push · Heavy lower · Heavy pull · Heavy lower · Heavy push | Partly | Bench goes from 2 to 4 times a week, with pauses. Lighter week 6. Real taper in weeks 12–13. No 100 push-ups on heavy days. | Meet Prep |
| 91 | 5d Express Sculpt Found | Row + light arms · Hip thrust + bands · Core or bands · Hip thrust + bands · Row + light arms | No match | Restore squat, bench and deadlift. There are none now. | Serious Strength |
| 92 | 5d Express Sculpt Adv | Row + light arms · Hip thrust + bands · Row + light arms · Hip thrust + bands · Row + light arms | No match | Restore squat, bench and deadlift. There are none now. | Meet Prep |
| 93 | 5d Full Classic Found | Heavy push · Heavy lower · Full body · Heavy lower · Heavy push | Partly | Use heavy, medium and light days instead of four heavy ones. | Serious Strength |
| 94 | 5d Full Classic Adv | Heavy push · Heavy lower · Heavy pull · Heavy lower · Heavy push | Partly | Bench goes from 2 to 4 times a week, with pauses. Lighter week 6. Real taper in weeks 12–13. No 100 push-ups on heavy days. | Meet Prep |
| 95 | 5d Full Sculpt Found | Row + light arms · Hip thrust + bands · Core or bands · Hip thrust + bands · Row + light arms | No match | Restore squat, bench and deadlift. There are none now. | Serious Strength |
| 96 | 5d Full Sculpt Adv | Row + light arms · Hip thrust + bands · Row + light arms · Hip thrust + bands · Row + light arms | No match | Restore squat, bench and deadlift. There are none now. | Meet Prep |

### Endurance (#97–112)

**Lines up:** running paces come from the user's own fitness. **Change:** the app prescribes the all-out 12-minute test on every endurance day in weeks 1, 7 and 13, so twice in week 1. Easy runs jump from 3 to 4 miles in week 3, a 33% increase against the report's 10% limit.

**Match:** 0 close, 7 partly, 9 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 97 | 3d Express Classic Found | Endurance run · Speed run · Endurance run | No match | Three easy run/walks. Remove both week-1 all-out tests and the weekly speed run. Start from the user's own distance. | First 5K |
| 98 | 3d Express Classic Adv | Endurance run · Speed run · Endurance run | Partly | One hard run a week, one easy, one long. One fitness test, not two in the same week. | Faster 5K/10K |
| 99 | 3d Express Sculpt Found | Core (no run) · Core (no run) · Core (no run) | No match | Restore the runs. There are none now. | First 5K |
| 100 | 3d Express Sculpt Adv | Core (no run) · Core (no run) · Core (no run) | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 101 | 4d Full Classic Found | Endurance run · Speed run · Endurance run · Full body | Partly | Same run fixes as #98. Make the strength day heavy legs, calves and hips. | Faster 5K/10K |
| 102 | 4d Full Classic Adv | Endurance run · Speed run · Endurance run · Full body | Partly | Same run fixes as #98. Make the strength day heavy legs, calves and hips. | Faster 5K/10K |
| 103 | 4d Full Sculpt Found | Core (no run) · Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 104 | 4d Full Sculpt Adv | Core (no run) · Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 105 | 5d Express Classic Found | Endurance run · Speed run · Endurance run · Speed run · Full body | Partly | One quality run, not two. Same strength fix as #101. | Faster 5K/10K |
| 106 | 5d Express Classic Adv | Endurance run · Speed run · Endurance run · Speed run · Full body | Partly | One quality run, not two. Same strength fix as #101. | Faster 5K/10K |
| 107 | 5d Express Sculpt Found | Core (no run) · Core (no run) · Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 108 | 5d Express Sculpt Adv | Core (no run) · Core (no run) · Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 109 | 5d Full Classic Found | Endurance run · Speed run · Endurance run · Speed run · Heavy lower | Partly | One quality run, not two. Keep Heavy Lower two days from the long run. | Faster 5K/10K |
| 110 | 5d Full Classic Adv | Endurance run · Speed run · Endurance run · Speed run · Heavy lower | Partly | One quality run, not two. Keep Heavy Lower two days from the long run. | Faster 5K/10K |
| 111 | 5d Full Sculpt Found | Core (no run) · Core (no run) · Core (no run) · Core (no run) · Hip thrust + bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 112 | 5d Full Sculpt Adv | Core (no run) · Core (no run) · Core (no run) · Core (no run) · Hip thrust + bands | No match | Restore the runs. There are none now. | Faster 5K/10K |

### Hybrid Runner (#113–128)

**Lines up:** speed, strength, recovery and long run is close to the report's half-marathon week. **Change:** long runs start at 5 miles for everyone, reach only 8.75, and peak in the last week with no taper. **Nobody is ever offered these 16 programs** at sign-up.

**Match:** 0 close, 4 partly, 12 no match

| # | Options | What the week really contains | Match | What to change | Becomes |
|---|---|---|---|---|---|
| 113 | 3d Express Classic Found | Endurance run · Speed run · Long run | No match | Starts at 5 miles whoever you are. Start from the user's longest recent run; no all-out test in week 1. | Faster 5K/10K |
| 114 | 3d Express Classic Adv | Endurance run · Speed run · Long run | Partly | Long run stops at 8.75 miles and is longest in the final week. Build to about 12.5, then taper for 2 weeks. | Half Marathon |
| 115 | 3d Express Sculpt Found | Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 116 | 3d Express Sculpt Adv | Core (no run) · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Half Marathon |
| 117 | 4d Full Classic Found | Endurance run · Full body · Speed run · Long run | No match | As #113. Move strength off the day before the speed run. | Faster 5K/10K |
| 118 | 4d Full Classic Adv | Endurance run · Full body · Speed run · Long run | Partly | As #114. Order: quality run, strength, easy, long. Strength day: heavy legs, jumps, calves. | Half Marathon |
| 119 | 4d Full Sculpt Found | Core (no run) · Core or bands · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 120 | 4d Full Sculpt Adv | Core (no run) · Core or bands · Core (no run) · Core or bands | No match | Restore the runs. There are none now. | Half Marathon |
| 121 | 5d Express Classic Found | Endurance run · Full body · Speed run · Easy run · Long run | No match | As #113, with strength moved off the day before the speed run. | Faster 5K/10K |
| 122 | 5d Express Classic Adv | Endurance run · Full body · Speed run · Easy run · Long run | Partly | As #114 and #118. Keep the recovery day. | Half Marathon |
| 123 | 5d Express Sculpt Found | Core (no run) · Core or bands · Core (no run) · Core or bands · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 124 | 5d Express Sculpt Adv | Core (no run) · Core or bands · Core (no run) · Core or bands · Core or bands | No match | Restore the runs. There are none now. | Half Marathon |
| 125 | 5d Full Classic Found | Endurance run · Full body · Speed run · Easy run · Long run | No match | As #113, then the half-marathon build with a 2-week taper. | Half Marathon |
| 126 | 5d Full Classic Adv | Endurance run · Full body · Speed run · Easy run · Long run | Partly | As #114 and #118. Keep the recovery day. | Half Marathon |
| 127 | 5d Full Sculpt Found | Core (no run) · Core or bands · Core (no run) · Core or bands · Core or bands | No match | Restore the runs. There are none now. | Faster 5K/10K |
| 128 | 5d Full Sculpt Adv | Core (no run) · Core or bands · Core (no run) · Core or bands · Core or bands | No match | Restore the runs. There are none now. | Half Marathon |

