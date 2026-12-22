# Daniel's Souls: the game

This file describes the game: what it is, how it plays, and the decisions the owner made.
Read it before you change the game. Update it when the owner decides something new about the game.

## Idea

Daniel's Souls: Adventures in the Open Source is a soulslike parody in a short side-scrolling level. It has an 8-bit look and 8-bit sound.
The hero is Daniel Roe, the lead of the Nuxt team. It was hack week at GitHub HQ. Then AI agents came to open source by the thousand and opened pull requests that never stopped. Daniel kept reviewing, but the queue only grew, until it buried him. The agents tore the soul of open source into glowing gold pieces, the "Souls", and they carry the pieces. Daniel rises to take the essence of open source back, one agent at a time. The boss, a huge coral starburst, holds the heart of it in its core.
Chapter One is "GitHub HQ": the GitHub headquarters campus by the sea, on the last night of an all-night hack week. Nobody went home. The sun went down over it and never came back up, and darkness took the place. It has a terrace, an open-air snack bar, the pool, the HQ rooftops and the main pool deck for the boss.
At the end, Daniel kicks open the demo room door, and a grey dawn creeps over the sea. The agents are silent and the soul of open source is back. He opens his laptop: three thousand notifications, every one of them from a human. He smiles and opens the first one. The end screen says "The End": the game is one chapter only.
Tribute, not mockery: Daniel is the hero, and the jokes are about open source life and AI slop, never about him.
- **The game opens on a title screen.** It shows only the logo, the subtitle "Adventures in the Open Source" and a slow, pulsing "Press Enter" with a smaller "or any key" below it. The live level does not show behind it. The background is a dimmed painted scene of the place: the dying red sun on the sea, the villa with two lit arches in silhouette, a palm, a balustrade, and a lone headstone with one gold spark of soul above it. The middle of the screen around the title is near-black, so the title stands out.
- Enter, any key, a click or a tap opens the story screen, and the organ starts. The story screen is near-black. The story types out letter by letter in the pixel font, like an old-school game, with a blinking block cursor and a soft blip for the keys. It stops a little at each full stop and between lines. The last line, "Rise. Take it back.", is gold. Enter, any key or a tap during the typing shows all the text at once. When the text is complete, the pulsing "Press Enter" / "or any key" prompt and the controls fade in. The controls sit apart at the bottom, small and below a thin line. Enter, any key or a tap then starts the game.
- **Daniel's entrance.** Daniel is dead. He rises from his own grave in the dark back yard behind the HQ. A short letterboxed cutscene tells it. The HUD hides, black bars slide in, and captions show in the top bar. Only the S key skips it. S ends it at once: the black bars slide away, Daniel stands by his broken grave, and the player can move. "Press S to skip" shows in the bottom bar. Other keys do nothing, and Daniel cannot move until it ends, so a stray key press never cuts it short. Each caption stays on screen for about 3.5 seconds, with a short gap between captions, so it is easy to read.
  1. The game fades in from black on the back yard. Caption: "Behind GitHub HQ, they buried Daniel."
  2. Caption: "The agents took the soul of open source."
  3. His "RIP" tombstone shakes with a low rumble, cracks twice, then shatters into stone chunks with a shake of the screen.
  4. When the stone shatters, the caption says "Rise. Take it back." Daniel climbs up out of the ground and stands. About 1 second after he stands, the HUD comes back and the player can move.
- **Every respawn is the same tomb.** After a death, a tombstone stands at the respawn spot. It shakes, cracks and shatters, and Daniel climbs out. There are no bars or captions. Before the first terminal the respawn spot is his grave in the back yard. After that it is next to the last lit terminal.
- After the stone breaks, a broken stump stays on the open grave.
- **The game tells the story.** The story screen shows "GitHub HQ" over the text. It says that the sun never rose again over GitHub HQ, that the AI agents came and opened pull requests by the thousand, that it was hack week, that Daniel Roe (the story names him in full) kept reviewing but the queue only grew until it buried him, and that the agents tore the soul of open source to pieces and carry them still. It ends with "Rise. Take it back." The first pickup says "A piece of the soul of open source!". The boss toast says "It holds the soul of open source." When the boss dies, "The soul of open source pours out. It forges a blade." The HUD labels the counter "Souls".
The tone is funny but the look is dark, like a soulslike game.

## Level

- One level, left to right: the dark back yard behind the HQ, the terrace in front of the HQ, the open-air snack bar, the pool, the HQ rooftops, the pool deck arena and the demo room door.
- **The back yard.** The level starts outside, in the dark yard behind the HQ. It has the back wall of an annex with a lit back door, a bare bulb and a lit window, crates of empty energy drink cans, a tower of pizza boxes, a blue recycling bin full of cans, hack week bunting, two cypresses, an iron fence and an old cemetery corner with crooked headstones and a cross: the graveyard of abandoned side projects. Daniel's own "RIP" grave is here. A concrete wall with a metal cap and a lit arched gate at the end leads onto the campus.
- **The look of the place.** A modern tech headquarters campus by the sea, not a dark night club. It has the vibe of a Silicon Valley tech campus at the end of an all-night hack week.
  - The sky is the last of a dying sunset: near-black at the top, then deep plum, to a dark blood red at the horizon. A dim, red 80s striped sun sinks into a black sea, with faint red glints on the water. Many stars show.
  - Far mountains stand on the horizon in pairs that remind of the Nuxt logo: a small triangle peak in front of a big one. They are dark silhouettes with a thin Nuxt-green rim that is brightest at the summit. A few city lights twinkle at their feet. The mountains scroll slowly behind the level.
  - The HQ is a modern office block: light concrete walls with vertical joints, a flat roof with a dark metal cap and green rooftop planters, and long bands of dark glass windows. Some windows glow with the light of screens in blue, warm white, purple and green. The floors are grey concrete pavers. No GitHub logo is drawn, only the name.
  - The "GITHUB HQ" neon is white with a soft purple glow, on a near-black board on the HQ front. Its second "H" flickers.
  - **The terrace** has a rack of e-scooters by the HQ door, a "HACK WEEK" banner on two poles, bean bags, a whiteboard with a system diagram and sticky notes, a ping-pong table and a rubber duck in the shallow channel.
  - **The snack bar** has a flat metal canopy on steel posts with a cool blue light strip, an "ON TAP" neon in warm orange, a wall of shelves full of bright snack packs, a white counter and three cold brew and kombucha taps. Hack week bunting hangs from it to the pool.
  - The rooftops have metal cooling units and vent towers with grilles.
  - **The pool deck (the boss arena).** It is the main pool of the HQ campus, where the hack week demos were. The floor is white poolside tile. Behind Daniel lies a long pool of dark night water with a white coping, a blue-and-white tile edge, chrome ladders and a diving board. Faint glints drift on the water. Tall palms stand along it. Dead hackers still lie on the sun loungers: skeletons with their laptops still open, and one with the hack week trophy. A concrete gateway in the middle carries a white "OPEN SOURCE" neon with a purple glow and one flickering letter, and it frames the dying sun. Hack week bunting hangs across the sky. Now and then a night flight crosses the sky with lit windows and a blinking light. The demo room door sits in the HQ block to the right, with a "DEMO" plate over it.
  - **Dark stretches.** Two parts of the level are much darker than the rest, like a soulslike: the middle of the terrace, between the first terminal and the snack bar, and the HQ rooftops. No lamp lights them. The dark fades in and out over a few tiles at each end.
  - Darkness has taken the place. The level is dark and cool, so Daniel, the enemies, the Souls and the lights stand out clearly against it. The lit terminals make green pools of light in the dark. The neon signs glow. The light never burns the walls to pure white, and glows stay soft.
  - The pool water is dark night blue, with a pale waterline that is easy to see.
- The demo room door opens only when Daniel has beaten the agent horde, Hacktoberfest of the Bots.
- Signs teach each move where the player first needs it. A sign never stands inside an enemy's wake range: the player reads it in safety.
  - Each sign is at least 6 tiles from any agent on the same floor. An agent wakes at 4 tiles.
  - Each tip has a message on the ground at the foot of its sign, like the player messages in Demon's Souls: a line of glowing orange scrawl, a soft orange glow that slowly pulses, and a few embers that drift up. The scrawl shimmers now and then. While Daniel stands on it, the scrawl and the glow get brighter. Near the sign, the prompt box shows a short, clear line that says what to do.
  - A tip hides while an awake enemy is near Daniel, so it never covers a fight.
- Gaps cost one heart and put Daniel back on the last safe ground, close to where he fell, in a small puff. There is no tomb: that is only for a real death.
- Safe ground is firm floor that is at least 24 pixels from any edge on each side, and not next to spilled keycaps. Daniel never comes back at the edge of a gap or the pool.
- After a fall, the direction the player held does nothing until the player releases it. A held key never walks Daniel back into the same gap.
- If the gap or the pool takes his last heart, he dies, and he rises at the last lit terminal as after any death.
- **Spilled keycaps.** Strips of spilled keycaps come back through the level: three tiles before the pool, two tiles after the pool, and two tiles on the rooftops before the last terminal. The sign before the first strip teaches it. Like toy bricks, but worse. It is a pile of keycaps that stand on their corners, of mixed heights, up to almost a tile high, so the points make it clear that it hurts. The keycaps are off-white and grey, with a few orange ones, and a black outline. Some points are red with blood.
  - Nothing covers the keycaps. The sky above it is open, so a jump can land on it.
  - The keycaps hurt only when most of Daniel's feet are over it. A landing on the rim pushes him off to the nearest side. Without the double jump, a full jump clears the long strip only from close to its edge.
  - If Daniel walks into it, he stops at the edge. Walking never hurts him.
  - If he lands on it from a jump, he loses one heart and bounces back off it.
  - A plain run-jump clears it.
- Hidden Souls caches sit in hard places. The end screen counts how many the player found.
- **The pool.** The snack bar opens onto an open-air pool terrace under the dark sky. It works like the lava pits in Mario, but it is water.
  - Two stretches of water with a small tiled island in the middle. The island has a pink-and-white parasol.
  - The first float is the "SHIP IT" raft: a raft of pizza boxes with "SHIP IT" written on its side and a small green flag that waves. The sign before the pool says "Jump on the SHIP IT raft to cross."
  - Behind it float two giant rubber ducks for debugging and a pool noodle. One hacker codes on a laptop on a duck, one holds a laptop up overhead on the noodle, and one snores on the last duck. The floats are platforms: they drift left and right, bob, and sink a little under Daniel. The riders flail when he lands on them.
  - Each gap opens and closes as the floats drift. At its best moment a plain jump crosses it. The double jump is not needed.
  - If Daniel falls in, he splashes and sinks. He thrashes at the surface for a moment, then goes under. Under the waterline he is tinted blue, wobbles and fades, and bubbles rise from him. The player has no control while he sinks. After about one second he loses one heart and goes back to the last safe ground. If it was his last heart, he dies under the water, and his Souls drop on the last safe ground. The toast says "The pizza is free. The pool is not." 

## Controls

| Key | Action |
| --- | --- |
| A D / arrows | walk |
| Space / W / Z | jump |
| J / X | punch (three-hit combo). With the sword, it slashes. |
| A A / D D / ← ← / → → | dash: tap a direction twice, fast. It goes through attacks. |
| F | Nitro, the super move, when the Nitro meter is full |
| Q | heal with a hotfix |
| E | rest at a lit terminal, open the door |
| M | sound on or off |

Daniel's Souls is a desktop game. It has no touch controls. A click on the screen punches towards that side.

**Phones and tablets.** A device without a fine pointer and hover (a phone or a tablet) does not load the game. It shows one full-screen page with the text in the center: the logo, the subtitle "Adventures in the Open Source", and "Desktop-only experience". No game, music or sound starts.

## Mechanics

- **Hearts.** Daniel starts with five hearts.
- **Punch.** Press punch again during a punch to chain a combo. The third hit is a hook that does more damage and knockback.
- **Head stomp.** Daniel lands on an enemy's head to hurt it, like in Mario. He bounces up a little. Hold jump to bounce higher. A stomp resets the double jump and the air dash. There is no stomp button.
- **Dash.** A short burst with no damage. Daniel can dash once in the air.
  - There is no dash button. The player taps left or right twice within a quarter of a second, like a double jump. Daniel dashes that way.
- **Souls.** Defeated agents leave smoke. Souls fall out of the smoke. Souls are the currency.
  - A Soul is a tiny glowing gold orb, 4 pixels wide, with a pale core, a soft halo and a sparkle. A thin trail of gold smoke drifts up from it, sways and fades. It is not a flame, and it has no face and no stem.
  - When it lands, it hovers and bobs a little above its shadow.
  - The HUD counter uses a gold orb as its icon.
  - Each agent drops exactly one Soul. The boss drops eight.
- **Death.** Daniel drops all his Souls where he fell. Reach the spot to get it back. If he dies again first, it is lost forever.
  - The recovery is a big moment. The game stops for an instant and the screen shakes. A beam of gold light falls on Daniel. The Souls leave the ghost and spiral into him. Then they burst out of him in a flash and a ring of light, and a big "+N" floats up.
  - The music ducks. A low boom rises under an organ chord, a sung arpeggio climbs, and a bell and a high organ chord land when the Souls hit him. Enemies come back.
- **Terminals.** These are the checkpoints: an old CRT code terminal with a keyboard on a small desk. They start dark and switched off. There is no button to save.
  - When Daniel walks up to a dark terminal, he turns it on himself. He stops, steps up to it and bangs it with his fist. Sparks fly, the terminal shudders and its lights flicker. Then it boots with a flash, a green light streak across it and a spray of code glyphs ("</>", "{}" and "+") that pop out in arcs. The sound is small and satisfying, like a job done well: a soft thump for the punch, then a short, bright "ta-ding!" that steps up from B to E, with a faint sparkle on top. It never sounds bigger than the music. The player cannot move for about one second.
  - The music does not duck when a terminal lights up. It keeps its full volume.
  - This saves the spot: after a death, Daniel rises from a tomb next to it. Before any terminal is on, he rises from his grave in the back yard. Saving is a commit. A short toast says "Committed. If you die, you rise here." the first time and "Committed." after that. There is no big banner.
  - A lit terminal glows green. Its screen shows lines of green code and a blinking cursor, and a code glyph floats up from it now and then.
  - Near a lit terminal the prompt says "E · Rest and spend Souls". Resting refills hearts and hotfixes, boots the agents back up, and opens the upgrade menu.
  - Before Daniel rests, a prompt asks "Rest here?". It warns that every agent he shut down boots up again, all over the campus. "Rest" (Enter or E) rests. "Not now" (Esc) goes back to the game, and nothing resets.
- **Hotfixes.** Daniel has three heals, the hotfixes. The HUD shows them as three small Nuxt-green triangles right next to the hearts, so they read as heals. When Daniel is missing a heart and has a hotfix, the triangles glow softly and a small "Q Heal" hint shows next to them. At full health the hint hides, so the HUD stays clean. A heal takes time, and he can't move while he heals. A glowing green triangle floats over his head and green light rises around him.
- **The Nitro meter.** Each Soul fills the Nitro meter. The HUD labels it "Nitro" and shows "Press F" when it is full. A toast says "Nitro ready. Press F." When it is full, F releases Nitro, the super move:
  - A beam of holy light falls from the sky onto Daniel. A halo appears over his head. Light rays turn around him, a gold ring grows out and hits every enemy near him, and feathers drift down.
  - The music ducks while the Nitro jingle plays.
  - The jingle is four original notes over a harp sweep, then a church "A-men" (organ IV to I chord) with a soft choir.
- **Upgrades.** Spend Souls at a terminal. The upgrades are named after Nuxt and web dev words:
  - Strict Mode: harder punches.
  - Error Boundary: one more heart.
  - Hot Reload: the Nitro meter fills faster.
  - Vite: level 1 adds a double jump, level 2 adds speed.

## Enemies

- **AI agents.** The enemies are AI agents that bury Daniel in pull requests. They look like the agents of a cyber-thriller: men in black suits, a little shorter than Daniel, drawn original.
  - Short slicked-back black hair, dark sunglasses, a small earpiece, a white shirt and a thin tie in the model's colour. The suit is dark grey with two buttons, black trousers and black shoes.
  - A glint in the sunglasses shows the model's colour. Before an attack the lenses turn red and glow.
  - They fight with bare hands only. They never hold a weapon and never throw anything. The arms are separate parts: a sleeve and a fist.
  - Each part of the campus has its own model. They get harder along the level:
    - **Autocompleter** (the back yard and the terrace): a green tie. It throws one straight punch. The easiest kind.
    - **PR Spammer** (the snack bar): a magenta tie. It throws a fast flurry of punches with both fists.
      - Spammers do not materialize. They already stand at their posts in the snack bar, arms down. They turn on Daniel at the same range as an agent wakes, with a notification ping, and stand still again when they lose him.
    - **Refactor Agent** (the pool and the rooftops): a lighter grey suit, broad shoulders and an orange tie. It raises its fist over its head and brings it down in a hammer blow.
  - It waits as a thin column of falling green code on the floor. When Daniel comes near, it boots with a rising chirp and materializes from the feet up, with a bright scan line at the edge.
  - It patrols with its arms down and turns at edges and walls. When it sees Daniel, it raises its fists into a guard and follows him.
  - **Lunge.** Near Daniel it pulls its fist back (the refactor agent raises it), its lenses go red and its earpiece beeps twice. Then it lunges forward with a whoosh and a thump and punches, with white speed lines behind the fist. Only the punch hurts. A dash goes through it, and a jump goes over it.
  - **Death burst.** When it dies, it bursts in the direction of the last hit: a spray of suit scraps, shirt bits and green code, with green and gold sparks and a short shake. The bits fall until they hit real ground, also below a ledge, and stay there for a few seconds. It powers down with a falling tone. The boss bursts twice as big, in coral, gold and dark oil.
  - After a lunge it drops its fists low to recover. That is the time to hit it.
  - Three health.
- **The Hallucinated Sun (boss).** A huge coral starburst, more than twice Daniel's height: twelve tapered rays of uneven length around a solid coral centre, with a dark outline. It is an original drawing that recalls an AI logo, not a copy of a real one. In its core glows a gold orb: the soul of open source. Gates close around its arena. It says "You're absolutely right." Before every attack it stops turning, its rays draw in and shudder, the ray tips and a slit in the core go red, and it beeps over a low synth groan:
  - It turns slowly while it drifts toward Daniel.
  - **Leap slam:** it leaps at Daniel, spinning, and lands with shockwaves along the floor.
  - **Pull request volley:** it throws pull requests in an arc. Pull requests are the thrown shots: a small white page with a dark outline, green and red diff lines and a purple corner. A page spins in the air (full, side-on, edge-on). It tears in a burst of paper and green and red bits with a dull rip sound. It hurts on contact. A dash goes through it, and the sword cuts it. At half health it throws five instead of three.
  - **Roll:** it rolls across the arena on its rays like a wheel and gets dizzy when it hits a wall.
  - At half health it attacks faster. Daniel can punch it or stomp on top of it.
- **The Edge.** When the boss dies, the soul of open source pours out of it and forges a great sword, like the swords in soulslike games. The gates stay closed.
  - The sword shoots up out of the boss, spins in the air, drifts toward the middle of the arena and plants itself blade-down in the floor.
  - It has a glow, a light pillar, sparkles and a white arrow that bounces over it.
  - Daniel takes it when he walks into it. A Nitro wave of light falls on him (the beam, the halo and the "A-men" jingle). He flashes white and the stripes on his T-shirt turn Nuxt green.
- **Daniel's look.** It follows the real Daniel: tousled brown hair, light stubble, his famous navy T-shirt with red horizontal stripes and short sleeves, blue jeans and brown leather shoes. The arms show the sleeve at the shoulder, then bare skin.
- **Daniel with the sword.** The same look, but the stripes on his T-shirt turn Nuxt green.
  - He holds the sword like a knight: two hands on the grip in front of his waist, the blade up, and a wide stance when he stands still.
  - When he takes the sword, he raises it straight up over his head with a glint running up the blade. He does it again when the horde is gone.
  - At guard the blade breathes a little with his stance.
  - The punch button slashes. The combo is a downward slash, a rising slash and a big overhead cleave. The arms move the sword.
  - Each swing has three parts, like a real sword swing:
    - A wind-up: the sword goes back, and a glint flashes on the tip.
    - A fast strike: Daniel steps into it and leans forward. A glowing crescent smear trails the blade, white at the edge.
    - A follow-through past the target, then a return to guard.
  - A hit stops time for a moment, shakes the screen, and leaves a white slash line and sparks on the enemy, with a steel "shing".
  - The cleave smashes into the floor in front of him. Sparks and dust fly, the screen shakes, and a gold shockwave runs along the floor and hits enemies.
  - The blade cuts thrown pull requests out of the air.
  - The sword reaches further and higher than a punch and does twice the damage. "Strict Mode" makes it stronger too.
- **Hacktoberfest of the Bots.** A short time after Daniel takes the sword, the horde music starts and a swarm of agents jumps in over both gates, already awake, each with a beep.
  - Three waves: 7, 10 and 13 agents. Only 4, 5 and 6 are on the floor at the same time. They never stop the chase.
  - The horde mixes autocompleters, refactor agents and PR spammers.
  - Horde agents are tougher: four health, a shorter wind-up before the lunge, and a faster lunge.
  - They fight with bare hands too, but they chase faster.
  - An agent never comes in at a gate when Daniel stands near it.
  - The boss bar shows "Hacktoberfest of the Bots" and how many are left.
  - If Daniel dies, the horde starts again from wave 1 when he comes back into the arena.
  - When the last one falls, Daniel raises the sword, the gates open and the demo room door opens.

## One chapter

- The game is one chapter only: GitHub HQ. It has no Chapter Two, and the ending is final.

## Camera

- Daniel moves freely in the middle of the screen.
- The camera only moves when he comes near the left or right edge (32% and 68% of the screen width).
- There is no look-ahead. A turn must never swing the camera.
- The camera locks to the arena while the gates are closed.

## Sound and music

- All sound is made in code with the 8-bit synth. Never use real songs or melodies.
- The music must be pleasant to the ears, never shrill or too high. The music volume and ducking control every part.
  - The hymn melody sits in a low, tenor range: no note above A4. It has a smooth vibrato.
  - The sparkle arpeggio is a soft triangle, never above E5. The choir pads sit under the lead.
- **The level music** is "Hacktoberfest of the Bots", a choral battle hymn in the style of a Demon's Souls boss fight. It is original, dark and driving, and the hymn is easy to remember. The old poolside groove is gone.
  - Intro and organ bars: Em Am Em B7. When the story screen ends, the organ starts again from Em on the next bar, so the organ chord never plays twice.
  - The organ loops in the back yard. The hymn starts only when Daniel lights the first terminal.
  - The hymn never cuts in. It starts on the next bar line. Until then the organ bar plays out, with a lead-in under it: a timpani roll and a rising cymbal swell in the second half of the bar. After a rest, the hymn comes back the same way.
  - E minor at 132 BPM. The organ intro stays at 102 BPM.
  - 16 bars: Em, F, Em, D, C, F, B, B, then Am, Em, Am, Em, C, D, F, B7. The F is a Phrygian half step above E. The move from F to B is a tritone, for boss-fight dread.
  - Low strings play sixteenths on the root, the fifth and the octave. The accents fall in a 3+3+2 grouping.
  - In the first half, short brass stabs hit on the first three accents of each bar. In the second half, the brass holds long chords.
  - A choir chants the chord again on every half bar. A low bowed bass holds the root of each bar.
  - One original horn hymn, the same on every loop. No note is above A4.
  - Timpani hit on beats 1 and 3. A timpani roll and a cymbal swell lead into each half of the loop. A bell and a crash ring on bars 1 and 9.
  - The hymn plays through a long hall echo, so it sounds like a big stone room.
  - When the Hallucinated Sun fights, the timpani also hit on beats 2 and 4.
- **The horde music** is the same hymn. It starts again from the first bar when the horde comes in.
  - When the horde is gone, the organ plays.
- **A change of section cuts the old one.** When the music changes section (a rest, a death, the horde, the end or "Play again"), the notes of the old section fade out in a quarter of a second. Two songs never play at the same time.
- The church organ flavour (a church organ with a pedal bass) stays in the intro and at the terminal.
- The Soul pickup sound is the game's signature sound, like the coin sound in Mario, but it is not a coin:
  - It is Daniel singing: a short thin "bip", then a jump of an octave to a held "AAH". The held note scoops up into pitch and has an 8-bit vibrato.
  - The pitch comes from the chord that is playing, and the sound waits for the next 32nd note of the music, so the wait is very short.
  - A quick string of pickups climbs the chord, then comes back down. The notes never play at the same moment.
- More Souls make the music richer. The Nitro meter level adds layers:
  - 25%: a high sparkle arpeggio.
  - 50%: a soft choir pad.
  - 75%: a low cello doubles the hymn.
  - 100%: a soft timpani heartbeat on every bar.
  - The layers go away when the Nitro meter resets, after Nitro or a death.

## Look

- 320×180 pixel canvas, scaled up to fill the window at 16:9, with black bars where needed.
- Pixel scanlines and a vignette sit on top of the canvas.
- The HUD and menus are Vue on top of the canvas. The music, sound and full-screen toggles are small pixel icon buttons in the bottom-right corner. A red slash marks one that is off.
- The title "DANIEL'S SOULS" is a pixel serif logo in the style of the Dark Souls title: classic carved serif capitals, bone-coloured letters that fade from cream to tan, a dark outline, an ember-red shadow and a warm orange glow. A thin line runs through the middle of the word, behind the letters. It goes out past both ends, fades away and has a small star sparkle near each end. Embers rise around it.
- Speech bubbles have no text shadow.
- The death screen says "BUILD FAILED." with one short line under it, such as "Works on my machine." or "Hydration mismatch."

## Daniel's lines

- Daniel has only one line. When he punches a dark terminal on, he says "LGTM!".
- He says nothing else: no catchphrases on pickups, and no lines for the Faith move, healing, the pool, the keycaps, the sword, the horde or getting his Souls back.

## Owner decisions

Add new decisions here, with the date.

- 2026-12-21: The camera uses a dead zone, not a look-ahead. Only the character moves until he comes near an edge.
- 2026-12-21: The game fills the window and must not look cheap.
- 2026-12-21: The title logo is a pixel version of a soulslike title.
- 2026-12-21: The S + punch stomp is gone. Stomps work like in Mario: land on a head and bounce.
- 2026-12-21: The music has the vibe of "Faith" (organ intro, Bo Diddley strum, claps, slapback) without copying it.
- 2026-12-21: The Voice pickup sound must be memorable and easy to tell apart, like the Mario coin sound, but sung, not a coin.
- 2026-12-22: The music notes were too high and annoying. The melodies sit an octave lower. Do not muffle the sound with a filter.
- 2026-12-21: George's lines are short, funny riffs on his classics' titles.
- 2026-12-21: The super move is "Faith", not "Freedom". It looks holy and plays a short "gotta have faith" jingle that is original. The Faith upgrade is renamed "Praying for Time".
- 2026-12-21: The owner wanted a catchy melody and a different vibe. The level music is now a sunny Club Tropicana-style groove with a sax-style hook. The Faith flavour stays in the organ intro, the jukebox and the super move jingle.
- 2026-12-21: The boss is a giant saxophone, "The Careless Whisperer". After the win George wears the Golden Sax. It becomes his weapon in the next chapter, which is not built yet.
- 2026-12-21: Voice pickup sounds follow the music, sound good when many happen together, and more Voice makes the music richer.
- 2026-12-21: The level music is now "the most George Michael song possible": his late-80s style (organ intro, jungle-beat strum, claps, boogie bass, sax hook, late-night sax breakdown) without being his song.
- 2026-12-21: George holds the Golden Sax in front of him like he plays it, not on his back.
- 2026-12-21: The Golden Sax pops out of the dead boss, goes up and down like a Mario power-up, then floats in a glow until George picks it up.
- 2026-12-21: The sax must be easy to see. It lands away from the Voice, floats big with an arrow, and George clearly plays it.
- 2026-12-21: The VIP challenge is a dance-off with a fat bouncer in sunglasses. He lets George pass when George wins. It replaces the "Lights Out" panel puzzle.
- 2026-12-21: The heals are gold Faith crosses, not mixtapes. They must say "George Michael" and "healing".
- 2026-12-21: The level has a puzzle that uses the moves George already has (the dance floor panels), and a wall to break.
- 2026-12-21: The dance floor must do something. It is the puzzle, and its skeletons dance.
- 2026-12-21: George's lines are 1 to 3 words: his signature words and song titles, like ad-libs ("Wham!", "Jitterbug!", "Go-go!").
- 2026-12-21: The skeletons are now Hollow Paparazzi. They have no head: a broken neck with some blood. They hold cameras and snap photos of George when they see him.
- 2026-12-21: The bouncer lets George into the VIP area with no challenge. The dance-off is gone. The mirror ball no longer drops Voice.
- 2026-12-21: The paparazzi are whole again, with heads. They hold the camera to the eye.
- 2026-12-21: The boss no longer drops a sax. It becomes a soulslike great sword, "The Edge of Heaven". George holds it like a knight with two hands. Taking it starts a Faith wave and changes his outfit to his late-era look.
- 2026-12-21: After the sword, a hard but fair horde of paparazzi comes in to dark, ominous George Michael-style music. George must beat them all to leave.
- 2026-12-21: The bouncer and the disco are gone. An open-air pool from the "Club Tropicana" video takes their place. It works like Mario lava: sunbathers on inflatable lilos and a flamingo float are the platforms, and a fall in costs one heart.
- 2026-12-21: The paparazzi are gone. The enemy is the Cabin Crew from the "Club Tropicana" video: a grinning flight attendant who charges with a drinks trolley after a cabin chime.
- 2026-12-21: The horde at the end is harder: bigger waves, more enemies at once, faster charges and thrown projectiles.
- 2026-12-21: The sword moves like a real sword: a wind-up, a fast strike with a smear, a follow-through and hit-stop. The cleave smashes the floor. George raises the sword when he takes it.
- 2026-12-21: The game must say that George lost his voice, so that the ending makes sense.
- 2026-12-21: The cabin crew are gone: the reference was not clear in pixel art. Enemies must be human and easy to read at a glance. The enemy is now a lifeguard who blows his whistle and charges, and throws rescue rings in the horde.
- 2026-12-21: The lifeguards are gone. The enemies are skeletons again, like in Demon's Souls: they rise from bone piles, block punches with a shield and lunge with a rusty sword. The horde is the Bone Choir.
- 2026-12-21: The cracked wall is gone.
- 2026-12-21: Chapter One looks like the "Club Tropicana" video: a whitewashed Mediterranean pool villa by the sea at sunset, not a dark night club.
- 2026-12-21: After the sword, George keeps his starting look and wears his famous short white shorts. The late-era suit look is gone.
- 2026-12-21: The broken glass must be easy to see, and walking into it must never kill George. Walking stops at the edge. Only landing on it hurts.
- 2026-12-21: The currency is "Souls", not "Voice". The story is about souls: the club's free drinks cost George his soul, and the soul singer cannot sing without it.
- 2026-12-21: Souls stay gold orbs like the old Voice pieces, but look like souls: a flickering wisp tail and a soft halo. The owner rejected blue flames with eyes.
- 2026-12-21: The light was too bright and burned the background. The sunset light is dimmer, the light has a cap, and all glows are softer.
- 2026-12-21: A skeleton drops one Soul, never two. Souls are small orbs with a smoke trail, not flames.
- 2026-12-21: The characters must stand out clearly from the background. Darkness has taken the villa: the sky, the sea and the level are much darker, so the characters, the Souls and the lights are easy to see.
- 2026-12-21: George no longer says "Jump it!" at the broken glass. The glass is clear enough.
- 2026-12-21: The start and end texts tell the darkness story: the sun never rose again, and the ending brings a grey dawn.
- 2026-12-21: The boss must look like a real saxophone: a black mouthpiece on a curved neck, a body with pearl keys, a U-bend at the bottom and a wide flared bell. The notes come out of the bell.
- 2026-12-21: The sax boss is gone: the sax did not work in pixel art. The boss is a giant skeleton king with a gold crown made of George's stolen soul. The sword ending stays the same.
- 2026-12-22: The boss name must be iconic and match the soulslike vibe. "The Father Figure" is now "The Careless King", a riff on a soulslike "Nameless King" and "Careless Whisper".
- 2026-12-22: The title logo looks like the Dark Souls title. The game opens on a title screen with only the logo, a subtitle and "Press Enter". The story comes after that.
- 2026-12-22: The music is darker: "Dark Souls meets George Michael". The level groove is in E minor at 92 BPM with an organ drone and a bell.
- 2026-12-22: The title screen has its own painted background, not the live level. The story screen shows only the story, with the controls small and apart. George makes an entrance: he wakes up on a sun lounger after the free drinks, and the last spark of his soul drifts away.
- 2026-12-22: The opening must be easy to understand. It is a cutscene with captions: a skeleton steals George's soul while he sleeps off the free drinks, and the soul shatters into the pieces he must take back. He wakes with "Wake me up... go-go?".
- 2026-12-22: The skeleton thief and the sun lounger wake-up are gone. George is dead and rises from a tomb in the dark back yard behind the club. Every respawn uses the same tomb: the tombstone shakes, cracks and shatters, and George climbs out.
- 2026-12-22: The toggles are small icons. The "Encore" meter is now called "Faith", with "Press F" when it is full.
- 2026-12-22: Jukeboxes start off. E turns one on and saves the spot, with a "JUKEBOX LIT" banner and a light-up animation every time. The first one explains it.
- 2026-12-22: Saving needs no button. George turns each jukebox on himself with a punch when he reaches it. The "JUKEBOX LIT" banner is gone.
- 2026-12-22: The punch sign stands well before the first skeleton. The player can read it in peace before the skeleton wakes.
- 2026-12-22: The map at the top of the HUD is gone.
- 2026-12-22: The story screen names George in full: "George Michael paid it."
- 2026-12-22: The level music was too depressing. It is now catchier and more engaging, with a dark edge: 108 BPM, Em C G D Em C D B7, a repeated call-and-answer sax hook and a lighter organ.
- 2026-12-22: Enemies burst in a bigger splatter of bones and gore when they die.
- 2026-12-22: The level music had too much going on. It is slower (96 BPM) and simpler, with fewer parts and one very catchy hook that repeats on every loop.
- 2026-12-22: Splatter must never float. It lands only on real ground.
- 2026-12-22: Before a rest at a jukebox, a prompt warns that the skeletons come back everywhere. The player can say no.
- 2026-12-22: A fall into a gap or the pool puts George back on safe ground close by, away from edges. The tomb rise felt like a full restart, so falls do not use it. A held direction key cannot make him fall again and again.
- 2026-12-22: Getting dropped Souls back is an epic moment, with a light beam, a spiral of Souls and a big sound.
- 2026-12-22: The music ducks while a jukebox lights up. The jukebox chord clashed with the start of the level groove.
- 2026-12-22: The platform over the broken glass is gone, so George can land on the glass and get hurt. The glass looks like broken martini and cocktail glasses.
- 2026-12-22: The jukebox light-up sound was too big. It is now a quiet thump and a short "ta-ding!" that says "well done", and the music ducks for less time.
- 2026-12-22: The dash has no button of its own. A double tap on left or right dashes, like the double jump.
- 2026-12-22: Signs use plainer words and never stand next to an enemy. Some signs and skeletons moved to make room. The owner kept the old tip box and sign look, and a small mark on the ground shows where each tip is. The owner did not like a glowing mark.
- 2026-12-22: The music is a little quieter (volume 0.4, was 0.5), so it never overwhelms the game.
- 2026-12-22: The level music is a brand new, slow Dark Souls-style piece: lament bass, strings, harp, a low cello melody, choir, bells and timpani.
- 2026-12-22: George's speech lines are gone. He says only "I gotta have faith!" when he punches a jukebox on.
- 2026-12-22: The opening cutscene is slower, so the captions are easy to read, and it cannot be skipped. A stray key press does nothing.
- 2026-12-22: No wind ambience. Synth noise did not sound like real wind, and the game uses no recorded sounds.
- 2026-12-22: The music is a little faster: 102 BPM, was 96. All sections share the tempo.
- 2026-12-22: The music overlapped when the game started again. A change of music section now fades out the notes that are still playing.
- 2026-12-22: The old Bone Choir music did not sound cool. The horde music is now an original sunny 80s poolside groove in the spirit of the "Club Tropicana" song.
- 2026-12-22: The boss arena is now the main pool deck of the "Club Tropicana" video, not a plain courtyard.
- 2026-12-22: The Faith crosses must clearly be heals, without clutter. They sit next to the hearts, and a "Q Heal" hint shows only when George is hurt.
- 2026-12-22: "The Careless King" is now "The Faithless Monarch", a riff on "Faith". The horde "The Bone Choir" is now "Happy Hour of the Dead".
- 2026-12-22: Each part of the club has its own kind of skeleton, dressed as a character from the "Club Tropicana" video: sunbathers in 80s swimwear, bartenders, and floaters with an inflatable pink flamingo. The fight stays the same for all.
- 2026-12-22: Only the floaters, the last and hardest kind, carry shields. Sunbathers have none. Bartenders hold a drinks tray in one hand and throw martini glasses with the other. They do not rise from bones: they already stand at their posts. The shield tip moved from the terrace to the first floater after the pool.
- 2026-12-22: The S key skips the opening cutscene again. Other keys still do nothing. The pause after George stands is shorter: the last caption shows when the stone shatters.
- 2026-12-22: The tip marks were too hard to see. Each tip is now a glowing orange message on the ground, like Demon's Souls, with a soft pulse and rising embers. It gets brighter while George reads it.
- 2026-12-22: A fall into the pool shows George sink under the water before he goes back or dies. Broken glass comes back three times, not once.
- 2026-12-22: No corpse on the broken glass. The glass is a bed of tall, jagged spikes with bloody tips, so the danger is clear from the shape alone.
- 2026-12-22: The owner liked the horde music most. The poolside groove is now the level music, and the Dark Souls lament plays in the horde.
- 2026-12-22: The long glass strip was almost impossible to jump without the double jump. A rim grace now makes it hard but possible.
- 2026-12-22: The floaters do not carry shields. No regular skeleton has a shield now, and the shield tip is gone.
- 2026-12-22: The poolside groove from the horde fits the game best. It stays the level music, and the lament stays in the horde.
- 2026-12-22: Some parts of the level are less lit than others, like Dark Souls: the middle of the terrace and the rooftops are dark.
- 2026-12-22: The music no longer ducks when George lights a jukebox.
- 2026-12-22: S skips the whole opening cutscene. The bars open at once and George can move.
- 2026-12-22: The jump from the opening organ to the groove was abrupt. The organ loops in the back yard, and the groove starts when George lights the first jukebox. It comes in on a bar line, after a drum lead-in.
- 2026-12-22: Daniel Roe, the lead of the Nuxt team, replaces George Michael as the hero. The game is "Daniel's Souls: Adventures in the Open Source". The villa is "Villa Vue". Faith is now Nitro, the heals are green hotfix triangles, the upgrades are Strict Mode, Error Boundary, Hot Reload and Vite, the boss is "The Deprecated King", the horde is "Hacktoberfest of the Dead", and the sword is "The Edge". The level, the mechanics and the music stay the same.
- 2026-12-22: Daniel looks like the real Daniel Roe: tousled brown hair, stubble, his famous navy T-shirt with red stripes, jeans and brown leather shoes. With the sword, the stripes turn Nuxt green.
- 2026-12-22: The jukeboxes are now code terminals: Daniel bangs one on, it boots to green code, and the spot is saved as a commit. The villa is now GitHub HQ, a modern office campus, and Chapter One is "GitHub HQ". Mountains shaped like the Nuxt logo stand on the horizon.
- 2026-12-22: The enemies are AI agents that throw pull requests at Daniel, not skeletons. Daniel takes back the essence of open source by shutting them down. The agents are chat-bubble robots in three models (Autocompleter, PR Spammer, Refactor Agent). The boss is "The Hallucinated Sun", a huge coral starburst that recalls an AI logo but is drawn original. The horde is "Hacktoberfest of the Bots", a swarm of agents. The game is one chapter only, with a final ending.
- 2026-12-22: The agents are no longer chat-bubble robots. They look like the suited agents of a cyber-thriller: black suits, sunglasses and earpieces, drawn original. They fight with bare hands only: a straight punch, a punch flurry or a hammer blow. No agent throws pull requests any more, also not in the horde. Only the boss throws them.
- 2026-12-22: The horde music moves away from the George Michael vibe to a Demon's Souls boss style. The lament is gone. The new horde music is a choral battle hymn at its own, faster tempo.
- 2026-12-22: The hymn is now the level music too. The poolside groove is gone. The horde plays the same hymn.
- 2026-12-22: The club props are gone, and GitHub HQ is now at the end of an all-night hack week. The yard has pizza boxes and energy drink cans. A snack bar with cold brew taps replaces the pool bar, spilled keycaps replace the broken glass, and a "SHIP IT" raft, rubber ducks and a pool noodle replace the lilos and the flamingo. Daniel still says "LGTM!" when he lights a terminal.
- 2026-12-22: The story made no sense: Daniel reviewed them all, but they buried him mid-review. Now he keeps reviewing, but the queue only grows until it buries him.
