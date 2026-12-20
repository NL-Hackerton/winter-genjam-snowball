Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel.

![A snowball coasts through a mint draft and grows past the 100% ring.](refill-small.gif)

Three devils ordered sundaes, and every puff that keeps you above the flames costs a bite of dessert.

**Serve 2 of 3 orders to win; grams left are your score.**

## Controls

- Best in landscape on phones.
- Press **Space**, click **Start** or tap **Start**. Press again to launch.
- Hold **Space** or the **left mouse button** to lift. On a **touchscreen**, press and hold one finger on the playfield. Release to coast.
- **R** retries the order. In the campaign, you keep your best serving for that order.
- **Esc** pauses the game.
- **M** mutes or restores sound and music.
- **G** toggles the ghost of your best run.
- On the campaign receipt, **Space** or **N** starts Night Shift. **R** plays the campaign again.
- **F** toggles fullscreen on the title screen where available.

## What to try

**Grow past 100%.** Enter a mint draft low and coast as it packs fresh snow onto your scoop. Skim a snowdrift for an instant 25 g. Once you grow past the ring, watch the edges of those pipes.

**Let it snowball.** In Night Shift, your last serving sets the size of your next snowball (minimum 60 g). Finish all three campaign orders, win or lose, to unlock shuffled routes. The first melt ends your streak. Retrying ends it too, so you can practice the same route.

## How it was built

All [Codex CLI sessions](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball/sessions) are public. Before the title screen, the maintainer ran `pylon commit` after each session, so those commit pages have no session link. The [README map](https://git.hypolayer.com/nlhackerton/winter-genjam-snowball#user-content-commit-session-and-issue-map) includes the pairings from comments on issues #1–#15. From the title screen onward, each session committed its own work and each development commit links to its session.

## Credits

- [Phaser 4.3.0](https://phaser.io/) — game engine, MIT license
- [ZzFX 1.4.0](https://github.com/KilledByAPixel/ZzFX) — sound effects, MIT license
- [ZzFXM 2.0.3](https://github.com/keithclark/ZzFXM) as adapted in [@zzfx-studio/zzfxm 0.1.5](https://github.com/thejustinwalsh/zzfx-studio/tree/main/packages/zzfxm) — music, MIT license
- [Vite 8.4.4](https://vite.dev/) — build tools, MIT license

The game draws every letter in code. It uses no font files.

## AI use

Codex CLI (gpt-6.3-astra) helped design the game, write and test the code, and prepare this page. The artwork and lettering are drawn with code, and the game synthesizes the music and sound effects.
