# Lanternfish Trench

A deep-sea pinball table. Dive from the Sunlit Shelf to the Hadal Zone, lock three balls in the wreck, and survive Leviathan Multiball.

## Play

```bash
node serve.ts
```

Open http://127.0.0.1:8080 . Click or press Enter to dive.

## Controls

| Input | Action |
| --- | --- |
| Z or Left Shift | Left flipper |
| / or Right Shift | Right flipper |
| Space or Down | Hold to plunge, release to launch |
| X / C / Up | Nudge left / right / up |
| P | Pause |
| M | Mute |
| Mouse left / right button | Flippers (right button does not open a menu) |
| Click | Start, only from the title or game-over screen |
| V | Follow camera. The default view is the full table |

Flipper buttons also change the lit D-I-V lane. Plunge into the lit lane for a skill shot.

## Features

Five dive missions, a depth ladder (200 m to 11,000 m), pearl drop targets that light the wreck lock, kickback, ball save, combos, bonus multiplier, extra ball, Hadal Descent, and a top-5 high score table saved in the browser.

## Screenshots

`node tools/capture-shots.mjs` serves `game/`, opens headless Chrome, and writes four 1280×800 JPEGs from deterministic `?shot=` scenes. Chrome is `CHROME` or `C:\Program Files\Google\Chrome\Application\chrome.exe`.

playtest: 3 seeds x 5 min, 0 leaks, 0 stuck, 9 ramps (`node tools/playtest.mjs`).

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
