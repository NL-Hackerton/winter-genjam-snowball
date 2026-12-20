# winter-genjam-snowball

Entry for Winter GenJam 2026 (theme: **snowball**), a browser game built with an AI coding agent (Codex CLI).
Every change is committed with [pylon](https://hypolayer.com/pylon), so the agent sessions behind each commit can be followed on hypolayer.

## How this was built

Follow the [brainstorm](docs/brainstorm.md), [selection and second review](docs/DESIGN.md#decision-log), [milestones](docs/PLAN.md) and [release plan](docs/PLAN.md#release-plan). The [flat prototype](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/3cfc4d3fdd2d1ffda757612e92992495187358d1) and [flight rules](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/89cef126f856682906a06f0c3f369a254d92ec81) are in place. Public session links are pending the [M1 hypolayer check](docs/PLAN.md#end-of-m1--public-session-check).

From a clean checkout with Node 26.14.0 and npm 11.21.3, run `npm ci`, `npm test` and `npm run build`. The static build goes to `dist/`. For the nested iframe check, install Chromium with `npx playwright install chromium` and run `npm run test:browser`.

To use the [M1 tuning harness](docs/issues/1.3.md), run `npm run dev` and append `?tune` to the local URL. **Apply & restart** starts a fresh trace with the edited values. Press Space or tap the canvas to launch. **Export trace (JSON)** saves the run so far, including one held flag per active tick. **Reset defaults** clears the run and restores the checked-in values.
