# Manual playtest log

## M1 flat flight

On 2026-12-20 the maintainer (developer) played the nine flat sections of order 1 in a browser with Space. The production build of [`93e0203`](https://github.com/NL-Hackerton/winter-genjam-snowball/commit/93e020347a09f5c64fd102d6182a5385ce435690) was served locally. One run was partly driven by a scripted reaction loop reading the exposed canvas state. Fresh players will try the game at the end of M2.

| Attempt | Input | Result | Observation |
| --- | --- | --- | --- |
| 1 | Blind rhythm, hold 230 ms / release 520 ms | Melted in section 5 of 9, 0 g | The ball drifted into both the hot ceiling and floor repeatedly. Each damaging hit cost 8 g. |
| 2 | Blind rhythm, hold 140 ms / release 560 ms | Melted in section 6 of 9, 0 g | The ball sank and kept touching the floor. |
| 3 | Watch the ball and react after about 150 ms. Hold below the y = 300 line and release above it. | Arrived at tick 2,700 with 36.1 g (36%) | Adjusting thrust to the ball’s height cleared the 30% target by 6.1 g. |

| Tick (attempt 3) | Start | 251 | 500 | 992 | 1,488 | 1,988 | 2,479 | 2,700 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Snow left (g) | 100 | 93.9 | 87.6 | 76.1 | 63.4 | 52.1 | 41.1 | 36.1 |

The blind rhythms failed as intended. The [day-one decision](PLAN.md#day-one-gono-go) keeps the tuning and calls for [clearer feedback on the first hit](issues/3.2.md) so players can see how to avoid the next one.

## M2 sessions

The maintainer adds one row per session after [2.5](issues/2.5.md) and on retest. Use a player alias, record the order number or name and enter 0 g for a melt. Count retries after the first launch. Describe the moment that felt wrong in the player's words when possible.

| Date | Who | Order reached | Snow left (g) | Retries | What felt wrong |
| --- | --- | --- | ---: | ---: | --- |

In [2.6](issues/2.6.md), cite the date and alias for each finding, then link the fix or explain the deferral in the issue notes. Keep bot measurements in the [plan](PLAN.md#verification-contract).

## 2026-12-21 · Automated UX walkthrough

A reviewing agent drove the production build from the title through all three orders, the receipt and Night Shift. It used real keyboard and mouse events and two scripted controllers making decisions every 0.4 s and 0.1 s. No fresh human player participated. These measurements describe the walkthrough before [#24](issues/pt-24.md).

| Run | Observation |
| --- | --- |
| Diner, rhythm tapping | Melted in section 5 of 9 after 13 hits. |
| Route-aware controller | Served 63 g at the Diner and 90 g at the Banquet. |
| 0.4 s controller | Served 7 g at the Foundry with 7 hits. Melted at tick 1,790 on the Banquet with 8 hits. |
| Night Shift, fixed height target | Served 8 g on leg 1. Leg 2 started at 60 g. |

After a 63 g Diner catch, the agent pressed R, melted and pressed Space. The receipt listed 0 g served beside a 63 g best. The result gave no breakdown of the loss. The campaign goal appeared only at the receipt, and the Night Shift seed gave no clue why 8 g became 60 g.
