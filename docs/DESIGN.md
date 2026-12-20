# A Snowball in Hell

## Decision log

**20 December 2026 · Choose B.** The outside review scored engagement, presentation, innovation, theme and pylon traceability at 20 points each. B *A Snowball in Hell* earned **71/100**, C *Snow Day, Allegedly* **69/100**, and A *Don't Wake the Moon* **67/100**. Those differences fall within re-scoring noise.

B makes the player spend the very thing they're trying to save. Its biggest risk, flight tuning, is testable on day one. A's single click per night risks feeling like another Boomshine-style chain reaction with little depth on replay. C depends on a coin flip and a joke that may wear thin. Keep A as the fallback if B fails the [M1 flight test](PLAN.md#m1-prototype). The [brainstorm](brainstorm.md) preserves the alternatives.

**20 December 2026 · Second outside review.** The reviewer predicted **78/100** with engagement **16/20**, presentation **16/20**, innovation **15/20**, theme **18/20** and pylon traceability **13/20**. The review estimated about 25 g of pickups on the Diner and 30 g on the Banquet against 29.25 g of passive melt alone. The old 150 g ball gained only about 3 px of radius in a 150 px gap.

Raise packing, pickup size and radius, teach growth in the first 20 s and narrow the final gates. Reward the low lane and carry the serving into the next night leg. [Issue 2.3](issues/2.3.md) will test whether the extra snow changes a flight. Keep the [M1 decision](PLAN.md#day-one-gono-go) first. Add a maintainer playtest log, code-drawn lettering, a music loop and three visual checks per M3 issue. Verify public sessions at M1 and track plans, issues, reviews and [cuts](PLAN.md#cut-order) by milestone.

**20 December 2026 · M1 GO for B.** Keep flight tuning unchanged and begin course production. In the [flat play check](playtest.md#m1-flat-flight), watching the ball and adjusting thrust left 36.1 g at the catch, above the 30% target and close to the beginner bot’s 34.75 g. Both blind rhythms melted after repeated contact with hot bounds. Keep that consequence and [make the first hit unmistakable](issues/3.2.md) so players can avoid a repeat.

The developer played and one run had partial assistance from a scripted reaction loop reading the exposed canvas state. The [day-one decision](PLAN.md#day-one-gono-go) defers first-time player testing to the end of M2.

**21 December 2026 · Keep the best serving per campaign order.** In the [automated walkthrough](playtest.md#2026-12-21--automated-ux-walkthrough), a melt on retry erased a 63 g Diner catch even though the card still showed a 63 g best. [Issue #24](issues/pt-24.md) makes trying for more snow safe. The cost is that a player can improve a campaign over unlimited attempts. Night Shift keeps its single-streak rules.

## Why it fits the theme

Show this exact text on the title screen and open the itch page with it.

> Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel.

A devil is waiting with an empty sundae glass. Squeeze the snowball to fly over fire and watch part of the serving spray away. Coast into a mint draft to catch fresh flakes, or dive for a rare drift. The ball can snowball past its starting size. A heavier serving earns more, takes more thrust to lift and may clip a pipe the smaller ball would have cleared.

## Flight and snow

Fly right automatically. Hold Space, the primary mouse button or one finger on the playfield to thrust. Release to fall. A tap gives at least one simulation tick of lift. There is no horizontal steering. The first press launches the order and fires the jet.

These are **starting values**. M1 tests flat flight before M2 adds course geometry and pickups. Keep the implementation in `src/sim/constants.ts`. Use pixels, seconds and grams. Positive y points down. A fresh ball weighs 100 g, so 1 g is one percentage point of the starting serving.

| Constant | Initial value | Rule |
| --- | ---: | --- |
| `TICK_HZ` | 60 | Fixed steps per second of active flight |
| `SCROLL_SPEED` | 200 px/s | Advance one 1,000 px section in 5 s |
| `CEILING_Y`, `FLOOR_Y` | 60, 500 px | Hot bounds across the whole course |
| `START_Y`, `START_VY` | 280 px, 0 px/s | Spawn at course distance zero |
| `START_G`, `MAX_G` | 100, 150 g | Allow a 150% serving |
| `NIGHT_MIN_G` | 60 g | Minimum carry into the next night leg |
| `GRAVITY` | 720 px/s² | Downward acceleration |
| `THRUST` | 2,200 px/s² | Upward acceleration at starting mass |
| `MAX_SPEED_Y` | 260 px/s | Clamp speed in either direction |
| `PASSIVE_MELT` | 0.65 g/s | Always applies during flight |
| `THRUST_MELT` | 2.4 g/s | Additional cost while held, even at the speed cap |
| `DRAFT_LIFT`, `DRAFT_PACK` | 960 px/s², 8 g/s | Free upward acceleration and fresh snow inside a draft |
| `DRIFT_PICKUP` | 25 g | Pack once per patch per attempt |
| `MASS_BASE`, `MASS_SCALE` | 0.55, 0.45 | Relative mass for thrust |
| `RADIUS_BASE`, `RADIUS_SCALE` | 10, 22 px | Core radius and growth scale |
| `FOUNDRY_DRAFT_X`, `FOUNDRY_PIPE_GAP` | 470, 170 px | Left edge of the first draft and opening of the first pipe in order 2 |
| `BANQUET_TABLE_TOP` | 320 px | Top of each Banquet divider. Its lower edge stays at y 355. |
| `BANQUET_DRIFT_X`, `BANQUET_DRIFT_Y` | 100, 260 px | Local top-left of the extra 100 × 40 px drift in section six |
| `FINAL_GATE_GAP` | 110 px | Height of the last pipe opening in the Foundry and Banquet |
| `HIT_DAMAGE`, `HIT_GRACE`, `KICK_SPEED` | 8 g, 45 ticks, 180 px/s | One singe, shared cooldown and push away from heat |

For snow `g > 0`, set `s = g / START_G`. Use `mass = MASS_BASE + MASS_SCALE * s` and `radius = RADIUS_BASE + RADIUS_SCALE * sqrt(s)`. At 25 g the radius is 21 px, at 100 g it is 32 px and at 150 g it is about 37 px. Use the same circle for the visible ball and contacts. Draw a thin **32 px radius** ring over the snow at all sizes. It always marks 100%, including on night legs. Keep the ring visible against cream and flash it mint when snow grows past it.

### One simulation tick

1. Sample the held input and whether the center starts inside a draft. With `dt = 1 / TICK_HZ`, compute `ay = GRAVITY - held * THRUST / mass - inDraft * DRAFT_LIFT`. Flags are zero or one. Clamp `vy + ay * dt` to the speed limits, then advance y by the new velocity times dt. Derive distance from elapsed ticks.
2. Apply `(inDraft * DRAFT_PACK - PASSIVE_MELT - held * THRUST_MELT) * dt` to grams. Clamp to the snow limits. Zero ends the order immediately. Keep full precision through play.
3. On circle contact with an unclaimed drift, add the pickup up to the cap and consume that patch. Recompute radius after changes. Touching a hot rectangle or bound counts as a hit, including tangency. Flame animation never changes the hurt area.
4. On the first eligible contact, subtract damage once, emit one hit and allow the next hit at tick `hitTick + HIT_GRACE`. Kick vertically toward the opening, using the nearer vertical exit for a central divider. Keep the ball inside the outer bounds even during grace. Heat costs snow, never horizontal speed. Staying on the floor burns again when grace expires.
5. Check for zero before the finish. At the finish line any positive amount drops automatically into the glass at any height. Freeze the outcome until the player chooses what to do next.

A clean 45 s flight loses 29.25 g to heat. With no pickups or hits, 15 s of thrust leaves 34.75 g. Holding against the speed cap wastes snow. Short puffs followed by coasting buy a bigger dessert. A 1.4 s draft ride now packs 11.2 g before melt, up from 4.2 g. Two such rides plus a drift offer 47.4 g. Record actual time inside each column because lift can push the ball out early.

## Course kit

An order is an ordered list of section records. Each has a stable ID, kind, length and local rectangles or parameters. Compile positions by summing lengths. Store geometry as data shared by drawing, collision tests, bots and replays. All starter sections are 1,000 px long. Coordinates below are local x and canvas y. Leave open approaches and exits so sections can be shuffled.

| Key and kind | Starter geometry | Player decision |
| --- | --- | --- |
| F · flat | Only the two hot bounds | Find a pulse rhythm or settle before the catch. |
| L · floor flames | x 300–650, hot from y 405 to the floor | Puff early. Later variants raise the tips to y 330. |
| H · ceiling heat | x 300–650, hot down to y 215 | Cut thrust before the striped overhang. |
| D · draft column | x 300–700, y 245–480 | Enter low and release. Rising chevrons and flakes show where packing stops. |
| S · drift patch | x 450–550, y 395–435, one pickup ID | Dip close to the floor for an optional refill. |
| P · pipe gap | x 420–580, hot above and below a 150 px opening centered at y 280 | Aim the whole circle through. The final variants below tighten the opening. |
| X · low/high split | x 200–800, hot divider at y 245–355. Draft at x 300–700, y 390–480 | The narrow low lane packs snow and lifts toward the divider. The wider upper lane offers no cooling. |

The **X+** split adds one drift at x 300–400, y 420–450 in the low lane. The early pickup lets the player see the bigger ball while still under the divider. The final **P** in each pipe course keeps the pipe width and shrinks the opening to 110 px. In the Banquet only, end the lower pipe at y 355 so the low lane continues under it. The player can stay low with a heavy serving or spend snow climbing for the tighter high opening.

At the Banquet final gate the high opening spans y 160–270. A horizontal path at y 194 leaves 34 px to the nearest hot edge. A 100 g circle clears it by 2 px and a 140 g circle (radius ≈36 px) overlaps. Compare the same center path at both sizes to isolate clearance from changes in lift.

### Three orders

Each campaign order starts with 100 g and lasts 2,700 active ticks. Nine sections give 45 s per customer and 2 min 15 s of flight for a clean shift. For flames and splits, parentheses give the top of the heat. For pipes, they give the gap center and optionally the opening height in pixels. S+ adds a second patch ahead of the standard drift.

| Order | Section sequence | First lesson and finish |
| --- | --- | --- |
| 1 · The Diner | `L D D L F S F L F` | Clear a low flame. Ride both drafts to grow past the 100% ring during the second, within 20 s. A tiny devil taps a spoon against a glass. |
| 2 · The Foundry | `D L(330) H D P(320,170) S H P(240,110) F` | The opening draft spans x 470–870. Alternate rise and release. A smith catches the serving under striped pipes. |
| 3 · The Banquet | `L(330) H X+(320) P(330) D S+ X(320) P(215,110) F` | Pack snow low at the first split. At the second, choose the low bypass or climb to the high gate before the giant goblet. |

On the Diner the draft windows are 6.5–8.5 s and 11.5–13.5 s at 200 px/s. At the crossing in the second draft, show an expanding mint ring and the grams packed so far in that draft. Repeat the 800 ms pulse with the pickup amount on every drift. Keep the cream edge visible outside the fixed reference ring. Save the crossing tick and peak grams with the route trace.

#### Foundry review measurements

[Issue 2.6](issues/2.6.md) replaced the opening flat with a draft before the high flames and widened the first pipe from 150 to 170 px. The second draft and 110 px final opening stay in place. The opening gives 2.35 s to settle before packing. Moving the original draft to the first section at its standard position still melted the beginner at tick 1,974.

Both [M1 controllers](../src/sim/bots.ts) used seed 2026, the same flight constants and y 280 throughout. Ticks count completed simulation steps. Grams below are rounded for reporting only.

| Order and controller | Before 2.6 | After 2.6 |
| --- | --- | --- |
| Foundry beginner | 0 g, 8 hits, melted at tick 1,998 | 21.26 g, 5 hits, served at tick 2,700 |
| Foundry practiced | 25.20 g, 3 hits, served at tick 2,700 | 41.90 g, 2 hits, served at tick 2,700 |
| Banquet beginner | 0 g, 8 hits, melted at tick 1,790 | 0 g, 8 hits, melted at tick 1,790 |

The [route tests](../src/sim/routes.test.ts) require at least 15 g for the Foundry beginner and a practiced lead of at least 5 g. The Banquet still asks the player to choose a lane. Both saved six-tick routes clear it. These measurements do not establish first-time player difficulty.

#### Banquet review measurements

[Issue #25](issues/pt-25.md) gives players more room above both tables. On the original course, the beginner bot lost 32 g at the first split alone and melted before reaching the second. Changing the last gate could not help that run. Moving the top of each divider from y 245 to 320 keeps the low lane, draft and pickup intact. The extra 25 g drift spans world x 5,100–5,200 at y 260–300, within reach of a player who missed the low lane. The original low drift remains at x 5,450–5,550. Night Shift keeps the original sections.

Both [M1 controllers](../src/sim/bots.ts) targeted y 280 throughout, with seed 2026 and unchanged flight rules. The [route tests](../src/sim/routes.test.ts) compare unrounded catches against a 10 g beginner minimum and a 5 g minimum lead for practice.

| Banquet controller | Before #25 | After #25 |
| --- | --- | --- |
| Beginner, every 24 ticks | 0 g, 8 hits, melted at tick 1,790 | 13.06 g, 7 hits, served at tick 2,700 |
| Practiced, every 6 ticks | 0 g, 9 hits, melted at tick 1,935 | 41.11 g, 4 hits, served at tick 2,700 |

The wider upper lane makes the first split less punishing. Knowing when to dive still pays. The saved six-tick [low](traces/banquet-low.json) and [high](traces/banquet-high.json) routes both pack snow under the first table and still serve 99.55 g and 97.90 g respectively. The 110 px final opening and low bypass are unchanged. Only Banquet ghosts move to version 2.

### Night shift

Unlock after settling all three orders, even on a losing shift. Offer it on the receipt and remember the unlock on the title screen. Each new shift displays a seed. For each customer, start and end with F and use a seeded Fisher–Yates shuffle of `[L, L(330), H, D, S, P, X+]` between them. Derive each shuffle from the shift seed and customer index so a retry cannot reroll the route.

Start the first leg with 100 g. Bank each catch once. Start the next leg with `clamp(previousServedG, NIGHT_MIN_G, MAX_G)`, using the rounded portion on the receipt. A 42 g catch banks 42 g and starts the next leg at 60 g. A 125 g catch starts it at 125 g with the corresponding radius and mass. The extra low-lane drift gives a clean run a chance to grow across legs.

The first melt ends the streak. Rank by customers served, then total grams. In night shift, label retry “End streak & practice” while ranked. Retrying at any point closes the streak and replays that leg for practice only, restoring its original starting grams and route. A new ranked shift starts at customer one.

## Score, restart and ghost

- **Serve** any positive remainder. Round each successful portion to the nearest whole gram, with a minimum of 1 g. A melt earns 0 g. The campaign receipt sums the displayed portions, up to 450 g. For example, 42 g, a melt and 56 g give 98 g and a win.
- **Win** by serving at least two of three customers. Play all three even if the outcome is certain. Rank campaign bests by customers served, then grams. Show each portion beside that order's best.
- **Retry** with R or the restart button during flight or at an order result. Keep the same order, seed and starting grams. Reset pickups, input, timer, velocity, snow and pending effects in under 0.5 s, with no reload or countdown. Return to ready for a fresh launch press. Preserve prior orders and keep the highest rounded serving for this order in this campaign, even after a smaller catch, a mid-flight retry or a melt. Next or Finish banks that portion once, then clears it for the next order. A new campaign starts empty. The personal best and ghost from earlier campaigns never supply a serving.
- **Ghost** the best successful attempt for the matching rules version, course, seed, order and starting grams. Sample y every six active ticks, reconstruct x from distance and interpolate a mint dotted line with a plum outline around the current position. Show “No ghost yet” until a compatible best is available. Replace only on a higher served portion. Ignore failed, tied or incompatible traces. Save campaign bests locally and keep only the current night leg's trace in memory. Storage failure falls back to memory. The ghost has no physics or sound.

## Screens and transitions

| Screen | What the player sees and does |
| --- | --- |
| Title | Game name, exact theme statement, animated spray and empty glass. Show “Serve 2 of 3 orders to win. Grams left = score.” Start opens order 1 ready. The locked Night Shift button says “Finish the 3 orders to unlock”. After unlock it shows the best streak in customers and grams. Offer mute, ghost and fullscreen toggles. Hide fullscreen when unavailable or denied. |
| Ready → flight | Show the customer, order number and “Hold to lift · Release to coast” over the stationary course. Repeat the title goal and show one route tip per campaign order. Warn that both edges are hot at the Diner. Reveal the Foundry draft on launch to keep the smith clear. On the first Banquet attempt in each campaign, a dotted arrow leads under the first table into the mint draft. Show “Served 1/3” in flight, counting each customer with a serving once, including a kept catch on retry. Night Shift shows the seed and “A melt or retry ends the streak · next leg starts with your last serving (min 60 g)”. Esc opens Pause and T returns to the title. The first fresh launch press starts flight. Keep the ball near screen x 180. Show whole grams above the ring, switching below near the ceiling. Round as on the receipt, with at least 1 g for a live serving. |
| Pause | Escape, pause button or focus loss freezes flight and clears held input. Offer Resume, Retry and Title. From ready, Resume returns to the same card. In flight, freeze for a 600 ms 3–2–1 countdown. Apply thrust on the first active tick if Space or the pointer is still held. Discard taps released during the count and all paused time. |
| Catch or melt | Play a scoop into glass or leave an umbrella in a puddle. Show the attempt, personal best and grams Next or Finish will bank. Space advances after a catch. After a campaign melt, R or Space retries. Enter or tapping Next or Finish advances. Itemize heat (hit count × 8 g), thrust and passive melt in whole grams. These are gross costs before pickups and the zero floor. Finish after order 3 prints the receipt. In night shift, a catch offers Next and a melt opens the streak receipt. |
| Receipt | Print itemized portions, bests, total and a win or loss stamp on cream paper. Space or N starts Night Shift. R plays the campaign again and T returns to the title. A night receipt shows seed, streak, grams, best, Practice Last, New Shift and Title. Practice ends back at the unchanged receipt. |

Cap each flight frame at 100 ms. A gap over 250 ms in flight pauses before any ticks run. Only this pause shows “Paused: the game lost a moment”. The result accepts Space 350 ms after it opens, even if a toggle redraws it. Retry, R and pointer buttons work immediately. Space activates the focused menu action. Make every action tappable. Consume menu presses except for a hold through Resume. Label the canvas as an image on every screen. Mirror menu, result and receipt text in a polite live region, using stable descriptions during flight and score animations. Capture the play pointer, release on up or cancel and ignore additional fingers. Keep controls usable without hover.

## Presentation and sound

Use a fixed **960×540** canvas. Scale uniformly to fit the itch iframe, center with letterboxing and map pointers through that transform. In portrait on touch devices, show “Rotate for a bigger view” below the canvas in the letterbox. Refit on resize, rotation and fullscreen changes. Keep play usable if fullscreen is unavailable. Check touch and fullscreen in the [release plan](PLAN.md#release-plan). If time runs short, follow the [cut order](PLAN.md#cut-order) for optional controls, layouts and modes.

Draw an infernal soda fountain entirely in code. Use plum `#291632` for silhouettes, type and outlines, vermilion `#F04B37` for fire, hot peach `#FFB66B` for warning stripes and sparks, mint `#62EAD6` for drafts and ghost dots, and cream `#FFF5DC` for snow, glass highlights and receipt paper. Give drifts scalloped edges, drafts rising chevrons and danger bars diagonal stripes. Keep these shapes legible with sound off.

Scroll the Diner back bar, Foundry pipes and furnace glow, or Banquet chandeliers and long table behind the route. Night Shift cycles the three backdrops. At the checkered finish, arc the scoop into the glass and count the displayed portion up over 700 ms. Use the final rounded serving for the reaction. Under 25 g the customer sulks, otherwise they grin. A melt leaves an umbrella in a puddle beside the empty glass.

Use **code-drawn lettering**. Draw rounded block capitals with a plum shadow for the title and receipt stamp. Use a compact stroke alphabet with equal-width digits for labels and the HUD so changing gram counts stay centered. No font file or network request is needed.

Emit powder downward during thrust and inward on packing. Steam rises on melt and bursts on a hit. Each damaging hit freezes play for 60 ms of real time, then shakes the world up to 4 px for 120 ms. Keep the HUD still. Discard frozen time from the simulation accumulator. Cosmetic randomness must leave the course seed untouched.

Generate cues with ZzFX and one looping **ZzFXM** track for title and flight. Pair a bouncing bass line with short bottle notes and leave room for the whistle. Unlock audio on the first user gesture. Keep just one loop across transitions and retries. Mute silences both music and cues. Unmuting restores a single loop. Suspend audio while hidden or paused. Resume the same loop only when visible, unpaused and unmuted after interaction.

| Event | Cue |
| --- | --- |
| Start or retry | Short order bell |
| Thrust and low snow | Pulsed powder hiss with a whistle at `220 + 660 * (1 - g / MAX_G)` Hz. Repeat the whistle softly while coasting below 25 g. |
| Draft entry and drift pickup | Airy bottle note on entry and a two-note packed-snow crunch on pickup |
| Damage and melt | One sharp skillet spit per damaging hit and a descending steam sigh at zero |
| Catch and receipt | Glass clink rising with grams served, paper chatter, then a bright win chord or a low closing note |

For itch, capture a **630×500** cover with the ball, plume, glass and title, one looping GIF of a puff, coast and refill, and three distinct screenshots showing the Diner draft, Banquet split and final receipt.
