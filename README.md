# winter-genjam-snowball

Entry for Winter GenJam 2026 (theme: **snowball**), a browser game built with an AI coding agent (Codex CLI).
Every change is committed with [pylon](https://hypolayer.com/pylon), so the agent sessions behind each commit can be followed on hypolayer.

## How this was built

Follow the [brainstorm](docs/brainstorm.md), [selection and second review](docs/DESIGN.md#decision-log), [milestones](docs/PLAN.md) and [release plan](docs/PLAN.md#release-plan). The [flat prototype](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/3cfc4d3fdd2d1ffda757612e92992495187358d1) and [flight rules](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/89cef126f856682906a06f0c3f369a254d92ec81) are in place. See the [public sessions](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions) and the [M4 release plan](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/plans/m4-ship).

From a clean checkout with Node 26.14.0 and npm 11.21.3, run `npm ci`, `npm test` and `npm run build`. The static build goes to `dist/`. For the nested iframe check, install Chromium with `npx playwright install chromium` and run `npm run test:browser`.

To use the [M1 tuning harness](docs/issues/1.3.md), run `npm run dev` and append `?tune` to the local URL. **Apply & restart** starts a fresh trace with the edited values. Press Space or tap the canvas to launch. **Export trace (JSON)** saves the run so far, including one held flag per active tick. **Reset defaults** clears the run and restores the checked-in values.

Both [flat flight bots](docs/PLAN.md#m1-prototype) passed with the original tuning. Run `npm test -- src/sim/bots.test.ts --silent=false` to print the measurements and verify the [saved traces](docs/traces/). The [maintainer play check](docs/playtest.md#m1-flat-flight) supported the [M1 GO for B](docs/PLAN.md#day-one-gono-go). Fresh-player sessions are planned for the end of M2.

The [title screen](docs/issues/4.3.md) opens with the [itch page text](itch/page.md). Tap Start or press Space to open the Diner, then press again to launch. M toggles sound, G toggles the ghost and F toggles fullscreen on the title where available. After all three orders, choose Night Shift with N or tap its button. The [issue #16 session](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293fa-c264-7390-b220-a4c60f814804) covers the title and [nested iframe checks](scripts/check-title.mjs).

The [PR #20 review and fix](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29404-2611-7661-aa05-1c3395db39bc) added [preference storage](src/preferences.ts). Sound and ghost settings survive reloads when the iframe allows local storage. If storage is blocked, they last until reload.

The [issue #17 session](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2940a-9acf-7a53-ad3f-0b4a9a7f2e65) reused the title art and scripted flights for the [itch page assets](docs/issues/4.4.md). With FFmpeg on your PATH, run `npm run test:browser -- --capture-itch` to regenerate the [cover, GIF and screenshots](itch/) outside `dist/`. Run `npm test` to check the opening line, image headers and screenshot hashes. The ordinary browser check decodes the saved files without FFmpeg.

Run `npm test -- src/sim/routes.test.ts --silent=false` to reproduce the [M2 route checks](docs/PLAN.md#m2-core-loop), including the [Diner recovery](docs/traces/diner-recovery.json) and both Banquet finishes ([low](docs/traces/banquet-low.json), [high](docs/traces/banquet-high.json)). Each saved route trace includes the practiced bot’s height targets and one input per tick.

Only Next and Finish [settle an order](docs/issues/2.4.md). Run `npm run test:browser` to replay the three orders and verify that the receipt totals 98 g even after a retry and double-clicks.

[Flight controls](docs/issues/2.5.md) sample Space, the primary mouse button or one captured touch each tick. Escape or focus loss pauses flight. Use Space to resume or R to retry, then press again to launch. The [M2 browser check](scripts/check-controls.mjs) compares all three inputs and times ten retries each from flight and results.

[Issue 2.6](docs/issues/2.6.md) records the outside review, [Foundry measurements](docs/DESIGN.md#foundry-review-measurements) and [result and background captures](docs/captures/2.6/). The route command above prints hits, grams and melt ticks. The browser check covers long frames, rapid input, audio suspension and the 700 ms catch. It regenerates the captures in `docs/captures/`.

The [M3 soda fountain and HUD](docs/PLAN.md#m3-juice-and-audio) use code-drawn shapes and lettering. Run `npm run test:browser` to reproduce the [seven visual checks](docs/issues/3.1.md#visual-review), including the cream edge beyond the fixed 100% ring in the second Diner draft.

The same check captures [thrust, packing and impact](docs/issues/3.2.md#visual-review) and replays a two-hit Diner flight with and without effects. Append `?effects=off` to skip particles, hit-stop and shake when comparing runs by active tick.

The first game input unlocks the [ZzFX cues and ZzFXM loop](docs/issues/3.3.md). Press M or tap the speaker to mute both. To hear the same track continue on the title, press Escape during flight and choose Title. Run `npm test -- src/audio` for the cue checks and `npm run test:browser` for [unlock, looping and mute](scripts/check-audio.mjs).

Finish all three orders to unlock [Night Shift](docs/issues/4.1.md) on the receipt and title. Each catch banks the rounded serving and carries at least 60 g into the next leg. Retry ends the streak and starts practice on the same route. Run `npm test -- src/sim/night.test.ts --silent=false` to reproduce the [M4](docs/PLAN.md#m4-ship) shuffle and 100-catch checks.

The [best ghost](docs/issues/4.2.md) marks your highest rounded catch with mint dots. Press G or tap Ghost on the ready screen or a menu to hide or show the path. Campaign bests save locally when storage is available. Night Shift keeps only the current leg in memory for practice. Run `npm run test:browser` for the [reload, blocked storage and replay checks](scripts/check-ghost.mjs).
