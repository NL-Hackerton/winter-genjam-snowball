# A Snowball in Hell — delivery plan

Build against [DESIGN.md](DESIGN.md). Budget about 2.5 implementation days, then reserve time for playtests, packaging and submission before **24 December 2026, 15:00 UTC**. Finish M1 on day one before spending time on authored courses or presentation.

Each checkbox is a feature issue. Work in one focused pylon session per issue, with one small pylon commit linking the issue, milestone and evidence. Record decisions, measurements and cuts in the session. The checks below describe work to implement, not completed tests.

Keep one [issue body](issues/) per open checkbox until the hypolayer repository exists. Then file the feature issues there and link them to their milestone and release plan. Use `pylon plan new <milestone>` for each milestone. At each milestone end, review at least one pull request with `pylon review` and run `pylon plan revise` to record wrong guesses, evidence and cuts.

## Cut order

If time runs short, cut one item at a time in this order. Record the decision and retire only the checks specific to that item.

1. Fullscreen toggle.
2. 390×844 portrait frame.
3. Ghost.
4. Night-shift practice mode. Keep ranked play, carry-over and the first-melt ending.

Never cut flight tuning, juice, sound effects or music.

## Verification contract

- Make `npm test` run Vitest once, including headless simulations. Make `npm run build` type-check and build with Vite. Run both for every issue. From M1 onward fail the build if the sum of all regular files in a clean `dist/` exceeds **8 MiB (8,388,608 bytes)**. This is a project budget. Keep marketing captures outside the build.
- Add a scripted browser check for UI issues. Drive the production build under a nested path in an iframe. Use simulated input, a controllable clock and observable state or events for assertions. Fail on console errors and missing assets.
- Use the same pure step function in the harness, bots and game. Fix seed 2026 for the baseline. Log the course, tuning, seed, active ticks, held ticks, hit count, grams gained, grams lost and final grams. Compare unrounded grams to the 30 g threshold. Bot checks are hard gates. The maintainer records [playtests](playtest.md) separately, including fresh-player sessions at the end of M2.

## M1 prototype

- [x] **1.1 · Set up the playable flat stretch.** Install Phaser 4, Vite, TypeScript and Vitest, lock dependencies and set `base: './'`. Use nine flat sections as the order 1 prototype. Verify a fresh build loads under a subpath, the canvas is 960×540, and an unstarted order stays at tick zero.
  - **Notes** — `npm run test:browser` verified a 960×540 canvas at `/itch/uploads/snowball/` in an iframe, tick 0 after 2 s idle and tick 11 after 200 ms of scrolling. No tuning changes.
- [x] **1.2 · Implement flight and melt.** Unit-test a coast step and a powered step against the design equations. Check both speed limits, 25 g and 100 g radii, decreasing lift as mass grows, passive and powered costs, hot bounds, grace expiry and immediate loss at zero. Replaying identical inputs at 30, 60 and 120 render frames per second must give identical state after the same active ticks.
  - **Notes** — The flat replay (seed 2026) produced identical state at 30, 60 and 120 FPS after 360 ticks, with 220 held ticks, 4 hits and 55.3 g left. After the radius change in the second review, the replay still gave 4 hits and 55.3 g.
- [x] **[1.3 · Build the tuning harness](issues/1.3.md).** Allow gravity, thrust and both melt rates to be varied on the flat course. Show live height, velocity, held time and grams. Export a repeatable input trace and measured outcome. A test must replay the trace twice with identical events and finish state. Reset restores checked-in defaults.
  - **Notes** — Both replays of the [custom trace test](../src/sim/trace.test.ts) matched at 2,700 ticks (seed 2026, 809 held, 1 hit, 49.73 g left). Defaults unchanged. All 17 tests, build and nested iframe checks passed. Pylon link pending maintainer commit.
- [x] **[1.4 · Establish the flight budget](issues/1.4.md).** Start both bots at y 280. At tick zero and every 24 ticks thereafter, the beginner bot holds if `y + 0.15 * vy >= 280`, otherwise it releases. Keep that input until the next decision. The practiced bot uses the same rule every 6 ticks. Assert both reach 9,000 px at tick 2,700, the beginner has **≥30 g** left and the practiced bot delivers **≥5 g more**. Tune the shared constants first. Keep both controllers fixed and save the measurements.
  - **Notes** — Seed 2026, unchanged defaults. Both finished 9,000 px in 2,700 ticks with no hits. [Beginner](traces/flat-beginner.json) held 900 ticks and kept 34.75 g. [Practiced](traces/flat-practiced.json) held 762 and kept 40.27 g (+5.52 g). All 20 tests and the build passed. See the [day-one decision](#day-one-gono-go) and [open session check](#end-of-m1--public-session-check).

### Day-one go/no-go

**20 December 2026 · GO for B, A Snowball in Hell.** Proceed to M2 course production with the current flight tuning. Both bot gates passed. In the [maintainer’s flat play check](playtest.md#m1-flat-flight) on `93e0203`, reacting to the ball’s height left **36.1 g (36%)** at tick 2,700, comfortably above 30% and close to the beginner bot’s 34.75 g.

Both blind rhythms led to repeated hot-bound hits and melts in sections 5 and 6. That failure is intentional. [Issue 3.2](issues/3.2.md) should make the first 8 g loss obvious so players can steer clear of the next hit.

**Change to the original gate.** The developer played, and a scripted reaction loop reading exposed canvas state partly drove one run. We’re proceeding with first-time play still unverified. At the [end of M2](#m2-core-loop), give fresh players only the hold/release prompt on the same flat order. Record the first result against the 30% target and one short retry. Check whether players discover coasting and understand why shorter puffs save snow. After any tuning, use a fresh first attempt.

### End of M1 · Public session check

Verify the public hypolayer repository shows the pylon sessions linked to the commits and decision history. Check the mirror and record the links in the README. If import or attribution is still pending, record the blocker at M1, preserve the local sessions and recheck as soon as the repository is available.

**20 December 2026 · Open.** The [GitHub mirror](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/62f257c7696b53a6173604d207e493034560a4f0) was verified public through 1.3. The hypolayer import request for this repository is pending admin review. Support has been emailed. Public session verification remains blocked. M2 can proceed. After import, recheck [session attribution](https://git.hypolayer.com/nlhackerton), review and plan links.

## M2 core loop

- [x] **[2.1 · Compile the seven section types](issues/2.1.md).** Test flat, floor flames, ceiling heat, draft column, drift patch, pipe gap and low/high split from data. Assert unique pickup IDs, local-to-world offsets, open seams, circle tangency, clearance at two radii and one hit for simultaneous contacts. Verify damage at tick 0 and 45 with none in between.
  - **Notes** — At y 237 in the starter pipe, 25 g cleared and 100 g was tangent. Continuous heat hit only on ticks 0 and 45. All 39 tests, build and nested iframe check passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[2.2 · Add snow recovery](issues/2.2.md).** Test draft entry and exit, lift without thrust, packing at 8 g/s before melt, one 25 g pickup per patch, cap at 150 g and a larger hit circle after recovery. A zero-gram ball cannot be revived on the same tick.
  - **Notes** — [One second in a draft](../src/sim/recovery.test.ts) gained 7.35 g coasting or 7.31 g with one tick of thrust. A 25 g pickup turned 1.5 px of divider clearance into a same-tick hit. All 46 tests and the build passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[2.3 · Author the three routes](issues/2.3.md).** Assert the [three sequences](DESIGN.md#three-orders), variants, 9,000 px length and a reachable catch on each via recorded input or a bot. Keep the flat regression.
  - Run both unchanged M1 bots on the **actual Diner**. Require **≥30 g** at the beginner catch and **≥5 g more** for the practiced bot. Save a recovery trace crossing from ≤100 g to >100 g in draft two by tick 1,200 (20 s). Use it to check the fixed ring in 3.1.
  - Record both Banquet lanes. Require the practiced bot to reach **≥110 g** at least once in the low lane. For the Banquet, supply route-specific height targets to the same six-tick controller and save them with the trace.
  - Verify both final openings are 110 px. Sweep the same center path through the Banquet high gate at y 194. A **100 g** circle must clear it and a **140 g** circle must touch heat. Check the low bypass is open to the larger ball.
  - **Notes** — Unchanged tuning. Diner bots caught 50.64 and 59.74 g. [Draft two](traces/diner-recovery.json) crossed 100 g at tick 764 and peaked at 105.68 g. Foundry caught 25.20 g. Banquet reached 113.90 g before the [low](traces/banquet-low.json) and [high](traces/banquet-high.json) paths diverged. All 56 tests, build and iframe check passed. Pylon link pending maintainer commit.
- [x] **[2.4 · Settle orders and print results](issues/2.4.md).** Test catch, melt on the finish tick, rounding a positive fraction to at least 1 g, and a maximum 450 g shift. Exercise all eight three-order success patterns. Expect a win exactly when at least two succeed. Verify the receipt shows 98 g for 42, 0 and 56 g, and double activation cannot settle twice.
  - **Notes** — All [eight patterns](../src/sim/campaign.test.ts) passed. The iframe receipt showed a 98 g win (42 + 0 + 56) after retrying a 62 g catch and double-clicking Next and Finish. All 69 tests, build and browser check passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[2.5 · Wire controls, pause and instant retry](issues/2.5.md).** Replay equivalent Space, mouse and touch holds and compare states. Test tap, pointer cancel, focus loss and resume without catch-up. From flight and results, time ten restarts each in the loaded browser. Every restart must draw the same order ready in **<500 ms**, preserving seed and settled slots while clearing pickups, stale input and pending effects.
  - **Notes** — [Iframe checks](../scripts/check-controls.mjs) matched all three inputs through 54 ticks. Ten Banquet retries per case took at most 62.2 ms from flight and 61.0 ms from results, with identical ready frames, seed 2026 and 42 g / 0 g settled. All 70 tests and build passed. Tuning unchanged. Pylon link pending maintainer commit.
  - **Manual play after 2.5** — The maintainer logs each session in [playtest.md](playtest.md) with date, who, order reached, snow left, retries and what felt wrong. Keep bot results separate.
- [x] **[2.6 · Apply review and playtest findings](issues/2.6.md).** Address frame gaps, accidental settlement, rapid clicks and suspended audio. Measure the later orders, tune the Foundry, give each order a distinct backdrop and animate results. Verify existing best storage.
  - **Notes** — The [Foundry beginner](DESIGN.md#foundry-review-measurements) improved from a melt at tick 1,998 to 21.26 g. Practiced served 41.90 g. The Banquet beginner melted at tick 1,790. Reviewed [six captures](issues/2.6.md#visual-review). All 116 tests, build and browser checks passed. The maintainer retest remains open.
  - **End of M2** — Run the [deferred first-time player check](#day-one-gono-go) and record each session in the [playtest log](playtest.md#m2-sessions).

## M3 juice and audio

At the end of **every M3 issue**, use `npm run test:browser` to capture three distinct screenshots outside `dist/`. Review all three at play size. In that issue’s notes, link the captures and write what should be fixed or explicitly record that no fixes are needed. Include 3.3 even if only audio changed.

- [x] **[3.1 · Draw the soda fountain and HUD](issues/3.1.md).** Use code-drawn lettering and test the palette against the five design hex values. Assert render commands use the simulated radius, fixed 32 px reference ring and correct percentage at 1, 25, 100 and 150 g. Replay the Diner trace and verify visible growth past the ring in draft two by 20 s. Capture all three customers and the win and loss receipts. Check HUD bounds at 960×540.
  - **Notes** — [Diner](captures/3.1/diner-growth.png) crossed 100 g at tick 764 and showed 105% at 13.45 s. Reviewed [split](captures/3.1/banquet-split.png), [receipt](captures/3.1/win.png) and [other views](issues/3.1.md#visual-review). Fixed rim visibility, flame overlap and stamp spacing. All 79 tests, build and browser check passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[3.2 · Add impact and particles](issues/3.2.md).** With a fake clock, verify one hit produces one steam burst, a 60 ms freeze and a shake bounded by 4 px for 120 ms. Assert no HUD offset or extra simulation ticks. Check thrust and packing emit powder in opposite directions. Replaying with effects disabled must preserve the score and course.
  - **Notes** — Reviewed [thrust](captures/3.2/thrust.png), [packing](captures/3.2/packing.png) and [impact](captures/3.2/impact.png). Filled out the plume and widened the steam. The HUD stayed fixed through 120 ms of shake after 60 ms at tick 57. Both Diner replays served 42 g. All 84 tests, build and browser check passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[3.3 · Add ZzFX cues and a ZzFXM loop](issues/3.3.md).** Play one looping ZzFXM track on the title and in flight. Stub the audio sink and check the loop wraps, follows mute with the cues and never stacks across transitions, retries or unmute. Assert silence before interaction and while muted, one cue per discrete design event, increasing whistle frequency at 150, 100, 25 and 1 g in that order, and no lingering thrust sound on pause, retry or receipt.
  - **Notes** — Reviewed [title](captures/3.3/title.png), [flight](captures/3.3/flight.png) and [muted](captures/3.3/muted.png). Shortened the progress bar to clear the order name. One stereo loop wrapped at 672,000 frames. Whistle rose from 220 to 440, 770 and 875.6 Hz. All 95 tests, build and browser check passed. Tuning unchanged. Pylon link pending maintainer commit.

## M4 ship

- [x] **[4.1 · Unlock night shift](issues/4.1.md).** Test unlock after both winning and losing campaigns. For seeds 0–99, compare repeated shuffles, check the specified section counts and flat ends, and require more than one distinct layout across seeds. Start leg one at 100 g. Check each next start equals the previous rounded serving clamped to 60–150 g, including radius and lift. Bank only the actual serving. Simulate 100 successive catches without a forced ending. Verify first melt ends ranking, a new shift resets to 100 g and practice restores the same route and starting grams without changing the record.
  - **Notes** — Seeds 0–99 produced 99 distinct first legs. [Seed 2026](../src/sim/night.test.ts) banked 3,905 g in 100 consecutive catches. The [iframe](../scripts/check-night.mjs) verified both unlocks, 49 g banked, 60 g carried and an unchanged practice receipt. All 105 tests and build passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[4.2 · Replay the best ghost](issues/4.2.md).** Verify six-tick sampling, alignment at a known distance, replacement only by a better catch and rejection of mismatched seeds, starting grams or rules versions. Test reload, unavailable storage and ghost off. The same inputs must yield identical outcomes with and without a ghost.
  - **Notes** — The [iframe](../scripts/check-ghost.mjs) restored all 451 samples of a 62 g Diner catch after reload and replayed from memory with storage blocked. Identical inputs served 42 g with the ghost on and off. All 112 tests, build and browser checks passed. Tuning unchanged. Pylon link pending maintainer commit.
- [x] **[4.3 · Finish the title and iframe flow](issues/4.3.md).** Assert the [theme statement](DESIGN.md#why-it-fits-the-theme) matches the title and opening itch copy verbatim. Automate title → ready → flight → results → receipt → night shift. Test 960×540, 640×360 and 390×844 frames, touch after rotation, fullscreen entry and exit, and denied fullscreen. Assert centered 16:9 fit, no cropped controls and accurate pointer mapping.
  - **Notes** — [#16](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/16) · [M4 release plan](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/plans/m4-ship) · [Pylon session](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293fa-c264-7390-b220-a4c60f814804). Start waits for a fresh launch press. The title and [itch page](../itch/page.md) match the design. Reviewed [four captures](issues/4.3.md#visual-review). All 118 tests, build and nested iframe checks passed, including rotated touch and fullscreen denial. No cuts.
- [x] **[4.4 · Capture page assets](issues/4.4.md).** Validate a 630×500 cover, one looping multi-frame GIF and three distinct 960×540 screenshots. Check image headers, frame counts and dimensions. Capture the screenshots from scripted Diner draft, Banquet split and receipt states and compare hashes to reject duplicates.
  - **Notes** — [#17](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/17) · [M4 release plan](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/plans/m4-ship) · [Pylon session](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2940a-9acf-7a53-ad3f-0b4a9a7f2e65). The [itch page](../itch/page.md) opens with the title statement. Verified the cover, 70-frame loop and three distinct screenshots outside `dist/`. All 122 tests, build and nested iframe checks passed. No cuts.
- [ ] **[4.5 · Document the build history](issues/4.5.md).** Complete **How this was built** in the README. Link the pylon sessions, milestone and release plans, brainstorm, selection, tuning and route decision commits. Record tested Node/npm versions and clean checkout, install, test, build, archive and preview steps. Check local links, resolve commit IDs and run those instructions from a clean checkout.
- [ ] **[4.6 · Package the itch build](issues/4.6.md).** Run `npm ci`, the full test suite, build and browser checks. Zip the contents of `dist/` with `index.html` at archive root. Assert the 8 MiB unpacked budget, relative asset URLs and no missing or external runtime resources. Extract into a fresh subdirectory and replay the Diner smoke test from the archive.

## Release plan

1. **23 December · Candidate.** Record the candidate commit, pylon session links, test outputs, archive size and checksum.
2. **24 December · Staging.** Upload the verified HTML5 ZIP and page assets to an itch draft. Check the exact opening copy, readable controls, sound and music unlock, mute, touch hold and release on a phone, and fullscreen entry and exit if retained in the actual embed. Play through the receipt and retry once. These hands-on checks supplement the automated gates.
3. **Before 15:00 UTC · Submit.** Leave a two-hour buffer. Publish the tested itch page, submit it to Winter GenJam and enter the public pylon-linked repository on hypolayer. Verify both entries while signed out. Record live links and the matching commit. For a blocker, retest the fix or restore the last verified archive.
