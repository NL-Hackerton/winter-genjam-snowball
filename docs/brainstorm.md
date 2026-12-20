# Winter GenJam 2026 · Snowball

**Decision so far, 20 December 2026.** Nine pitches, three finalists, no winner yet. **A · Don't Wake the Moon** asks when to set off a chain reaction. **B · A Snowball in Hell** asks how much of your cargo to spend on flight. **C · Snow Day, Allegedly** asks when a rumor is big enough to print. Finalists A/B/C are to be judged next. This is a design discussion only.

## What we're choosing for

The team's 20 December survey found several growing downhill snowballs and snowball fights among 17 entries. That snapshot is our baseline for novelty. We want a player to see a snowball, understand a decision in ten seconds, finish a run in two to five minutes, and know what they'd try differently.

Budget roughly 2.5 implementation days for one developer plus Codex. Keep the remaining time for playtests, polish, the itch.io page and upload before **24 December at 15:00 UTC**. Design for a fast, static HTML5 build in the itch iframe. The proposed tools are Phaser 4, Vite with `base: './'`, code-drawn shapes, one OFL font and ZzFX/ZzFXM. No backend or paid assets. Favor inputs that also work on touch.

Engagement, presentation, innovation, theme and pylon traceability each earn up to ten jam points. The first four inform the pitches below. Traceability applies to every option. Use pylon for every commit and keep the reasons for choices, playtest findings and cuts in the session history.

## Nine pitches

### 1. Don't Wake the Moon · A

- **Verb — Detonate.** Pick one drifting snowball and the instant to pop it.
- **Snowball.** Each white ball bursts into a powder ring that pops every ball it reaches. The chain snowballs across the sky. One stray ring wakes the sleeping moon.
- **First ten seconds.** Tap the brightest ball. Five more pop in a rising scale. The last ring brushes past the moon's nose and it snorts in its sleep.
- **One run.** Take one shot per sky for ten short nights, meeting increasingly awkward chain targets while the moon drifts between clusters. About two minutes.

### 2. A Snowball in Hell · B

- **Verb — Thrust.** Squeeze a flying snowball to spray snow downward and lift it over the flames.
- **Snowball.** The passenger, fuel tank and delivery are the same visible ball. Heat melts it, and every burst of lift spends more of the snow you're trying to deliver.
- **First ten seconds.** Hold to clear a flame. The ball shoots up, visibly shrinks, then coasts through a cool blue updraft for free. A tiny devil waits with an empty sundae glass.
- **One run.** Make three increasingly hot deliveries in about two and a half minutes. Find a line that leaves each customer more than a spoonful.

### 3. Snow Day, Allegedly · C

- **Verb — Pass or print.** Choose who retells the forecast, then send it to the principal while it's still believable.
- **Snowball.** A snowball travels from mitten to mitten. Each child packs on snow and adds to or multiplies the reported snowfall. An oversized story falls apart under questioning.
- **First ten seconds.** Pass a one-inch forecast twice. Watch it become four inches, hit PRINT and see a huge SCHOOL CLOSED stamp land on the morning paper.
- **One run.** Try to cancel school on four of six mornings. Later principals demand more snow and tolerate less exaggeration. About two to three minutes.

### 4. Snowball Earth

- **Verb — Aim.** Sweep a narrow beam of sunlight around a tiny planet.
- **Snowball.** Frozen sectors turn the globe into a textured white snowball. Each frozen neighbor speeds a sector's freeze, so a neglected patch can swallow a continent.
- **First ten seconds.** Thaw a harbor and watch its two neighboring freeze meters slow down. On the far side, three ice caps join into a white crescent.
- **One run.** Keep at least one harbor open through three one-minute winters. Choose between rescuing a busy port for points and breaking a fast-growing ice front.

### 5. The Snowball Choir

- **Verb — Record.** Tap a rhythm into a looping bar, then play around your own echoes.
- **Snowball.** Each hit packs a snowball onto a circular music staff. On every lap it strikes its bell again. The arrangement snowballs until old notes crowd the spaces needed for new ones.
- **First ten seconds.** Tap twice, hear the duet come back, then squeeze a third chime between the first two. Three tiny snowballs bounce in time.
- **One run.** Fill eight increasingly tight four-bar phrases in about two minutes. Earn harmony for clean entries and lose a voice when two notes collide.

### 6. Cold Case at Platform Nine

- **Verb — Weigh.** Put snowballs on opposite pans of a luggage scale to find the one hiding a lost brass key.
- **Snowball.** Identical snowballs conceal different contents. Every trip to the warm scale melts one layer off each tested ball, changing its weight for the next comparison.
- **First ten seconds.** Two balls balance and drip. Compare a used ball with a fresh one and the seemingly obvious answer suddenly looks suspicious.
- **One run.** Solve five station lockers before the last train in three minutes. Later trays contain more candidates and fewer spare weighings. Track melt rings to avoid false accusations.

### 7. Soft Landing

- **Verb — Sculpt.** Slice portions off a suspended snowball to make cushions beneath falling parcels.
- **Snowball.** The round stock of packed snow above the street is finite. A wide slice makes a broad, thin landing pad. A compact piece absorbs a heavier impact.
- **First ten seconds.** Cut a generous slab to catch a piano. A teacup tumbles toward the other side of the street and you've only got a crescent left.
- **One run.** Unload six rooftops in three minutes. Read parcel shadows and ration one fresh ball per roof. Keep the fragile cargo intact for a perfect move.

### 8. Interest on Ice

- **Verb — Repay.** Allocate a fixed handful of heat tokens between three debts each payday.
- **Snowball.** Each debt is a snowball on a ledger. Unpaid balances compound in visible rings. Clearing a small debt frees its minimum payment to attack the next one.
- **First ten seconds.** Melt the smallest balance. Its payment slides into your next paycheck just as the biggest snowball sprouts another ring.
- **One run.** Get debt-free in twelve paydays, about three minutes. Chase an earlier payoff by weighing the quick win against the highest interest rate.

### 9. Return to Sender

- **Verb — Redirect.** Rotate elbow pipes to route a snowball through a pneumatic post office.
- **Snowball.** Each junction shaves a layer off the ball, revealing a new colored address underneath. The last exposed layer determines which mailbox will accept it.
- **First ten seconds.** Route a red ball through a bend. It comes out striped blue. Flip the last elbow just in time to hear the blue mailbox ding.
- **One run.** Sort three forty-five-second mailbags. Later balls share junctions, so the shortest route for one letter can ruin another's address.

## Comparative scores

These design estimates predate the play checks (automated walkthroughs and developer runs). Fun, novelty, theme and code-drawn presentation run from **1 weak to 5 strong**. Build risk runs from **1 low to 5 high** for the 2.5-day implementation window. Read risk separately. A high risk score is a warning.

| Concept | Loop fun | Novelty | Theme | Presentation | Build risk | Biggest uncertainty |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **A · Don't Wake the Moon** | 5 | 4 | 5 | 5 | 2 | Can players predict the last link? |
| **B · A Snowball in Hell** | 5 | 4 | 5 | 5 | 3 | Can a novice stay aloft on a fair fuel budget? |
| **C · Snow Day, Allegedly** | 4 | 5 | 5 | 5 | 2 | Will the risk feel worth taking after the joke lands? |
| Snowball Earth | 4 | 5 | 4 | 5 | 4 | Can a spreading freeze stay readable and recoverable? |
| The Snowball Choir | 4 | 5 | 4 | 5 | 5 | Will audio, animation and input agree inside the iframe? |
| Cold Case at Platform Nine | 3 | 5 | 4 | 4 | 4 | Can every tray be solved fairly within its limit? |
| Soft Landing | 4 | 4 | 5 | 4 | 5 | Can cuts and impacts behave as players expect? |
| Interest on Ice | 3 | 5 | 4 | 3 | 2 | Will a payoff feel good without a finance tutorial? |
| Return to Sender | 4 | 4 | 4 | 4 | 3 | Can players read the next address while routing two balls? |

The shortlist covers three different pleasures. A pays off a single well-timed decision with a spectacle. B rewards continuous control and route mastery. C turns a calculated gamble into a punchline. Earth and Choir have strong visual hooks, but their first playable versions already depend on delicate simulation or timing work.

---

## Finalist A · Don't Wake the Moon

> **First line on itch.io** — Start a snowball effect in the night sky without waking the moon.

### Play

One shot per night. Snowballs drift across a fixed sky. Aim at a ball to see its powder radius and which neighbors it would catch **right now**. Commit to freeze the layout. The chosen ball pops, then each newly reached ball pops once on the next beat. Every burst has the same radius. Resolve each wave together so two branches can meet without double-counting.

Reach the displayed quota and keep every burst clear of the moon's disc. A string of six safe pops beats a magnificent twelve-ball disaster. The interesting shot is often the moment a little bridge between two clusters drifts **out** of reach.

**Controls.** Hover to preview and click to pop. Left/right cycles through balls in a stable order and Space fires. On touch, press to preview, slide to change target and release to commit. Release over empty sky to cancel.

### One run

| Nights | What changes | What the player learns |
| --- | --- | --- |
| 1–2 | Eight balls, quota three, stationary moon well away from the opening cluster | Follow a ring to its neighbors. The first highlighted shot is safe. |
| 3–6 | Two crossing groups, quotas four to six, moon beside the richer group | Wait for a connection or let a dangerous one break. |
| 7–10 | Up to sixteen balls, quotas six to eight, moon gliding through a gap | Anticipate a narrow safe window and decide when to settle. |

Allow twelve seconds to aim and roughly two seconds for the chain and result. A timeout, missed quota or awakened moon costs the night. Play all ten nights. **Win with seven clear nights**, otherwise dawn catches you short. The final sky becomes a strip of ten moon faces showing exactly where the run went wrong.

**Score and retry.** On a clear night earn ten points per pop plus five per ball above quota. Failed nights earn zero. Show the best safe chain, total and previous best. Restart the same moving patterns immediately to chase ten smiling moons or a bigger safe chain.

### Look and sound

Cut-paper night sky in ink `#101733`, periwinkle `#8298ED`, snow `#F5FAFF` and moon gold `#FFD479`. Give the moon one eyelid, a nose and a tiny breath cloud. Draw thin expanding circles behind solid balls. A dotted warning arc marks the dangerous edge. On failure, hold the guilty ring against the moon for half a second as its eye snaps open.

Use ZzFX for a soft packed-snow crunch and one rising celesta note per wave. Chords widen with branch count. A sleepy inhale resolves into a snore on success or a startled bass honk on failure. Keep the background quiet enough to hear the chain.

### Scope and deciding test

**Minimum playable.** Three authored arrangements with mirrored positions and timing variations across ten nights, one radius, one moon, preview, quota, results and instant retry. **Stretch.** Constellation trails drawn from the best chain and a replay of the closest near miss.

**Main risk.** A distant wake-up can feel arbitrary. Freeze on commitment, draw parent-to-child trails and test each pattern for a repeatable safe shot. After a failed shot, ask a new player to point at the ball they needed to isolate. If they can't, preview a second wave before adding more levels.

---

## Finalist B · A Snowball in Hell

> **First line on itch.io** — Deliver a snowball through Hell using its own melting snow as jet fuel.

### Play

A devil has ordered a snow cone. The snowball moves right automatically and gravity pulls it down. Hold to fire a downward plume of powder. Release to coast. The ball's white core shrinks as snow is spent, while a thin outline preserves its original size. A large number inside the outline shows the remaining percentage.

Every second in Hell costs snow. Flying high over a furnace is safe but expensive. Dropping close to it might line you up with a free updraft just beyond the lip. The satisfying move is a tiny puff early enough to ride that draft all the way across the next fire.

**Controls.** Hold Space, the mouse button or a finger anywhere on the playfield for lift. Release to fall. A tap gives a small correction. Start each delivery with the same input, so the first press teaches lift. No steering or aiming.

### One run

Three deliveries of roughly 45 seconds each, with a fresh 100% snowball per order. Each ends in an automatic catch if any snow survives. A melted order gets a little cocktail umbrella in a puddle, then the next customer steps up.

1. **The diner.** Low floor flames, open ceiling and a long blue draft. Give the first customer a generous serving while learning to coast.
2. **The foundry.** Alternating floor and ceiling heat. Read striped warning bands and release early to duck under the pipes.
3. **The banquet.** Recombine familiar obstacles into a low shortcut through drafts and a wider, hotter upper route. End with a long glide into a giant glass.

Start tuning at one percentage point of passive melt per second and four extra per second of thrust. That leaves just under fourteen seconds of powered flight per clean trip. A flame singes eight points, nudges the ball clear and grants a brief grace period. The floor sizzles on contact to prevent sliding along it for free. A cool draft provides lift without spending fuel.

**Win and retry.** Deliver at least two of three orders to win. A ball at zero melts immediately and scores zero. Sum surviving percentages as grams served, with 100 grams in each fresh ball. Show each customer's portion beside its personal best. Retry the same course to improve the weakest order or serve all three.

### Look and sound

Side-on infernal soda fountain in plum `#291632`, vermilion `#F04B37`, hot peach `#FFB66B`, mint `#62EAD6` and cream `#FFF5DC`. Build cliffs from scalloped silhouettes, flames from tapered loops and devils from horns, eyes and impatient tapping spoons. Rising chevrons mark cool air. A shrinking powder trail makes waste visible.

Layer a short ZzFX hiss under thrust, a bottle whistle on drafts and a sharp skillet spit on damage. Give each catch a glass clink pitched by serving size. A sparse, jaunty ZzFXM bass line leaves room for the jet.

### Scope and deciding test

**Minimum playable.** One scrolling strip assembled from reusable hand-placed flame and draft sections, three orders, simple vertical motion, a fixed small collision circle, melt feedback and a receipt. **Stretch.** A ghost trail from the best delivery and distinct customer reactions for tiny and enormous servings.

**Main risk.** Players may spend all their snow just learning to fly. Tune gravity and thrust against the budget on a flat test stretch first. A novice should arrive with snow to spare, and a practiced player should gain visibly by pulsing. If holding feels compulsory, improve lift before designing more obstacles.

---

## Finalist C · Snow Day, Allegedly

> **First line on itch.io** — Make a one-inch forecast snowball into a school-closing rumor before the principal calls your bluff.

### Play

Each morning starts with a real one-inch forecast, a tiny snowball and four chances to pass it along. The principal's notice shows a believable range for closing school. Pick a classmate to retell the forecast or print the current story.

- **The careful kid** adds one inch, once per morning. Their mitten shows the exact result, then folds away after use.
- **The loud kid** adds two inches or doubles the current claim with equal odds. Both possible totals are printed on the mitten before you choose.
- **PRINT** submits the claim. It lights up as soon as the story reaches the closing range. The fourth pass prints automatically.

Each retelling adds a visible layer to the ball and changes a short headline. At four inches you get “BUS STEPS BURIED.” At eight, “BUS MISSING.” Over the limit, the principal pokes the ball with a ruler and it collapses around a single flake.

**The decision in one turn.** The principal accepts six to nine inches. Two loud passes took you from one to three to six. You used the careful kid to reach seven. Now print for seven points or risk the last pass on nine versus fourteen. Hitting nine exactly earns a bonus. Fourteen means school is open.

**Controls.** Click or tap either mitten or the print stamp. Use left/right for the two kids and Space to print. Keep all three actions in fixed positions. Show outcomes as numerals and ruler marks, with a cracked outline on any result that would bust.

### One run

Play six school mornings at roughly 20–30 seconds apiece, with no countdown. The proposed closing ranges in inches are **3–6, 5–8, 6–9, 7–10, 8–10 and 9–11**. The first morning guarantees a closure within two passes if you print as soon as you can. By midweek, plan a big jump before the rumor gets dangerous. The final mornings reward saving your one small correction. Change the headline and principal's expression each morning while keeping the arithmetic fixed.

**Win and retry.** Close school on four mornings to win. Printing too low or exceeding the upper bound loses the morning immediately. A closure scores the printed inches plus five for landing exactly on the upper bound. Class stays in session for zero points. The week's paper shows six stamps, the wildest headline and the score. Replay for six closures or risk a safe week for more exact hits.

### Look and sound

School newspaper collage in newsprint `#FFF1D0`, ink `#22243C`, snow blue `#A8DCF5` and stamp red `#D63946`. Two oversized mittens frame a lumpy white ball on a ruled desk. Use one chunky OFL display face, thick outlines and crooked rectangular stamps. Each new layer squashes on impact, then settles against the ruler.

Make ZzFX whisper syllables hop left and right with the ball. Raise their pitch as the claim grows. A rubber-stamp thump and three-note recess bell reward a closure. A dry paper crumple and a single school bell announce a bust.

### Scope and deciding test

**Minimum playable.** One desk, two recurring kids, six range cards, a small set of headlines keyed to depth, two stamp outcomes and a weekly scorecard. **Stretch.** A printable-looking front page assembled from the week's results and a second set of forecast cards.

**Main risk.** A coin flip might seem to decide the whole week. Limiting the careful kid to one pass gives players a reason to save it and a real choice about when to print. A check of all four-pass outcomes gives a 75% chance of closing on morning four using only loud passes, rising to 100% with well-timed use of the careful kid. Even optimal play for a closure gets just 56.25% on the last morning. Test whether that finale feels fair. Widen the last range if needed.

---

## Next decision

Give each finalist the same ten-second pitch and walk through one decision with a fresh player. For **A**, can they spot the dangerous link? For **B**, can they explain why they'd release thrust? For **C**, do they hesitate over a believable headline? Then ask which moment they'd like to try again and which one they'd show a friend. Use those answers and the smallest playable scope to choose. **A/B/C remain open.**
