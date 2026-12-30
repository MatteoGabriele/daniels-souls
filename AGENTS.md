# Working on Daniel's Souls

Daniel's Souls: Adventures in the Open Source is a small side-scrolling browser game. It is a soulslike parody with an 8-bit look and sound. The hero is Daniel Roe, the lead of the Nuxt team.
The stack is Nuxt 4, Vue 3 and TypeScript. The game draws to a 320×180 canvas and scales it up.

## The game design

Read `GAME.md` before you change the game. It holds the mechanics, the controls, the audio and the owner's decisions.
When the owner asks for a change to the game, update `GAME.md` in the same change.

## Layout

- `packages/` holds the engine: small modules that know nothing about this game. Read `packages/README.md` for the list and `packages/GUIDE.md` for the general rules.
  - Import a module as `#engine/<name>`. A module never imports from `app/`.
  - Put code that another game can use in a module, with a test. Put all other code in `app/game/`.
- `examples/lantern/` holds a tiny second game. It shows that the engine works without Daniel.
- `tests/` holds the tests for the art of this game.
- `tools/lint/` holds our own lint rules for readable code.
- `app/game/` holds the game. It is plain TypeScript and does not import Vue.
- `app/game/audio/` holds the songs, the ambience and the sound effects. The synth is in `#engine/audio`.
- `app/game/gameFeatures.ts` lists the features that own their state, update and drawing. Make each new feature in this way.
- `app/components/` holds the Vue screen, the HUD and the menus.
- The game writes to one `HudState` object. Vue makes it reactive and draws it. The game never touches the DOM.

## Code

- Write modular code. One file has one job. Keep files short.
- Write simple code that is easy to read. Prefer small pure functions and plain data.
- Make the code easy to read. Short code is not a goal.
  - Always use braces, also for one line.
  - Put an empty line between declarations, actions, blocks and the `return`.
  - Give a name to each part of a long calculation or condition.
  - Do not put a condition inside a condition. Use `if` blocks or a function.
  - Give a name to a list before you use it. Do not write `[x, y].every(...)`.
  - Give a name to a condition that searches a list. Then use the name in the `if`.
  - Use a ternary only for one short choice on one line. Give a name to its result. Use `if` blocks for all other choices.
  - Keep each `return` easy to read. Create a function first, then return it by its name.
  - Give a name to a result that needs a long callback. Then return the name.
  - Calculate the start and the end of a loop before the loop.
  - Write for a reader with little experience. A longer block with good names is better than a clever line.
  - Declare each variable on its own line.
  - Do not write dense one-liners. `tools/lint/` tests these rules, and `pnpm check:fix` repairs the layout.
- Name every identifier in English.
- Never use the TypeScript non-null assertion (`!`). Narrow the type with a guard, an early return or optional chaining.
- Do not write comments unless they are strictly necessary.
- When a comment is necessary, write it in Simplified Technical English (ASD-STE100):
  - Use short sentences. Use a maximum of 20 words in a sentence.
  - Use the active voice and the present tense.
  - Write one instruction or one fact in each sentence.
  - Use approved, common words. Use one word for one meaning.
- Do not keep dead code or unused exports.
- Do not allocate new cached assets in the frame loop. Round sizes before you use them as cache keys.

## Art

- Sprites are rows of characters with a palette. Keep them small and simple: Daniel is 12×20 pixels.
- A body moves with its joints. To crouch, bend the hips and the knees and keep the feet on the floor. Never push a sprite below the floor line.
- Draw limbs that move as separate parts. An attack moves the arm that is already there. It never adds a new limb.
- One pixel size everywhere. Never draw a character or a thing with finer pixels than the rest.
- No large surface is flat. Use `#engine/materials` for walls, floors, pipes, rock and wood.
  - Keep the tones close to the main color of the surface. Do not make a room brighter or give it more contrast.
  - Far things, like the mountains and the far terraces, keep less detail.

- Bosses are the exception. `tools/bosses/` models them in 3D and bakes them to sheets in `app/assets/bosses/`.
  - A main boss has size 100%. A sub-boss has size 80%. Both have detail level 4 and no border.
  - `tools/bosses/style.mjs` holds these numbers. Do not change them for one boss.
  - James is not a boss, but `tools/bosses/james/` models him in the same way.
  - Run `pnpm bosses` after a change to a model. Give the names to bake only these, like `pnpm bosses king`. The bundle takes some minutes. Never scale a baked sheet in the game.
- The stranger is baked too. `tools/stranger/` models his body and his cape in 3D. `rig.mjs` holds his skeleton and `head.mjs` holds his face as rows of characters. Run `pnpm stranger` after a change.

## Human scale

Daniel is a regular adult human. He is 20 pixels high, so 11 pixels are about one meter. Every person and every thing keeps its size in proportion to him.

- Before you draw a thing, think of its real size. Compare it with a real person, then with Daniel.
- Other people have about Daniel's size. There are two exceptions: James, the performance giant, and the stranger, who is very fat and 28 pixels high.
- Furniture can be a little bigger than its real size, so that the player can read it. It never looks made for a giant or for a child.
- A thing on a wall, like a board, a picture or a screen, has the size of a real one. Do not make it bigger to fit more text or detail. Remove detail.
  - The exceptions are the board and the "DO NOT TAP" sheet in the loft. The player must be able to read them.
- Look at each new thing with Daniel next to it before you show it.

## Believable places

The world is invented, but every place must make sense. This applies to each change, also to the far background.

- Give each structure a support, a wall behind it and enough room for its use.
- Give each door, stair, lift and tunnel a destination, and draw it in the direction of that destination.
- Give each thing that moves an origin and a destination. It never appears or vanishes in the open.
- Match each thing to the view of its floor. A floor that is one line has no depth.
  - On a flat floor, draw only the front of a thing. Do not draw a top, a receding side or an ellipse.
  - Put the lowest row of pixels on the row above the floor line. Leave no gap.
  - `app/game/art/floorView.ts` lists the rooms with a deep floor. Add a room there only if its floor runs back to a wall.
- Make each space a closed room with its own camera zone. A door and a short black screen connect two spaces. There are two exceptions: Daniel walks through the HQ entrance, and through the open bay into the data center. `app/game/art/sections.ts` draws the edges.
- Make each thing that Daniel uses fit his body: a wheel, a lever or a button has the size of his hands and is in his reach.
- Make a door about 1.3 times Daniel's height, in a wall that is wide enough for it.
- Look at the change in the browser from more than one camera position. Make sure that no edge or gap breaks the effect.

## Things on the floor

Each thing on a floor, a shelf or a belt rests properly on its surface. Check this for each new or changed thing.

- The whole bottom edge touches the surface. No corner hangs in the air, and nothing goes below the line.
- Most floors show no depth. There, the bottom of a side face is flat. Test it with `checkFloorContact` from `#engine/checks`.
- Only a floor that runs back to the wall can have a side face with a slanted bottom.
- Zoom in on the contact line in the browser. Check the thing upright, fallen and stacked.

## Content

- All art, music, sound and text must be original.
- Do not use real songs, melodies, lyrics or recordings, also not as 8-bit covers.
- Nuxt and web dev words can be names of upgrades and moves. Daniel's lines are short open source riffs, at most 4 words, like "LGTM!".
- The game is a tribute. The jokes are about open source life, never about Daniel himself.
- Never use real song lyrics.
- Make all audio in code with the 8-bit synth in `#engine/audio`.

## Checks

- Run `pnpm dev` and play the change in the browser.
- Run `pnpm check` and `pnpm test`. They use Vite+. The check covers all the code. The tests cover `packages/`, `examples/`, `tests/` and `tools/`.
- Run `pnpm build` before you say that a change is complete.
- Do not commit or push unless the user asks.
