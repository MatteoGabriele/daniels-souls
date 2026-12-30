# The engine

These modules make side-scrolling pixel games in plain TypeScript. Art and sound come from code.
They are internal modules, not npm packages. Import a module by its folder name:

```ts
import { createLoop } from '#engine/loop'
```

The `imports` field in `package.json` defines the `#engine/*` path. Nuxt, Vite, Node and the tests all read it.

## Modules

| Module      | Job                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------ |
| `math`      | Limits, easing, points, boxes and random numbers                                           |
| `loop`      | The frame loop, with short and safe time steps                                             |
| `features`  | Lets one file own the state, the update and the drawing of a feature                       |
| `input`     | Keys as actions, directions and double taps                                                |
| `camera`    | Follow a target, stay in a zone, shake                                                     |
| `physics`   | Bodies on a tile map, and boxes that fall and turn                                         |
| `particles` | Sparks and dust that fly, fall and land                                                    |
| `dialogue`  | Text that types itself, page by page                                                       |
| `storage`   | Saves in the browser, with safe loading of old or damaged data                             |
| `pixel`     | Canvas drawing: sprites, shapes, text, glows, sprite sheets and the view size              |
| `materials` | Bricks, panels, planks, rock, pipes and wear for large surfaces                            |
| `audio`     | The 8-bit synth, instruments, room sound and the music sequencer                           |
| `baker`     | Renders 3D models to pixel sprite sheets. It runs in Node only                             |
| `checks`    | Tests for art: floor contact, height, pixel size, sprite colors, flat areas and brightness |

## Rules

- A module never imports from a game.
- A module imports another module only through its `index.ts`.
- The `index.ts` lists everything that a game can use. Keep the rest private.
- Each module has a test file next to its code.

## Add a feature to a game

A feature owns its state. The world type and the frame loop do not list it.

```ts
const crows = defineState((): Crow[] => createFlock())

export const crowsFeature: GameFeature = {
  name: 'crows',
  reset: crows.reset,
  update: { play: updateCrows },
  draw: { doors: (ctx, world) => drawCrows(ctx, crows.of(world)) },
}
```

Then add it to the list of `createFeatures`. The list gives the order of the updates and of the drawing in each layer.

## Commands

| Command             | Job                                             |
| ------------------- | ----------------------------------------------- |
| `pnpm check`        | Checks the format, the lint rules and the types |
| `pnpm check:fix`    | Does the same and repairs what it can           |
| `pnpm lint`         | Checks only the lint rules and the types        |
| `pnpm format`       | Repairs only the format                         |
| `pnpm test`         | Runs the tests                                  |
| `pnpm engine:build` | Bundles the modules to `packages/dist`          |
| `pnpm example`      | Starts the example game in `examples/lantern`   |

Read [GUIDE.md](GUIDE.md) before you make art, rooms or sound for a game.
