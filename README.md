# A Snowball in Hell

Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel.

Play on itch.io: (link added at release)

![A smiling snowball jets over the flames toward a devil with an empty sundae glass.](docs/captures/4.4/cover.png)

Three devils ordered sundaes. Every puff that keeps you airborne costs a little dessert. Coast through a mint draft to grow past the 100% ring, then see if you still fit through the pipes. **Serve at least two of three customers to win.** The receipt tells you how many grams you saved.

## Controls

- **Start** with Space or tap Start. Press again to launch.
- **Hold** Space, the left mouse button or one finger on the playfield to climb. **Release** to coast.
- **Esc** pauses or resumes. Hold through the 3–2–1 countdown to lift as flight resumes. On a ready card, **T** returns to the title. **R** retries the order. **Next** or **Finish** banks your best serving for this order in the current campaign.
- After a campaign melt, **Space** retries. Press **Enter** or tap **Next** or **Finish** to move on.
- **M** toggles sound and music, **G** toggles your best ghost and **F** toggles fullscreen on the title screen where supported.

Finish all three orders to unlock **Night Shift**. Press **N** or tap Night Shift for shuffled routes. Your last serving carries over, with a minimum of 60 g. Melting or retrying ends the streak.

## How this was built

Explore the [Sessions tab][sessions], [M4 plan][m4-plan] and [delivery plan][delivery] on hypolayer. Use the [repository copy](docs/PLAN.md) for links to individual issue notes, [build verification](docs/issues/4.5.md) and the [release checklist](docs/PLAN.md#release-plan).

| Stage | Decision and evidence | Sessions and tracker |
| --- | --- | --- |
| [Brainstorm](docs/brainstorm.md) | We narrowed [nine pitches][1703c7f] to a chain reaction, a delivery flight and a rumor mill. | [Brainstorm session][ideas] |
| [Selection](docs/DESIGN.md#decision-log) | We [picked the delivery flight][cbf8bd6] because every puff spends the cargo. A [second review][c6abef7] called for visible growth in the first 20 seconds. | [Selection][selection] · [Second review][revision] |
| [M1 · Prototype][m1] | With the [original flight rules][89cef12], the [flat-course bots][93e0203] delivered 34.75 g and 40.27 g. After the [play check](docs/playtest.md#m1-flat-flight), we [kept the tuning][d3c9853] and started building courses. | [Flight budget][budget] · [Go/no-go][go] · [#1][i1] [#2][i2] [#3][i3] [#4][i4] |
| [M2 · Core loop][m2] | We [built three routes][ec4eacc]. An [earlier draft and wider first pipe][48c8501] took the Foundry beginner bot from a melt to [21.26 g served](docs/DESIGN.md#foundry-review-measurements). | [Routes][routes] · [Review fixes][foundry] · [#5][i5] [#6][i6] [#7][i7] [#8][i8] [#9][i9] [#10][i10] |
| [M3 · Juice and audio][m3] | We drew the [soda fountain][4724557] in code and paired [steam and hit-stop][5ac6ef7] with a [skillet hiss][8d3aa1f]. See the [impact captures](docs/issues/3.2.md#visual-review). | [Art][art] · [Impact][impact] · [Sound][sound] · [#11][i11] [#12][i12] [#13][i13] |
| [M4 · Ship][m4] | We added [Night Shift][2213db1] and [ghosts][3573374]. [PR #20][pr20] brought the [title][58aa030] and a [review][review] that caught a reload bug. The [fix][844cffa] saves mute and ghost settings. [PR #21][pr21] added the [itch assets][10466ae]. We [verified the upload](docs/issues/4.6.md) from a fresh extraction. | [Title][title] · [Fix session][fix] · [Recheck][recheck] · [Captures][captures] · [History][history] · [Package][package] · [#14][i14] [#15][i15] [#16][i16] [#17][i17] [#18][i18] [#19][i19] |
| [M4 · Walkthrough][m4] | After the [automated walkthrough](docs/playtest.md#2026-12-21--automated-ux-walkthrough), we [kept the best serving per order](docs/DESIGN.md#score-restart-and-ghost) across retries. See the [checks](docs/issues/pt-24.md). | [Retry session][retry] · [#24][i24] |
| [M4 · Route tips][m4] | We [marked the first low lane](docs/issues/pt-25.md) and [eased the Banquet](docs/DESIGN.md#banquet-review-measurements). The beginner served 13.06 g and the practiced bot served 41.11 g. | [Route tips session][tips] · [#25][i25] |
| [M4 · Controls and feedback][m4] | [Resume waits 600 ms](docs/issues/pt-26.md) and respects held thrust. The HUD shows grams, and a live region mirrors the screen text. [PR #29 review][review29] caught a missed second press during the countdown and a missing sound announcement. | [Polish session][polish] · [Review and fixes][fix29] · [#26][i26] |

**Session attribution.** The maintainer used pylon outside Codex to make the first 20 commits. Those development sessions appear in the [Sessions tab][sessions] without links on the commits. Starting with commit 21 ([#16][i16]), each Codex session commits its own work with pylon. The [title commit][58aa030] links directly to its session.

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

Open [the extracted game](http://127.0.0.1:8000/itch/uploads/snowball/). Press Space once to reach the Diner, then hold and release Space to fly. Stop the server with Ctrl+C. The maintainer uploads the [verified ZIP](docs/issues/4.6.md) and the separate [page assets](itch/) to itch.io.

## Credits

- **nlhackerton** — Winter GenJam 2026 entry, design decisions and playtesting.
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
[i1]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/1
[i2]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/2
[i3]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/3
[i4]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/4
[i5]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/5
[i6]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/6
[i7]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/7
[i8]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/8
[i9]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/9
[i10]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/10
[i11]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/11
[i12]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/12
[i13]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/13
[i14]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/14
[i15]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/15
[i16]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/16
[i17]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/17
[i18]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/18
[i19]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/19
[i24]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/24
[i25]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/25
[i26]: https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/issues/26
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
