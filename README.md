# A Snowball in Hell

Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel.

[Play on itch.io](https://nlhackerton.itch.io/a-snowball-in-hell)

![The snowball coasts into a mint draft at the Diner and grows past the 100% ring.](itch/refill-small.gif)

Three devils ordered sundaes. Every puff that keeps you airborne costs a little dessert. Coast through a mint draft to grow past the 100% ring, then see if you still fit through the pipes. **Serve at least two of three customers to win.** The receipt tells you how many grams you saved.

## Controls

- Press **Space**, click **Start** or tap **Start**. Press again to launch.
- **Hold** Space, the left mouse button or one finger on the playfield to climb. **Release** to coast.
- **Esc** pauses or resumes. Hold through the 3–2–1 countdown to lift as flight resumes. On a ready card, **T** returns to the title. **R** retries the order. **Next** or **Finish** banks your best serving for this order in the current campaign.
- After a campaign melt, **Space** retries. Press **Enter** or tap **Next** or **Finish** to move on.
- **M** toggles sound and music, **G** toggles your best ghost and **F** toggles fullscreen on the title screen where supported.

Finish all three orders to unlock **Night Shift**. On the campaign receipt, press **Space** or **N** for shuffled routes, or **R** to play the campaign again. The title shows your best streak in customers and grams. Your last serving carries over, with a minimum of 60 g. Melting or retrying ends the streak.

## Release

| Item | Details |
| --- | --- |
| Game | [A Snowball in Hell on itch.io](https://nlhackerton.itch.io/a-snowball-in-hell) |
| Embed | 960×540 with itch.io’s fullscreen button and mobile-friendly flag enabled |
| Uploaded ZIP | [`a-snowball-in-hell-web.zip`](docs/issues/pt-34.md#package) · 431,795 bytes |
| SHA-256 | `905f85d25ce4f3a6cff0062ec5b4da7a334cb0002a73ec5634e6ee4bbe7b1ca6` |
| Cover | [`cover.png`](itch/cover.png) |
| Screenshots | [`itch/diner-draft.png`](itch/diner-draft.png), [`itch/banquet-split.png`](itch/banquet-split.png), [`itch/receipt.png`](itch/receipt.png) |
| Jam entry | [Winter GenJam 2026 on Hypolayer](https://git.hypolayer.com/jams/winter-genjam-2026) |

## How this was built

See the [commit map](#commit-session-and-issue-map) and the comments on issues [#1][i1] through [#15][i15] that pair early sessions with their commits.

Explore the [M4 plan][m4-plan], its [planning session][planning] and the [delivery plan][delivery] on hypolayer. Use the [repository copy](docs/PLAN.md) for links to individual issue notes, [build verification](docs/issues/4.5.md) and the [release checklist](docs/PLAN.md#release-plan).

| Stage | Decision and evidence |
| --- | --- |
| [Brainstorm](docs/brainstorm.md) | We narrowed [nine pitches][1703c7f] to a chain reaction, a delivery flight and a rumor mill. |
| [Selection](docs/DESIGN.md#decision-log) | We [picked the delivery flight][cbf8bd6] because every puff spends the cargo. A [second review][c6abef7] called for visible growth in the first 20 seconds. |
| [M1 · Prototype][m1] | With the [original flight rules][89cef12], the [flat-course bots][93e0203] delivered 34.75 g and 40.27 g. After the [play check](docs/playtest.md#m1-flat-flight), we [kept the tuning][d3c9853] and started building courses. |
| [M2 · Core loop][m2] | We [built three routes][ec4eacc]. An [earlier draft and wider first pipe][48c8501] took the Foundry beginner bot from a melt to [21.26 g served](docs/DESIGN.md#foundry-review-measurements). |
| [M3 · Juice and audio][m3] | We drew the [soda fountain][4724557] in code and paired [steam and hit-stop][5ac6ef7] with a [skillet hiss][8d3aa1f]. See the [impact captures](docs/issues/3.2.md#visual-review). |
| [M4 · Ship][m4] | We added [Night Shift][2213db1] and [ghosts][3573374]. [PR #20][pr20] brought the [title][58aa030] and a [review][review] that caught a reload bug. The [recheck][recheck] confirmed the [fix][844cffa] saves mute and ghost settings. [PR #21][pr21] added the [itch assets][10466ae]. We [tested the candidate ZIP](docs/issues/4.6.md) from a fresh extraction before the walkthrough fixes. |
| [M4 · Walkthrough][m4] | After the [automated walkthrough](docs/playtest.md#2026-12-21--automated-ux-walkthrough), we [kept the best serving per order](docs/DESIGN.md#score-restart-and-ghost) across retries. See the [checks](docs/issues/pt-24.md). |
| [M4 · Route tips][m4] | We [marked the first low lane](docs/issues/pt-25.md) and [eased the Banquet](docs/DESIGN.md#banquet-review-measurements). The beginner served 13.06 g and the practiced bot served 41.11 g. |
| [M4 · Controls and feedback][m4] | [Resume waits 600 ms](docs/issues/pt-26.md) and respects held thrust. The HUD shows grams, and a live region mirrors the screen text. [PR #29 review][review29] caught a missed second press during the countdown and a missing sound announcement. |

### Commit, session and issue map

All [Codex CLI sessions][sessions] are public. Before [PR #20][pr20], the maintainer ran `pylon commit` after each session. Those commit pages have no session link. The Issue column links directly to the pairing comments for #1–#15.

Starting with the [title screen][58aa030], each session ran `pylon commit` itself. Each development commit now links directly to its session.

Hypolayer created the merges. Their rows link the PR review or, when there was no review, the work being merged. The [PR #20 merge page][d7010b6] also lists the [#17 session][captures], which began after the merge. A dash means no corresponding session, issue or PR.

The map covers all 44 commits on main through [PR #37][pr37], oldest first. Only the final row uses a branch name and “This pull request” to identify the [#38][i38] change that updates this map.

| Commit | Change | Session | Issue | PR |
| --- | --- | --- | --- | --- |
| [5779296][5779296] | Create the README stub and `.gitignore` before any agent session | — | — | — |
| [1703c7f][1703c7f] | Brainstorm nine concepts | [Planning][ideas] | — | — |
| [cbf8bd6][cbf8bd6] | Choose the game and plan the milestones | [Planning][selection] | — | — |
| [3cfc4d3][3cfc4d3] | Set up flat flight | [Implementation][prototype] | [#1][i1] | — |
| [89cef12][89cef12] | Implement flight, melt and heat damage | [Implementation][flight] | [#2][i2] | — |
| [c6abef7][c6abef7] | Revise growth, Night Shift and the plan | [Planning][revision] | — | — |
| [62f257c][62f257c] | Build the tuning harness | [Implementation][harness] | [#3][i3] | — |
| [93e0203][93e0203] | Measure the flight budget | [Implementation][budget] | [#4][i4] | — |
| [d3c9853][d3c9853] | Record the M1 go decision | [Planning][go] | — | — |
| [198117d][198117d] | Compile seven section types | [Implementation][sections] | [#5][i5] | — |
| [5a2c431][5a2c431] | Add drafts and drift pickups | [Implementation][recovery] | [#6][i6] | — |
| [ec4eacc][ec4eacc] | Build the three routes | [Implementation][routes] | [#7][i7] | — |
| [fe5607e][fe5607e] | Settle orders and print receipts | [Implementation][results] | [#8][i8] | — |
| [eb45b7e][eb45b7e] | Add controls, pause and retry | [Implementation][controls] | [#9][i9] | — |
| [4724557][4724557] | Draw the soda fountain and HUD | [Implementation][art] | [#11][i11] | — |
| [5ac6ef7][5ac6ef7] | Add impacts and particles | [Implementation][impact] | [#12][i12] | — |
| [8d3aa1f][8d3aa1f] | Add sound effects and music | [Implementation][sound] | [#13][i13] | — |
| [2213db1][2213db1] | Unlock Night Shift | [Implementation][night] | [#14][i14] | — |
| [3573374][3573374] | Replay the best ghost | [Implementation][ghost] | [#15][i15] | — |
| [48c8501][48c8501] | Tune the Foundry and apply review fixes | [Implementation][foundry] | [#10][i10] | — |
| [58aa030][58aa030] | Build the title screen and iframe flow | [Implementation][title] | [#16][i16] | [#20][pr20] |
| [844cffa][844cffa] | Save mute and ghost settings after review | [Review and fix][fix] | [#16][i16] | [#20][pr20] |
| [d7010b6][d7010b6] | Merge title screen | [Review][fix] | [#16][i16] | [#20][pr20] |
| [10466ae][10466ae] | Capture assets and write the itch page | [Implementation][captures] | [#17][i17] | [#21][pr21] |
| [276a9ad][276a9ad] | Merge page assets | [PR work][captures] | [#17][i17] | [#21][pr21] |
| [ead4e9a][ead4e9a] | Document and reproduce the build | [Implementation][history] | [#18][i18] | [#22][pr22] |
| [6c8c308][6c8c308] | Merge build history | [PR work][history] | [#18][i18] | [#22][pr22] |
| [dede2f5][dede2f5] | Package and verify the itch ZIP | [Implementation][package] | [#19][i19] | [#23][pr23] |
| [a8d4d6f][a8d4d6f] | Merge packaging | [PR work][package] | [#19][i19] | [#23][pr23] |
| [bacf576][bacf576] | Keep the best serving on retry | [Implementation][retry] | [#24][i24] | [#27][pr27] |
| [372fe0e][372fe0e] | Merge campaign fixes | [Review][review27] | [#24][i24] | [#27][pr27] |
| [7b7c13e][7b7c13e] | Teach the routes and ease the Banquet | [Implementation][tips] | [#25][i25] | [#28][pr28] |
| [618caa0][618caa0] | Merge route changes | [Review][review28] | [#25][i25] | [#28][pr28] |
| [9406e43][9406e43] | Improve resume, feedback and accessibility | [Implementation][polish] | [#26][i26] | [#29][pr29] |
| [e243e58][e243e58] | Fix repeat holds and mute announcements | [Review and fix][fix29] | [#26][i26] | [#29][pr29] |
| [b3bde0e][b3bde0e] | Merge controls and feedback | [Review][fix29] | [#26][i26] | [#29][pr29] |
| [6343669][6343669] | Map the history and update the itch page | [Implementation][history30] | [#30][i30] | [#31][pr31] |
| [740d91d][740d91d] | Merge the history and page updates | [PR work][history30] | [#30][i30] | [#31][pr31] |
| [29d1524][29d1524] | [Record staging, clarify practice and refresh the itch assets](docs/issues/pt-32.md) | [Implementation][final32] | [#32][i32] | [#33][pr33] |
| [66a86c2][66a86c2] | Merge submission polish | [Review][review33] | [#32][i32] | [#33][pr33] |
| [77a0ced][77a0ced] | [Show Night Shift, explain frame gaps and suggest landscape](docs/issues/pt-34.md) | [Implementation][visible34] | [#34][i34] | [#36][pr36] |
| [cff078d][cff078d] | Merge Night Shift and pause changes | [Review][review36] | [#34][i34] | [#36][pr36] |
| [deeed39][deeed39] | [Complete the map and record the release](docs/issues/pt-35.md) | [Documentation][docs35] | [#35][i35] | [#37][pr37] |
| [345842b][345842b] | Merge the commit map and release notes | [PR work][docs35] | [#35][i35] | [#37][pr37] |
| `issue-38-final-docs` | [Refresh the receipt and update the map](docs/issues/pt-38.md) | [Documentation][docs38] | [#38][i38] | This pull request |

Pylon finds no Codex prompt and prints “skipping” for [2213db1][2213db1] ([session on #14][i14]), [3573374][3573374] ([session on #15][i15]) and [48c8501][48c8501] ([session on #10][i10]) because all three were registered as Claude Code commits before Codex became the default agent.

## Reproduce the build

Tested with **Node.js 26.14.0** and **npm 11.21.3**. Start in an empty directory with Git, `zip`, `unzip` and Python 3 available.

```sh
git clone https://git.hypolayer.com/nlhackerton/winter-genjam-snowball.git
cd winter-genjam-snowball
git rev-parse HEAD
npm ci
npx playwright install chromium
npm test
npm run build
npm run test:browser
```

The build checks types and enforces an 8 MiB limit on `dist/`. The browser suite rebuilds the game and runs it in a nested Chromium iframe. It refreshes screenshots under `docs/captures/`.

### Package and preview

Run `npm run package:itch` from the same checkout. It rebuilds the game, creates a ZIP with `index.html` at the root and compares a fresh extraction byte for byte with `dist/`. Chromium then plays the Diner opening from that extraction under a nested path. On success the command prints the size and SHA-256 and writes `dist-zip/a-snowball-in-hell-web.zip`.

For a manual preview, serve a fresh extraction locally.

```sh
preview=$(mktemp -d)
mkdir -p "$preview/itch/uploads/snowball"
unzip dist-zip/a-snowball-in-hell-web.zip -d "$preview/itch/uploads/snowball"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

Open [the extracted game](http://127.0.0.1:8000/itch/uploads/snowball/). Press Space once to reach the Diner, then hold and release Space to fly. Stop the server with Ctrl+C. The maintainer uploads the [verified ZIP](docs/issues/pt-34.md#package) and the separate [page assets](itch/) to itch.io.

### Developer tuning panel

Append `?tune` to the game URL to open the [flat-course panel](http://127.0.0.1:8000/itch/uploads/snowball/?tune) in the release build. We built this developer tool in [M1 issue 1.3](docs/issues/1.3.md) to measure the [flight budget](docs/issues/1.4.md). Adjust gravity, thrust and both melt rates, choose **Apply & restart**, then fly to see height, velocity, held time and grams. **Export trace (JSON)** saves the run for replay. **Reset defaults** restores the checked-in values. Remove `?tune` and reload to play the campaign.

## Credits

- **nlhackerton** — Winter GenJam 2026 entry, design decisions and play checks (automated walkthroughs and developer runs).
- [Phaser 4.3.0](https://github.com/phaserjs/phaser) and [Vite 8.4.4](https://vite.dev/) — game engine and build tools (MIT).
- [ZzFX 1.4.0](https://github.com/KilledByAPixel/ZzFX) and [ZzFXM 2.0.3](https://github.com/keithclark/ZzFXM) via [@zzfx-studio/zzfxm 0.1.5](https://github.com/thejustinwalsh/zzfx-studio/tree/main/packages/zzfxm) — sound effects and music (MIT).

## AI use

Codex CLI (`gpt-6.3-astra`) helped brainstorm and select the game, implement and test it, review changes and prepare the [itch page](itch/page.md). The game draws its art and lettering in code and synthesizes its sound effects and music.

[sessions]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions
[m4-plan]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/plans/m4-ship
[delivery]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/plans/plan
[pr20]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/20
[pr21]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/21
[recheck]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/20#issuecomment-2486
[review]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/20#issuecomment-2483
[m1]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/milestone/27
[m2]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/milestone/28
[m3]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/milestone/29
[m4]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/milestone/30
[i1]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/1#issuecomment-2530
[i2]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/2#issuecomment-2531
[i3]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/3#issuecomment-2532
[i4]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/4#issuecomment-2533
[i5]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/5#issuecomment-2534
[i6]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/6#issuecomment-2535
[i7]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/7#issuecomment-2536
[i8]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/8#issuecomment-2537
[i9]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/9#issuecomment-2538
[i10]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/10#issuecomment-2545
[i11]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/11#issuecomment-2540
[i12]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/12#issuecomment-2541
[i13]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/13#issuecomment-2542
[i14]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/14#issuecomment-2543
[i15]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/15#issuecomment-2544
[i16]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/16
[i17]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/17
[i18]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/18
[i19]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/19
[i24]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/24
[i25]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/25
[i26]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/26
[i30]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/30
[i32]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/32
[i34]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/34
[i35]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/35
[i38]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/38
[review33]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29469-a454-7e02-a9f3-f3c2b4180989
[review36]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29488-4b94-7da1-976e-7e61f05f3183
[docs35]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2948b-e251-7291-9294-4ab3a4778617
[docs38]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29494-969a-7262-a285-5ce3a27cc9c6
[history30]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2945b-649c-76f0-893f-4851e51f062e
[final32]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29466-5882-72c2-b102-0dcdcb289fa8
[visible34]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29482-c4ff-7b30-9537-a9bb23016c89
[polish]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2944e-3f6a-7231-adb0-074c1dad7a94
[review29]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/29#issuecomment-2585
[fix29]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29455-e53a-72d2-9e80-66830c5a7509
[tips]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29444-c5fc-78f0-bbdd-62f2e6add836
[retry]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2942c-09fd-7fd3-8854-99c89d363caa
[1703c7f]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/1703c7f8499fa31845ac209e701bd81de012ed56
[cbf8bd6]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/cbf8bd6b2c193d9fe3c31c24976c8562e3455730
[c6abef7]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/c6abef7aaa55546e0c2e7071d08d310474c0ebde
[89cef12]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/89cef126f856682906a06f0c3f369a254d92ec81
[93e0203]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/93e020347a09f5c64fd102d6182a5385ce435690
[d3c9853]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/d3c98539e636fbd4d912c946847558891b850b78
[ec4eacc]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/ec4eaccba1d06206661bb27d0a78c1043534f0be
[48c8501]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/48c850101c88a7d9278ee0fa791809acf5f7fa4a
[4724557]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/4724557da1464ca0119fa0597d708f500a571fdc
[5ac6ef7]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/5ac6ef72b5096225485a08089bf65440f099cc85
[8d3aa1f]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/8d3aa1fbbdfd9f49372a011f5f378004f2f62f30
[2213db1]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/2213db14374fe953112ae51431bf40f8562821ae
[3573374]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/357337409ca4692625c2e8b6c15f1e0244c1715f
[58aa030]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/58aa0300ce15652257984b94757cdd38c7edc0db
[844cffa]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/844cffa08dcd1bf88f433a20a288711f0767ef5a
[10466ae]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/10466ae70c9190a1172d6b6157fae04468bc2c35
[ideas]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2938e-2a95-7aa3-a6db-ea07f02fe8fc
[selection]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29394-9bbb-7872-92a4-94eb726b95c6
[revision]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2939e-b9dd-77f0-81da-3c69004655fd
[budget]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293a5-afbe-70c3-a3f3-378df2f134cf
[go]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293aa-d24b-7a32-999d-a8e490df775a
[routes]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293af-b9b8-7c82-9b0d-640983ba1c02
[foundry]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293f4-85c5-7f11-be92-e74927012e99
[art]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293be-fec0-77a1-89f7-dc5e43002fac
[impact]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293c5-1ae7-7001-b3e1-7af292a375aa
[sound]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293ca-8b17-7c42-8988-c22e0c56f485
[title]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293fa-c264-7390-b220-a4c60f814804
[fix]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29404-2611-7661-aa05-1c3395db39bc
[captures]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2940a-9acf-7a53-ad3f-0b4a9a7f2e65
[history]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29410-c0d6-73b3-90be-539d5c624455
[package]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29417-1129-7d93-9cff-0f5e992e832c
[prototype]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29398-712f-7ec3-af44-a7517252799c
[flight]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2939b-d191-7580-b3a8-55d2ddc68a3c
[harness]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293a2-3f72-7790-888b-0a4e8a52d189
[sections]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293ac-0ca3-78e2-9ce3-0674608ae651
[recovery]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293ae-3627-7ee1-9adc-e9a6a21b0858
[results]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293b3-20d7-75e2-a877-fa709cedc00f
[controls]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293b6-c316-7ef3-b826-1b448ed3a08f
[night]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293d0-0f65-7bf0-9c8c-37a154112c7a
[ghost]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293f0-11cd-7182-b97c-edf2e75fbdbb
[planning]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a293fb-4990-7073-9ed0-f424c51e177c
[review27]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a29441-fd43-7af0-ad1c-519882edb8f9
[review28]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions/01a2944a-c985-7471-bfc0-7fe5bd66874b
[pr22]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/22
[pr23]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/23
[pr27]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/27
[pr28]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/28
[pr29]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/29
[pr31]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/31
[pr33]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/33
[pr36]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/36
[pr37]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/pulls/37
[5779296]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/5779296e86b1691ceb2c2d61d5ecd5e1461aff52
[3cfc4d3]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/3cfc4d3fdd2d1ffda757612e92992495187358d1
[62f257c]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/62f257c7696b53a6173604d207e493034560a4f0
[198117d]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/198117d475325d14db13b5fd8194d437a78f7f85
[5a2c431]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/5a2c431c39e59d25c9d1aa2080003f80f6e615f5
[fe5607e]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/fe5607ef455121d97c6df73f58d87a449041f764
[eb45b7e]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/eb45b7e3b46cc8587bd93ab83004fd90113af0b2
[d7010b6]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/d7010b61bb00184717f21123813338132e8dc97e
[276a9ad]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/276a9ad0b20aa6af42ed19851a66ee3c2984f6ff
[ead4e9a]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/ead4e9a02b471e4cb11f8733c3224a580cbedc98
[6c8c308]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/6c8c308d129169b2631ef2c89d82bb30d9f0e50c
[dede2f5]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/dede2f5b7a53136e8df0c90d916c0c6e06f9986c
[a8d4d6f]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/a8d4d6f7cc32250cdd5c2e9d15ef56955839a791
[bacf576]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/bacf5763f037ca3c674ef597805b60a0d4c24eb4
[372fe0e]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/372fe0e903fd3d09b8c7e65243d8f39ab252988b
[7b7c13e]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/7b7c13ec1ab9a5307ff562d7789483232314b8eb
[618caa0]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/618caa0974e3d2dcb0b790fecfceb106c25357da
[9406e43]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/9406e43307f36109d11fd9c734dd7f5ea1106aad
[e243e58]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/e243e58bbfc730a29212ad5002042db5d19f613b
[b3bde0e]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/b3bde0e26c308989291a4d6e91c4bdaaa44faa02
[6343669]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/63436691efffe7b3a38664e9ed2f30e05efda627
[740d91d]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/740d91d45076daa2452459f4d88aafacb49395be
[29d1524]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/29d1524ad2b04146cf5c8ba4109f4d9b763c985d
[66a86c2]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/66a86c2dd6b08be2f9393334690db5f8c0495ea0
[77a0ced]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/77a0ced9a14ba3d66ea8d7d05d40cb3d3582d99a
[cff078d]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/cff078da8aaa9c6706338ba883b1e2c9f59cc346
[deeed39]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/deeed397d57f20f8748dd6229459f924a3d194a2
[345842b]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/commit/345842bed7a9579f5e74a02dbb3edecfa26235d2
