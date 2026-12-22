# Working on Daniel's Souls

Daniel's Souls: Adventures in the Open Source is a small side-scrolling browser game. It is a soulslike parody with an 8-bit look and sound. The hero is Daniel Roe, the lead of the Nuxt team.
The stack is Nuxt 4, Vue 3 and TypeScript. The game draws to a 320×180 canvas and scales it up.

## The game design

Read `GAME.md` before you change the game. It holds the mechanics, the controls, the audio and the owner's decisions.
When the owner asks for a change to the game, update `GAME.md` in the same change.

## Layout

- `app/game/` holds the game. It is plain TypeScript and does not import Vue.
- `app/game/audio/` holds the synth, the music and the sound effects.
- `app/components/` holds the Vue screen, the HUD and the menus.
- The game writes to one `HudState` object. Vue makes it reactive and draws it. The game never touches the DOM.

## Code

- Write modular code. One file has one job. Keep files short.
- Write simple code that is easy to read. Prefer small pure functions and plain data.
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
- Draw limbs that move as separate parts. An attack moves the arm that is already there. It never adds a new limb.

## Content

- All art, music, sound and text must be original.
- Do not use real songs, melodies, lyrics or recordings, also not as 8-bit covers.
- Nuxt and web dev words can be names of upgrades and moves. Daniel's lines are short open source riffs, at most 4 words, like "LGTM!".
- The game is a tribute. The jokes are about open source life, never about Daniel himself.
- Never use real song lyrics.
- Make all audio in code with the 8-bit synth in `app/game/audio/synth.ts`.

## Checks

- Run `pnpm dev` and play the change in the browser.
- Run `pnpm build` before you say that a change is complete.
- Do not commit or push unless the user asks.
