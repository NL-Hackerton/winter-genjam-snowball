# A Snowball in Hell

## Decision log

**20 December 2026 · Choose B.** The outside review scored engagement, presentation, innovation, theme and pylon traceability at 20 points each. B *A Snowball in Hell* earned **71/100**, C *Snow Day, Allegedly* **69/100**, and A *Don't Wake the Moon* **67/100**. Those differences fall within re-scoring noise.

B makes the player spend the very thing they're trying to save. Its biggest risk, flight tuning, is testable on day one. A's single click per night risks feeling like another Boomshine-style chain reaction with little depth on replay. C depends on a coin flip and a joke that may wear thin. Keep A as the fallback if B fails the [M1 flight test](PLAN.md#m1-prototype). The [brainstorm](brainstorm.md) preserves the alternatives.

## Why it fits the theme

Show this exact text on the title screen and open the itch page with it.

> Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel.

A devil is waiting with an empty sundae glass. Squeeze the snowball to fly over fire and watch part of the serving spray away. Coast into a mint draft to catch fresh flakes, or dive for a rare drift. The ball can snowball past its starting size. A heavier serving earns more, takes more thrust to lift and may clip a pipe the smaller ball would have cleared.

## Flight and snow

Fly right automatically. Hold Space, the primary mouse button or one finger on the playfield to thrust. Release to fall. A tap gives at least one simulation tick of lift. There is no horizontal steering. The first press launches the order and fires the jet.

These are **starting values** for the flat test in M1. Keep the implementation in `src/sim/constants.ts`. Use pixels, seconds and grams. Positive y points down. A fresh ball weighs 100 g, so 1 g is one percentage point of the starting serving.

| Constant | Initial value | Rule |
| --- | ---: | --- |
| `TICK_HZ` | 60 | Fixed steps per second of active flight |
| `SCROLL_SPEED` | 200 px/s | Advance one 1,000 px section in 5 s |
| `CEILING_Y`, `FLOOR_Y` | 60, 500 px | Hot bounds across the whole course |
| `START_Y`, `START_VY` | 280 px, 0 px/s | Spawn at course distance zero |
| `START_G`, `MAX_G` | 100, 150 g | Allow a 150% serving |
| `GRAVITY` | 720 px/s² | Downward acceleration |
| `THRUST` | 2,200 px/s² | Upward acceleration at starting mass |
| `MAX_SPEED_Y` | 260 px/s | Clamp speed in either direction |
| `PASSIVE_MELT` | 0.65 g/s | Always applies during flight |
| `THRUST_MELT` | 2.4 g/s | Additional cost while held, even at the speed cap |
| `DRAFT_LIFT`, `DRAFT_PACK` | 960 px/s², 3 g/s | Free upward acceleration and fresh snow inside a draft |
| `DRIFT_PICKUP` | 15 g | Pack once per patch per attempt |
| `MASS_BASE`, `MASS_SCALE` | 0.55, 0.45 | Relative mass for thrust |
| `RADIUS_BASE`, `RADIUS_SCALE` | 10, 14 px | Core and collision radius |
| `HIT_DAMAGE`, `HIT_GRACE`, `KICK_SPEED` | 8 g, 45 ticks, 180 px/s | One singe, shared cooldown and push away from heat |

For snow `g > 0`, set `s = g / START_G`. Use `mass = MASS_BASE + MASS_SCALE * s` and `radius = RADIUS_BASE + RADIUS_SCALE * sqrt(s)`. At 25 g the radius is 17 px, at 100 g it is 24 px and at 150 g it is about 27 px. Use the same circle for the visible ball and contacts. A thin 24 px reference ring stays fixed.

### One simulation tick

1. Sample the held input and whether the center starts inside a draft. With `dt = 1 / TICK_HZ`, compute `ay = GRAVITY - held * THRUST / mass - inDraft * DRAFT_LIFT`. Flags are zero or one. Clamp `vy + ay * dt` to the speed limits, then advance y by the new velocity times dt. Derive distance from elapsed ticks.
2. Apply `(inDraft * DRAFT_PACK - PASSIVE_MELT - held * THRUST_MELT) * dt` to grams. Clamp to the snow limits. Zero ends the order immediately. Keep full precision through play.
3. On circle contact with an unclaimed drift, add the pickup up to the cap and consume that patch. Recompute radius after changes. Touching a hot rectangle or bound counts as a hit, including tangency. Flame animation never changes the hurt area.
4. On the first eligible contact, subtract damage once, emit one hit and allow the next hit at tick `hitTick + HIT_GRACE`. Kick vertically toward the opening, using the nearer vertical exit for a central divider. Keep the ball inside the outer bounds even during grace. Heat costs snow, never horizontal speed. Staying on the floor burns again when grace expires.
5. Check for zero before the finish. At the finish line any positive amount drops automatically into the glass at any height. Freeze the outcome until the player chooses what to do next.

A clean 45 s flight loses 29.25 g to heat. With no pickups or hits, 15 s of thrust leaves 34.75 g. Holding against the speed cap wastes snow. Short puffs followed by coasting buy a bigger dessert.

## Course kit

An order is an ordered list of section records. Each has a stable ID, kind, length and local rectangles or parameters. Compile positions by summing lengths. Store geometry as data shared by drawing, collision tests, bots and replays. All starter sections are 1,000 px long. Coordinates below are local x and canvas y. Leave open approaches and exits so sections can be shuffled.

| Key and kind | Starter geometry | Player decision |
| --- | --- | --- |
| F · flat | Only the two hot bounds | Find a pulse rhythm or settle before the catch. |
| L · floor flames | x 300–650, hot from y 405 to the floor | Puff early. Later variants raise the tips to y 330. |
| H · ceiling heat | x 300–650, hot down to y 215 | Cut thrust before the striped overhang. |
| D · draft column | x 300–700, y 245–480 | Enter low and release. Rising chevrons and flakes show where packing stops. |
| S · drift patch | x 450–550, y 395–435, one pickup ID | Dip close to the floor for an optional refill. |
| P · pipe gap | x 420–580, hot above and below a 150 px opening centered at y 280 | Aim the whole circle through. Move the center for later gates. |
| X · low/high split | x 200–800, hot divider at y 245–355. Draft at x 300–700, y 390–480 | The narrow low lane packs snow and lifts toward the divider. The wider upper lane offers no cooling. |

### Three orders

Each order starts fresh and lasts 2,700 active ticks. Nine sections give 45 s per customer and 2 min 15 s of flight for a clean shift. Parentheses supply a variant's flame tip or gap center in pixels.

| Order | Section sequence | First lesson and finish |
| --- | --- | --- |
| 1 · The Diner | `L D F L D S F L F` | Clear a low flame and ride a blue-green draft in the first ten seconds. A tiny devil taps a spoon against a glass. |
| 2 · The Foundry | `F L(330) H D P(320) S H P(240) F` | Alternate rise and release. A smith catches the serving under striped pipes. |
| 3 · The Banquet | `L(330) H X P(330) D S X P(215) F` | Choose a lane twice. Decide whether to pack more before the high gate and glide into a giant goblet. |

### Night shift

Unlock after settling all three orders, even on a losing shift. Offer it on the receipt and remember the unlock on the title screen. Each new shift displays a seed. For each customer, start and end with F and use a seeded Fisher–Yates shuffle of `[L, L(330), H, D, S, P, X]` between them. Derive each shuffle from the shift seed and customer index so a retry cannot reroll the route.

Start each leg with 100 g. Bank each catch once and continue with another shuffled order. The first melt ends the streak. Rank by customers served, then total grams. In night shift, label retry “End streak & practice” while ranked. Retrying at any point closes the streak and replays that leg for practice only. A new ranked shift starts at customer one.

## Score, restart and ghost

- **Serve** any positive remainder. Round each successful portion to the nearest whole gram, with a minimum of 1 g. A melt earns 0 g. The receipt sums the displayed portions, up to 450 g. For example, 42 g, a melt and 56 g give 98 g and a win.
- **Win** by serving at least two of three customers. Play all three even if the outcome is certain. Rank campaign bests by customers served, then grams. Show each portion beside that order's best.
- **Retry** with R or the restart button during flight or at an order result. Keep the same order and seed. Reset pickups, input, timer, velocity, snow and pending effects in under 0.5 s, with no reload or countdown. Return to ready for a fresh launch press. Preserve prior orders. Only Next or Finish settles the current campaign slot, so retries cannot add portions together.
- **Ghost** the best successful attempt for the matching rules version, course, seed and order. Sample y every six active ticks, reconstruct x from distance and interpolate a faint dotted line around the current position. Replace only on a higher served portion. Ignore failed, tied or incompatible traces. Save campaign bests locally and keep only the current night leg's trace in memory. Storage failure falls back to memory. The ghost has no physics or sound.

## Screens and transitions

| Screen | What the player sees and does |
| --- | --- |
| Title | Game name, exact theme statement, animated spray and empty glass. Start opens order 1 ready. Night Shift appears after unlock. Offer mute, ghost and fullscreen toggles. |
| Ready → flight | Show the customer, order number and “Hold to lift · Release to coast” over the stationary course. The first fresh press starts flight. Keep the ball near screen x 180, with percentage above the ring, progress, retry and pause clear of the route. Show 1% for any positive amount below 1%. |
| Pause | Escape, pause button or focus loss freezes flight and clears held input. Offer Resume, Retry and Title. Resume on deliberate input with no elapsed-time catch-up. |
| Catch or melt | Play a scoop into glass or leave an umbrella in a puddle. Show grams, best and Retry immediately. Next leads to ready for the next order. Finish after order 3 prints the receipt. In night shift, a catch offers Next and a melt opens the streak receipt. |
| Receipt | Print itemized portions, bests, total and a win or loss stamp on cream paper. Offer Play Again, Night Shift and Title. A night receipt shows seed, streak, grams, best, Practice Last, New Shift and Title. Practice ends back at the unchanged receipt. |

Space activates the focused menu action. Make every action tappable. Consume menu presses so they never launch or thrust through an overlay. Capture the play pointer, release on up or cancel and ignore additional fingers. Keep controls usable without hover.

## Presentation and sound

Use a fixed **960×540** canvas. Scale uniformly to fit the itch iframe, center with letterboxing and map pointers through that transform. Refit on resize, rotation and fullscreen changes. Keep play usable if fullscreen is unavailable. Check touch and fullscreen in the [release plan](PLAN.md#m4-ship).

Draw an infernal soda fountain entirely in code. Use plum `#291632` for silhouettes, type and outlines, vermilion `#F04B37` for fire, hot peach `#FFB66B` for warning stripes and sparks, mint `#62EAD6` for drafts and ghost dots, and cream `#FFF5DC` for snow, glass highlights and receipt paper. Give drifts scalloped edges, drafts rising chevrons and danger bars diagonal stripes. Keep these shapes legible with sound off.

Emit powder downward during thrust and inward on packing. Steam rises on melt and bursts on a hit. Each damaging hit freezes play for 60 ms of real time, then shakes the world up to 4 px for 120 ms. Keep the HUD still. Discard frozen time from the simulation accumulator. Cosmetic randomness must leave the course seed untouched.

Generate cues with ZzFX after a user gesture. Mute covers all cues.

| Event | Cue |
| --- | --- |
| Start or retry | Short order bell |
| Thrust and low snow | Pulsed powder hiss with a whistle at `220 + 660 * (1 - g / MAX_G)` Hz. Repeat the whistle softly while coasting below 25 g. |
| Draft entry and drift pickup | Airy bottle note on entry and a two-note packed-snow crunch on pickup |
| Damage and melt | One sharp skillet spit per damaging hit and a descending steam sigh at zero |
| Catch and receipt | Glass clink rising with grams served, paper chatter, then a bright win chord or a low closing note |

For itch, capture a **630×500** cover with the ball, plume, glass and title, one looping GIF of a puff, coast and refill, and three distinct screenshots showing the Diner draft, Banquet split and final receipt.
