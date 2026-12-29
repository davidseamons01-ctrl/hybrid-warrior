# Testing with real people

Nobody outside this project has tried the rebuilt app yet. Six people is enough to find the big problems: three who have never followed a plan, and three who train regularly. Include at least one who trains at home and one who runs.

## Before each session (5 minutes)

- Use the tester's own phone if you can, and note the model and browser.
- Ask before you record anything. Don't write down their health answers.
- Say: "I'm testing the app, not you. Tell me what you're thinking. I'll stay quiet unless you're stuck."
- If they have a heart condition, are pregnant, or have pain now, test the screens only. Don't have them exercise. No coach or clinician has reviewed the plans yet.

## Tasks (about 30 minutes)

Read each one out. Don't show them where to tap. A pass means they did it without help.

| # | Say this | Pass | Who |
|---|---|---|---|
| 1 | "Set the app up for a goal you really have." | Plan chosen in under 3 minutes, and they can say why it fits | All |
| 2 | "What are you doing today, and how long will it take?" | Right answer within 10 seconds | All |
| 3 | "You're at home today with only what you own. Get a workout you can do." | They list their gear, and every exercise is one they could do | All |
| 4 | "Start the workout and record two sets." | Both sets saved with the right numbers | All |
| 5 | "This exercise hurts your shoulder. Do something else." | Finds Swap and picks a reason | All |
| 6 | "You typed the wrong weight on the first set. Fix it." | Fixed in under 20 seconds | All |
| 7 | "Start a run and lock your phone for a minute." | Time is still right after unlocking, and they heard or felt the cue | Runners |
| 8 | "You can't train on Thursday. Sort it out." | Moves or skips it | All |
| 9 | "Are you getting stronger?" (use sample history) | Right answer within 15 seconds | Regular trainers |
| 10 | "Change your goal without losing your history." | Finds Change program | Regular trainers |

After each task, ask how easy it was from 1 (very hard) to 7 (very easy).

To give someone sample history, open the app with `?themePreview=pro&profile=strength_34&days=40#progress` on a test server. It isn't their data.

## Only a real phone can show these

- [ ] Rest and run timers with the screen locked: sound and vibration (iPhone and Android)
- [ ] Music keeps playing when a cue sounds
- [ ] Airplane mode: log three sets, turn it back on, and check a second phone shows them once each
- [ ] VoiceOver or TalkBack: start a workout and log a set without looking
- [ ] Largest text size: nothing cut off
- [ ] The watch page on a real watch: sign in, log a set, see it on the phone
- [ ] Apple Health with a real watch (You → Steps and activity → Add from Apple Health): add the Shortcut, record a 10-minute workout on the watch, run the Shortcut, tap Add it. Compare average heart rate, time and active calories with the Fitness app, and steps with the Health app. The whole path was checked on a simulated iPhone (iOS 27.3) with made-up readings, from Safari and from the Home Screen app. A real watch still has to show that the workout times are found and how long the phone takes to catch up.
- [ ] Home Screen app: remove any old Hybrid icon after a sync, open the site in Safari, Share → Add to Home Screen. Check the icon, the launch screen, that nothing sits under the notch or home bar, and that pulling a sheet down closes it.
- [ ] Home Screen app in airplane mode: close it fully, open it, log a set, turn the signal back on. The set should reach another device.
- [ ] Add a body photo, close the app fully, open it again

## Two weeks of real use

Ask each tester to follow their plan for two weeks, then ask:

1. Which session did you skip, and why?
2. Was any weight clearly wrong? Which exercise?
3. Did anything hurt?
4. What did you want to do that you couldn't?
5. Would you keep using it?

## Score sheet

| Tester | New or regular | Phone | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Biggest problem |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | | | | | | | | | | | | | |
| B | | | | | | | | | | | | | |
| C | | | | | | | | | | | | | |
| D | | | | | | | | | | | | | |
| E | | | | | | | | | | | | | |
| F | | | | | | | | | | | | | |

Fix anything that two or more people fail. Stop and fix at once if someone gets a load that looks dangerous, or loses a logged set.
