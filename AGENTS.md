# Working on A Snowball in Hell

Read [the design](docs/DESIGN.md) and [milestone plan](docs/PLAN.md) before starting an issue. The [brainstorm](docs/brainstorm.md) is historical context. Keep the M1 flight decision ahead of course production.

## Implementation

- Use Phaser 4, TypeScript and Vite with `base: './'`. The static build must load from a nested itch.io path. Keep runtime assets local.
- Before writing Phaser code, install the locked dependencies if needed and read the Phaser 4 guides in `node_modules/phaser/skills/`. Check the installed types and guides when unsure. Never use Phaser 3-only APIs.
- Keep flight, melt, collisions, course generation, scoring and replay in pure TypeScript under `src/sim/`. No Phaser imports, browser globals, audio, storage or wall-clock reads there. Test the rules directly with Vitest. Scenes translate input into actions and render state and events.
- Advance the simulation at a fixed 60 Hz using an accumulator. Sample inputs by tick. Use a seeded RNG for shuffles, record the seed and isolate cosmetic randomness. Never use `Math.random()` in game rules. Pause and hit-stop discard elapsed time.
- Keep all tuning in `src/sim/constants.ts`. Define reusable course sections and order sequences as data. Share geometry between drawing and collisions. Keep measured tuning changes in sync with DESIGN.md.
- Use code-drawn art only, with the [DESIGN.md palette](docs/DESIGN.md#presentation-and-sound). Generate sound procedurally with ZzFX. Preserve Space, mouse and touch parity and the fixed 960×540 canvas.

## Sessions and checks

- Take one feature issue per focused session. Link its milestone and plan. Record the choice, evidence, trade-offs and any cuts. Keep changes small and leave unrelated files alone.
- Add or update deterministic tests with the feature. Before finishing a task, run `npm test` and `npm run build`. Fix regressions and report any checks that could not run. Run the issue's browser or packaging checks where applicable.
- Make one small commit per session through **pylon**. Never bypass session capture with a direct Git commit. Verify the session is linked. Keep the README's **How this was built** section current with session, plan and key decision links and reproducible build steps.
