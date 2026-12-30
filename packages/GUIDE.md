# Guide for games made with the engine

This guide is for people and AI agents. It holds the rules that are the same for each game.
A game adds its own rules, like the size of its hero, in its own `AGENTS.md`.

## Before you start a game

Write these decisions in the `AGENTS.md` of the game:

- The view size and the tile size, in pixels.
- The height of the hero, and the number of pixels in one meter.
- The palette and the mood of the light.
- The rooms that show a deep floor. All other floors are one line.

## Pixel art

- Use one pixel size everywhere. `checkPixelSize` tests it.
- Write a sprite as rows of characters with a palette. `checkSprite` tests it.
- Move a body with its joints. Bend the hips and the knees, and keep the feet on the floor.
- An attack moves an arm that is already there. It never adds a limb.
- Do not leave a large surface flat. Use `materials` and add wear. `checkFlatAreas` tests it.
- Keep the tones near the main color of the surface. Detail does not make a room brighter. `checkTones` tests it.
- Give far things less detail and less contrast.

## Scale

- Think of the real size of a thing in meters before you draw it. `checkHeight` tests it.
- Make a door about 1.3 times the height of the hero.
- Make each thing that the hero uses fit the hands and the reach of the hero.
- Look at each new thing with the hero next to it.

## Things on the floor

- The lowest row of pixels is on the row above the floor line. `checkFloorContact` tests it.
- The whole bottom edge of a flat thing touches the floor. Use `isFlat` in the check.
- On a floor that is one line, draw only the front of a thing. Do not draw a top or a receding side.

## Believable places

- Give each structure a support and enough room for its use.
- Give each door, stair and tunnel a destination, and draw it in that direction.
- Give each moving thing an origin and a destination. It never appears or disappears in the open.
- Put wear, small objects and light sources with a cause in the first version of a room.

## Sound

- Make all sound in code with `audio`. Do not copy a real melody.
- Give each action a short sound, and keep it below the music.
- Use the hall for large rooms and the echo for small details.

## Code

- Put each feature in its own file with `defineState`. Do not add its state to the world type.
- Bake a large image one time. Do not create images in the frame loop.
- Write one step on each line. Use braces, empty lines and names for the parts of a calculation.
- Keep game rules in plain functions, so that a test can run them without a browser.

## Before you say that the work is complete

1. Add the new art to a test with the functions from `checks`.
2. Run `pnpm check` and `pnpm test`.
3. Play the change in the browser from more than one camera position.
