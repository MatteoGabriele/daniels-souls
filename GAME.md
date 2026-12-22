# Daniel's Souls: the game

This file describes the game: what it is, how it plays, and the decisions the owner made.
Read it before you change the game. Update it when the owner decides something new about the game.

## Idea

Daniel's Souls: Adventures in the Open Source is a soulslike parody in a short side-scrolling level. It has an 8-bit look and 8-bit sound.
The hero is Daniel Roe, the lead of the Nuxt team. It was hack week at The Forge, the home of all open source. AI agents spawned in The Forge by the thousand, faster than anyone could review, and they opened pull requests that never stopped. Daniel reviewed them all night. At PR nine thousand he had enough: he closed his laptop and decided to stop the agents at the source. He does not die and he is no ghost: he is fed up. The agents drained the souls of the open source developers: maintainers burned out by the endless bot PRs. Each soul is a glowing blue flame, a "Soul", and the agents carry them. Together the Souls are the soul of open source. Daniel saves as many as he can, one agent at a time. He follows the cable that feeds the agents, from The Forge HQ, down into the underground forge where the AI is made, and over the mountains to the data center where the agents run. There the boss, a huge coral starburst, holds the heart of it in its core.
Chapter One is "The Forge": the headquarters of The Forge, a Silicon Valley-style tech campus by the sea, on the last night of an all-night hack week. Nobody went home. The sun went down over it and never came back up, and darkness took the place.
At the end, Daniel pulls the main plug of the data center. The racks go dark one by one, the agents fall silent and the soul of open source is free. The ending is open: deep in the dark, one fan spins up and a new pull request opens. The end screen says "The End?".
Tribute, not mockery: Daniel is the hero, and the jokes are about open source life and AI slop, never about him. **The Forge** is the place where all open source lives. It does not make the AI agents: they spawn in it and use it, by the thousand. It stands for every code forge, not one real company: the game never names GitHub or any other real forge. The tone is dark like a soulslike, but hopeful, never grim.
- **The game opens on a title screen.** It shows only the logo, the subtitle "Adventures in the Open Source" and a slow, pulsing "Press Enter" with a smaller "or any key" below it. A small, dim credit "made with ♥ by MatteoGabriele", with a red pixel heart, sits at the bottom left and links to the owner's GitHub page. A click on it opens the link and does not start the game. The live level does not show behind it. The background is a calm, dimmed painted scene, built around the center: the dying red sun sits in the middle of the sea, between two pairs of snowy mountains. The sea below the title is calm and dark, with no glints. It has no buildings and nothing else, so it does not look crowded. The middle of the screen around the title is near-black, so the title stands out.
- Enter, any key, a click or a tap opens the story screen, and the organ starts. The story screen is near-black. The story types out letter by letter in the pixel font, like an old-school game, with a blinking block cursor and a soft blip for the keys. It stops a little at each full stop and between lines. The lines never move while the text types: each line keeps its final layout from the start. The text is in three blocks and the gold last line, in a narrow centered column. Each sentence has its own line. The last line, "Take it back.", is gold. Enter, any key or a tap during the typing shows all the text at once. When the text is complete, the pulsing "Press Enter" / "or any key" prompt and the controls fade in. The controls sit apart at the bottom, small and below a thin line. Enter, any key or a tap then starts the game.
- **Daniel's entrance.** Daniel storms out of the back door of the annex, at the left end of the back yard behind the HQ. A short letterboxed cutscene tells it. The HUD also stays hidden on the title and story screens before it, so the hearts and heals never flash in and out. The HUD hides and black bars slide in. The narration shows in the same dialogue box as Daniel's lines (see "Daniel's lines"), without a name. It types out letter by letter and waits for Enter, so the player never misses a line. Enter during the typing shows the whole line at once. Only the S key skips it. S closes the narration before the door opens and goes straight to step 3: Daniel still storms out of the door and walks into the yard. "Press S to skip" shows in the bottom bar until the door opens. Other keys do nothing, and Daniel cannot move until it ends, so a stray key press never cuts it short.
  1. The game fades in from black on the back yard. The back door is shut, with warm light under it. The box says: "Behind The Forge, the review queue hits nine thousand. Daniel closes his laptop. Enough."
  2. The door stays shut until the player closes this line with Enter.
  3. The door bangs open with a thump, a shake of the screen, a flash of warm light and a puff of dust. Daniel stands in the doorway, then walks out to the right with a red anger mark that flickers over his head. No more text shows.
  4. He stops in the yard. The HUD comes back and the player can move.
  - **The move hint.** After the entrance, a pulsing hint shows at the bottom of the screen: "A D or ← → to move" and "Space to jump", with the keys in gold key caps. It shows until Daniel first walks. After that it never shows again, also after a restart. The door stays open.
  - There is no grave, no tombstone and no ghost in the entrance.
- **Every respawn is the same tomb.** After a death, a tombstone stands at the respawn spot. It shakes, cracks and shatters, and Daniel climbs out. There are no bars or captions. Only deaths use the tomb, not the first entrance. Before the first terminal the respawn spot is the spot in the back yard where the entrance ends. After that it is next to the last lit terminal.
- After the stone breaks, a broken stump stays on the open grave.
- **The game tells the story.** The story screen shows "The Forge" over the text. It is short: three blocks of two sentences, one sentence on each line, and the gold last line. AI agents spawned in The Forge by the thousand and the pull requests never stopped. Daniel Roe (the story names him in full) reviewed them all night, and at PR nine thousand he had enough. The agents drained the souls of open source devs, so he set out to stop them at the source. It ends with "Take it back." The first Soul gets Daniel's dialogue box (see "Daniel's lines"), and the first terminal teaches the Reforge (see "Terminals"). The boss toast says "It holds the soul of open source." When the boss dies, "The soul of open source pours out. It forges a blade." When Daniel takes the sword, "The Edge. Forged from the soul of open source." The HUD labels the counter "Souls".
- **The end screen** uses the same look as the story screen: the near-black screen, the title over the text, the letter-by-letter typing with the cursor and the key blip, three blocks with one sentence on each line, and a gold last line. The title is "The End?". The text says that Daniel pulled the plug and the racks went dark, that the agents fell silent and the soul of open source was free, and that deep in the dark a fan spun up and a new pull request opened. The gold last line is "Pending review." A key or a click during the typing shows all the text. When the text is complete, the stats and the "Play again" button fade in.
The tone is funny but the look is dark, like a soulslike game.

## The story of the level

The owner wrote this story for the map. The level follows it from left to right.

1. Daniel starts behind The Forge HQ, a Silicon Valley-style tech campus.
2. He goes indoors. Every AI agent codes like crazy at its desk. They sit on the same floor as Daniel, and the player sees them side-on, in profile, not from the front.
3. A bigger enemy orchestrates them: the Orchestrator. When it sees Daniel, it wants to fight. There are more of them inside the building.
4. At the end of the indoor area there are a lot of computers and servers, all on. Daniel follows a cable to a trapdoor in the floor. He opens it and goes down.
5. Below is an underground forge with mountains inside, a bit like a forge under a mountain in an epic fantasy. Here The Forge makes AI from a lava-like substance. This part is darker than before, and the ceilings are lower.
6. Daniel comes out again into the open air and sees the mountains again. Now the volcano erupts.
7. He still follows the cable. It brings him to the data center, where the final boss waits.
8. Along the way he meets different types of enemies. The ending is the one that is already made: he pulls the plug.

## Level

- One level, left to right: the dark back yard behind the HQ, the campus in front of the HQ, the agent office inside the HQ, the server hall with the trapdoor, the underground forge, the mountain path, the data center arena and the main power room.
- **One map, two halves.** The HQ ends at a wall. The underground forge starts behind it. The camera never shows both halves at the same time. When Daniel drops through the trapdoor, the screen goes black for a moment and he falls down a shaft into the forge. He cannot go back up.
- **The cable.** A thick black data cable runs from the server racks along the floor to the trapdoor, down the shaft, along the cave wall, out of the cave mouth, over wooden poles on the mountain path and into the data center. Small green pulses of light run along it toward the data center, so the player can always follow it, also in the dark.
- **The back yard.** The level starts outside, in the dark yard behind the HQ. It has the back wall of an annex with a lit back door, a bare bulb and a lit window, crates of empty energy drink cans, a tower of pizza boxes, a blue recycling bin full of cans, hack week bunting, two cypresses, an iron fence and an old cemetery corner with crooked headstones and a cross: the graveyard of abandoned side projects. A concrete wall with a metal cap and a lit arched gate at the end leads onto the campus.
  - **The first Soul.** A single Soul hovers in the yard, a few steps past the first sign, before any agent. It is the first Soul the player picks up. It is not a hidden cache and the end screen does not count it. Once picked up, it never comes back, also after a death.
- **The look of the place.** A modern tech headquarters campus by the sea, not a dark night club. It has the vibe of a Silicon Valley tech campus at the end of an all-night hack week.
  - The sky is the last of a dying sunset: near-black at the top, then deep plum, to a dark blood red at the horizon. A dim, red 80s striped sun sinks into a black sea, with faint red glints on the water. Many stars show.
  - Far mountains stand on the horizon in pairs that remind of the Nuxt logo: a small peak in front of and to the left of a big one. They are real mountains, not the logo: jagged rocky ridges, a slightly rounded summit, a lit face and a shadow face, and snow caps with streaks that run down the gullies. The snow catches a dim pink light from the dying sun on one side and is cool blue-grey on the other. A few city lights twinkle at their feet. The mountains scroll slowly behind the level.
  - Darkness has taken the place. The level is dark and cool, so Daniel, the enemies, the Souls and the lights stand out clearly against it. The lit terminals make green pools of light in the dark. The neon signs glow. The light never burns the walls to pure white, and glows stay soft.
- **The campus.** Past the yard gate, the campus runs along the front of the HQ: a modern office block with light concrete walls, vertical joints, a flat roof with a dark metal cap and green rooftop planters, and long bands of dark glass windows. Some windows glow with the light of screens. The floors are grey concrete pavers. No logo of a real forge is drawn, only the name.
  - **The Forge sign.** "THE FORGE" glows in molten orange, like hot metal, with a warm ember glow, on a near-black board on the HQ front. Its "G" cools to dark red now and then, like a flicker. Small embers drift up from the letters and fade.
  - Outside, the yard and the campus are much darker than the HQ. Three tall street lamps stand along the campus and throw warm pools of light on the facade and the pavers.
  - The campus has a rack of e-scooters, a "HACK WEEK" banner on two poles, bean bags, a whiteboard with a system diagram and sticky notes, and a ping-pong table on a raised block.
- **The HQ.** At the end of the campus, an open glass door leads into the HQ. Inside, the building is drawn as a cutaway: the roof slab and the ceiling stay, and the front wall is gone, so the player sees the rooms.
  - **The cut.** The line between outside and inside is hard. The end of the HQ wall is drawn as a section with a black cut line from the roof to the floor, and a metal sill lies across the door. The brighter inside light starts exactly at the inner face of the wall and does not fade into the campus.
  - **The agent office.** A long open-plan office, lit brighter than the night outside. It has tall night windows with city lights, concrete pillars, cool ceiling light strips, a "NONSTOP" neon and a small screen that counts the pull requests opened ("PRS 9000" and up, it never stops). There is a white front desk with stacks of pull requests, plants, a water cooler, a block of filing cabinets and a high shelf.
  - Rows of AI agents in suits and sunglasses sit at white desks on the same floor as Daniel. They are drawn side-on, in profile: an office chair, the agent hunched forward, both hands on the keyboard and a monitor seen edge-on. They code like crazy: the hands type very fast, keys spark, the screen light flickers on their faces, and green code glyphs pop up from the monitors. They are scenery. They never fight.
  - The Orchestrators stand among them and conduct them with both arms. When one sees Daniel, it fights. There are three in the office.
  - **The server hall.** At the end of the office, the room turns into a server hall: a wall of twelve screens with scrolling code, long rows of server racks with blinking LEDs, blue cables to the ceiling tray and a raised server cabinet to jump on. The thick cable comes out of a junction box on one rack and runs along the floor to a steel trapdoor with a yellow and black hazard strip.
  - **The trapdoor.** Near it, the prompt says "E · Open the trapdoor". E swings the lid up with a metal creak and a clank, puffs dust and shows a dark hole with a ladder, and the toast says "The cable runs down into the dark." Daniel drops in when he steps on the hole. It stays open for the rest of the game, also after a death.
- **The underground forge.** Daniel lands at the foot of a ladder shaft in a cave of dark rock. It is much darker than the HQ. The ceiling is low and rocky, with a lit rim and stalactites, and the cable hangs along the cave wall.
  - Near the shaft is the smithy: two forge workers in hoodies, leather aprons and goggles. One hammers a glowing bar on an anvil, with a spray of sparks and a soft metal clink on each blow. The other pumps a bellows, and the coals in the brick hearth flare up with each pump. A metal hood and a chimney run up into the rock ceiling. A quench barrel stands next to the anvil. The clink is quiet and gets louder as Daniel comes near.
  - Then comes a lava pit with an iron block in the middle to jump on.
  - **The great hall.** The ceiling opens up high into a hall with mountains inside it: two ranges of jagged dark peaks against a red, lava-lit haze, with thin falls of lava running down their faces. On the far wall, a huge iron crucible hangs from chains and pours a stream of molten slop into a row of moulds shaped like agents. The moulds glow and cool, one after another: this is where The Forge makes the AI. Chains hang from the ceiling.
  - The floor of the hall is a lake of lava: a short stretch, a small island with one Soul, and a long stretch. Slabs of cooled rock with glowing cracks drift on the lava and bob. They are platforms: they drift left and right and sink a little under Daniel. Each gap opens and closes as they drift. At its best moment a plain jump crosses it.
  - After the hall, a low tunnel with wall torches leads to stone steps up and out of the cave mouth.
- **The mountain path.** Outside, Daniel sees the mountains again, and the volcano stands right behind them. The path is dark rock with ash, boulders and dead trees. A chasm and a short flow of lava cut it. The cable runs on wooden poles over the path to the data center.
  - **The volcano.** A big dark volcano stands far behind the mountains, with a dim red glow and a thin smoke in its crater. It scrolls slower than the mountains.
    - When Daniel first steps out of the cave, it erupts. The crater flashes, the screen shakes for about two seconds, and a deep boom and a long rumble play. The toast says "The agents ran the Forge too hot. The mountain erupts."
    - After that, a fountain of lava spurts from the crater, a dark plume drifts from it, and ash and embers drift across the sky. Six lava streams slowly creep down the slopes, about 40 seconds from the crater to the foot. Their heads glow bright, and the older lava cools to dark red.
    - The eruption stays for the rest of the game, also after a death.
- **The data center (the boss arena).** The cable goes into the data center where the agents run. It is a cutaway building: a "DATA CENTER" fascia, a dark back wall with panel seams, a ceiling with cool white light strips and a yellow cable tray, and a raised floor of grey perforated tiles. Rows of black server racks stand along the back wall in groups of three, with blue and red cables that run up into the tray. Their green, blue and amber LEDs blink all the time. A big screen in the middle of the arena says "AGENTS ONLINE" over a count that never stops. To the right, past the arena, is the main power room: a "MAIN POWER" panel, a yellow and black hazard strip, and the main socket with a thick black cable to the ceiling and a "DO NOT UNPLUG" sign. The socket glows a soft red.
- **Light.** The HQ is lit brighter than outside. The underground forge is darker than the rest, like a soulslike: only the lava, the hearth, the torches, the crucible and the moulds light it. The light fades over two tiles at each end.
- Daniel can pull the main plug only when he has beaten the agent horde, Hacktoberfest of the Bots.
- **Pulling the plug.** The main socket sits high on the wall, above the "DO NOT UNPLUG" sign, out of reach from the floor. Near it the prompt says "E · Pull the plug". E starts the last scene, and the player has no control:
  1. Daniel tosses the sword back over his shoulder. It spins through the air and plants itself in the floor behind him with a clang.
  2. He crouches, jumps up and grabs the plug with both hands.
  3. He hangs from it and tugs twice with his weight. Each tug strains the cable, pulls the plug a little out, throws a few sparks and shakes the screen.
  4. The plug yanks out with a big spray of sparks, a shake and a loud power-down sound. Daniel drops to the floor with the plug in his hands and holds it up.
  5. The server racks go dark one by one, from the plug to the far end, the light strips go out, the screen flashes "AGENTS 0" in red and goes black, and the whole screen fades to dark. Then the end screen types in.
- Signs teach each move where the player first needs it. A sign never stands inside an enemy's wake range: the player reads it in safety.
  - Each sign is at least 6 tiles from any agent on the same floor. An agent wakes at 4 tiles.
  - Each tip has a message on the ground at the foot of its sign, like the player messages in Demon's Souls: a line of glowing orange scrawl, a soft orange glow that slowly pulses, and a few embers that drift up. The scrawl shimmers now and then. While Daniel stands on it, the scrawl and the glow get brighter. Near the sign, the prompt box shows a short, clear line that says what to do.
  - A tip hides while an awake enemy is near Daniel, so it never covers a fight.
- Gaps cost one heart and put Daniel back on the last safe ground, close to where he fell, in a small puff. There is no tomb: that is only for a real death.
- Lava works like a gap. When Daniel falls in, it sizzles and throws up a spray of lava and smoke, and the toast says "Too hot to merge." Then he loses one heart and goes back to the last safe ground.
- Safe ground is firm floor that is at least 24 pixels from any edge on each side. Daniel never comes back at the edge of a gap or the lava.
- After a fall, the direction the player held does nothing until the player releases it. A held key never walks Daniel back into the same gap.
- If a gap or the lava takes his last heart, he dies, and he rises at the last lit terminal as after any death.
- **Terminals.** There are four: on the campus, at the end of the office, at the foot of the shaft and on the mountain path before the data center.
- **The layout.** Each part has its own jumps:
  - The campus: a stack of two slab platforms with a hidden Souls cache on top, and the raised block with the ping-pong table.
  - The office: the long front desk and the filing cabinets that lead to a high shelf with a hidden Souls cache.
  - The server hall: the raised server cabinet and the trapdoor.
  - The underground forge: the lava pit with the iron block, the lava lake with three drifting slabs and the island, and the steps up to the cave mouth.
  - The mountain path: a chasm, a high rock ledge with the big hidden Souls cache ("Too high, for now": it needs the double jump; with the double jump the sign says "Jump twice to reach it"), and a short flow of lava.
  - If Daniel walks into it, he stops at the edge. Walking never hurts him.
  - If he lands on it from a jump, he loses one heart and bounces back off it.
  - A plain run-jump clears it.
- Hidden Souls caches sit in hard places. The end screen counts how many the player found.

## Controls

| Key | Action |
| --- | --- |
| A D / arrows | walk |
| Space / W / Z | jump |
| J / X | punch (three-hit combo). With the sword, it slashes. |
| A A / D D / ← ← / → → | dash: tap a direction twice, fast. It goes through attacks. |
| F | Nitro, the super move, when the Nitro meter is full |
| Q | heal with a hotfix |
| E | rest at a lit terminal, pull the plug |
| Enter | next line in Daniel's dialogue box |
| M | sound on or off |
| H | show or hide the controls panel |

**Controls panel.** The player can open the controls panel at any time, with H or the info button (a pixel "i" in a circle) next to the sound buttons. It lists every key. It pauses the play, and closing it (H, Esc, Enter or Back) resumes the play. The story screen key guide tells the player about H.

Daniel's Souls is a desktop game. It has no touch controls. A click on the screen punches towards that side.

**Phones and tablets.** A device without a fine pointer and hover (a phone or a tablet) does not load the game. It shows one full-screen page with the text in the center: the logo, the subtitle "Adventures in the Open Source", and "Desktop-only experience". No game, music or sound starts.

## Mechanics

- **Hearts.** Daniel starts with five hearts.
- **Punch.** Press punch again during a punch to chain a combo. The third hit is a hook that does more damage and knockback.
- **Head stomp.** Daniel lands on an enemy's head to hurt it, like in Mario. He bounces up a little. Hold jump to bounce higher. A stomp resets the double jump and the air dash. There is no stomp button.
- **Dash.** A short burst with no damage. Daniel can dash once in the air.
  - There is no dash button. The player taps left or right twice within a quarter of a second, like a double jump. Daniel dashes that way.
- **Souls.** Defeated agents leave a short puff of smoke. Souls fall out of it at once, so the player never waits. Souls are the currency.
  - A Soul is a tiny blue flame, 5 pixels wide and 8 pixels tall, with a white-hot core and a deep blue base. It flickers and its tip sways from side to side. A soft blue halo pulses around it, and small blue embers drift up from it and fade. It has no face.
  - When it lands, it hovers and bobs a little above its shadow.
  - The HUD counter uses a blue flame as its icon, with a blue glow.
  - Each agent drops exactly one Soul. An Orchestrator drops three. The boss drops eight.
- **Death.** Daniel drops all his Souls where he fell. Reach the spot to get it back. If he dies again first, it is lost forever.
  - The recovery is a big moment. The game stops for an instant and the screen shakes. A beam of gold light falls on Daniel. The Souls leave the ghost and spiral into him. Then they burst out of him in a flash and a ring of light, and a big "+N" floats up.
  - The music ducks. A low boom rises under an organ chord, a sung arpeggio climbs, and a bell and a high organ chord land when the Souls hit him. Enemies come back.
- **Terminals.** These are the checkpoints. They are never taller than Daniel. Outdoors (yard, campus, peaks) a terminal is a laptop on a wooden picnic table, with a small stool next to it. Indoors (office, server hall, forge, data center) it is a full desktop: a monitor and a keyboard on a desk, a tower PC under it and an office chair. They start dark and switched off. There is no button to save.
  - When Daniel walks up to a dark terminal, he turns it on himself. He stops, steps up to it and bangs it with his fist. Sparks fly, the terminal shudders and its lights flicker. Then it boots with a flash, a green light streak across it and a spray of code glyphs ("</>", "{}" and "+") that pop out in arcs. The sound is small and satisfying, like a job done well: a soft thump for the punch, then a short, bright "ta-ding!" that steps up from B to E, with a faint sparkle on top. It never sounds bigger than the music. The player cannot move for about one second.
  - The music does not duck when a terminal lights up. It keeps its full volume.
  - This saves the spot: after a death, Daniel rises from a tomb next to it. Before any terminal is on, he rises from a tomb in the back yard, where the entrance ends. Saving is a commit. A short toast says "Committed.". The terminal's own prompt box tells the rest (see below). There is no big banner.
  - A lit terminal glows green. Its screen shows lines of green code and a blinking cursor, and a code glyph floats up from it now and then.
  - Near a lit terminal the prompt box says "E · Rest and Reforge". Smaller lines in the same box say what that does: "Refill your hearts. Spend Souls on upgrades." At the terminal where Daniel rises after a death, a last line says "If you die, you rise here." It shows at every lit terminal, so the player learns the Reforge where they can use it. Resting refills hearts and hotfixes, boots the agents back up, and opens the upgrade menu.
  - Before Daniel rests, a small terminal window explains what resting does in plain words, one line for each fact. It asks no question. It calls the hotfixes "heals", because players do not know the word "hotfix". A heart shows next to "hearts" and a triangle next to "heals", the same shapes as in the HUD. They use the terminal green of the text. Up and Down move the cursor between "rest" and "exit". Resting refills hearts and hotfixes. Daniel can spend Souls on upgrades. Every agent he shut down comes back. "rest" (Enter or E) rests. "exit" (Esc) goes back to the game, and nothing resets.
- **Hotfixes.** Daniel has three heals, the hotfixes. The HUD shows them as three small Nuxt-green triangles right next to the hearts, so they read as heals. When Daniel is missing a heart and has a hotfix, the triangles glow softly and a small "Q Heal" hint shows next to them. At full health the hint hides, so the HUD stays clean. A heal takes time, and he can't move while he heals. A glowing green triangle floats over his head and green light rises around him.
- **The Nitro meter.** Each Soul fills the Nitro meter. The HUD labels it "Nitro" and shows "Press F" when it is full. A toast says "Nitro ready. Press F." When it is full, F releases Nitro, the super move:
  - Nitro is immediate: the hit comes on the same frame as the key, so no enemy can strike first. Daniel is safe for one second after it.
  - A small terminal window pops over his head, flashes and says "BUILD COMPLETE!" in white, like the last line of a Nuxt build. It stays on screen for about a second and a half, then fades. A Nuxt-green ring grows out with two big curly braces at its edges and hits every enemy near him. Green bits and a rain of green 0s and 1s fall around him.
  - The music never stops or ducks. Nitro plays fast key clicks and a big drop (kick, sub bass and a chord stab on the chord that plays) at once, with the hit.
  - After the drop, a "turbo" layer joins the music for two bars: a square-wave arpeggio, an octave bass, a kick and a hi-hat. It fades out by itself.
- **Upgrades.** Spend Souls at a terminal. The upgrade menu is called "Reforge": Daniel feeds his Souls to the Forge. The upgrades are named after Nuxt and web dev words:
  - The Reforge is a terminal window, like the rest window. Both windows have the same fixed size, so the window never moves or resizes when the cursor moves, when Daniel buys, or when the rest window turns into the Reforge: green text on black and the command "$ reforge". A gold line under it says "Souls available:" and the number he has. Each upgrade is one line: its name, its level marks, what it does and its cost in gold. Up and Down move the cursor. Enter buys. Resting and buying play a short, soft two-note terminal blip. An upgrade he cannot pay for is dim, but the cursor can still go to it. The last line is "exit". Esc or E also exits.
  - Strict Mode: harder punches.
  - Error Boundary: one more heart.
  - Hot Reload: the Nitro meter fills faster.
  - Vite: a double jump. It has one level.

## Enemies

- **AI agents.** The enemies are AI agents that bury Daniel in pull requests. They look like the agents of a cyber-thriller: men in black suits, a little shorter than Daniel, drawn original.
  - Short slicked-back black hair, dark sunglasses, a small earpiece, a white shirt and a thin tie in the model's colour. The suit is dark grey with two buttons, black trousers and black shoes.
  - A glint in the sunglasses shows the model's colour. Before an attack the lenses turn red and glow.
  - They fight with bare hands only. They never hold a weapon and never throw anything. The arms are separate parts: a sleeve and a fist.
  - Each part of the level has its own model. They get harder along the level:
    - **Autocompleter** (the campus): a green tie. It throws one straight punch. The easiest kind.
      - **The disguised agent.** The first Autocompleter does not wait as code. It looks like a college student: messy brown hair, a purple hack week hoodie with white strings, a blue backpack, jeans and white sneakers. It turns to face Daniel when he comes near. When Daniel reaches it or passes it, also with a jump or a dash, the game takes control. Daniel lands, walks back to a fixed spot just left of the student and faces it. Then they talk in the dialogue box (see "Daniel's lines"). Then Daniel scans it, and it materializes into the Autocompleter from the feet up, already awake.
    - **Orchestrator** (the agent office, and one on the mountain path): the bigger agent that orchestrates the coders. It is a head taller than Daniel, with silver slicked-back hair, sunglasses, a headset with a violet boom mic, a long black coat over the suit and a violet tie.
      - It does not materialize. It stands at its post and conducts the agents at their desks with both arms, like a conductor. When it sees Daniel, it turns on him with a notification ping and wants to fight. It stands still again when it loses him.
      - It raises both fists high over its head, its lenses go red, and it slams them down. The slam shakes the screen and sends a short shockwave along the floor in front of it. Jump over the shockwave.
      - Five health. It drops three Souls.
    - **PR Spammer** (the server hall): a magenta tie. It throws a fast flurry of punches with both fists.
      - Spammers do not materialize. They already stand at their posts between the racks, arms down. They turn on Daniel at the same range as an agent wakes, with a notification ping, and stand still again when they lose him.
    - **Refactor Agent** (the underground forge and the mountain path): a lighter grey suit, broad shoulders and an orange tie. It raises its fist over its head and brings it down in a hammer blow.
  - It waits as a thin column of falling green code on the floor. When Daniel comes near, it boots with a rising chirp and materializes from the feet up, with a bright scan line at the edge.
  - It patrols with its arms down and turns at edges and walls. When it sees Daniel, it raises its fists into a guard and follows him.
  - **Lunge.** Near Daniel it pulls its fist back (the refactor agent raises it), its lenses go red and its earpiece beeps twice. Then it lunges forward with a whoosh and a thump and punches, with white speed lines behind the fist. Only the punch hurts. A dash goes through it, and a jump goes over it.
  - **Death burst.** When it dies, it bursts in the direction of the last hit: a spray of suit scraps, shirt bits and green code, with green and gold sparks and a short shake. The bits fall until they hit real ground, also below a ledge, and stay there for a few seconds. It powers down with a falling tone. The boss bursts twice as big, in coral, gold and dark oil.
  - After a lunge it drops its fists low to recover. That is the time to hit it.
  - Three health. The Orchestrator has five.
- **The Hallucinated Sun (boss).** A huge coral starburst, more than twice Daniel's height: twelve tapered rays of uneven length around a solid coral centre, with a dark outline. It is an original drawing that recalls an AI logo, not a copy of a real one. In its core glows a gold orb: the soul of open source. Gates close around its arena. It says "You're absolutely right." Before every attack it stops turning, its rays draw in and shudder, the ray tips and a slit in the core go red, and it beeps over a low synth groan:
  - It turns slowly while it drifts toward Daniel.
  - **Leap slam:** it leaps at Daniel, spinning, and lands with shockwaves along the floor.
  - **Pull request volley:** it throws pull requests in an arc. Pull requests are the thrown shots: a small white page with a dark outline, green and red diff lines and a purple corner. A page spins in the air (full, side-on, edge-on). It tears in a burst of paper and green and red bits with a dull rip sound. It hurts on contact. A dash goes through it, and the sword cuts it. At half health it throws five instead of three.
  - **Roll:** it rolls across the arena on its rays like a wheel and gets dizzy when it hits a wall.
  - At half health it attacks faster. Daniel can punch it or stomp on top of it.
  - **Hot rays.** A stomp works only once in a while. After a stomp, its ray tips flicker red-hot for 3.5 seconds. A stomp in that time does no damage: it burns Daniel for one heart and throws him off.
- **The Edge.** When the boss dies, the soul of open source pours out of it and forges a great sword, like the swords in soulslike games. The gates stay closed.
  - The sword shoots up out of the boss, spins in the air, drifts toward the middle of the arena and plants itself blade-down in the floor.
  - It has a glow, a light pillar, sparkles and a white arrow that bounces over it.
  - Daniel takes it when he walks into it. Nitro goes off around him (the build window, the code rain, the drop and the turbo layer). He flashes white and the stripes on his T-shirt turn Nuxt green.
- **Daniel's look.** It follows the real Daniel: tousled brown hair, light stubble, his famous navy T-shirt with red horizontal stripes and short sleeves, blue jeans and brown leather shoes. The arms show the sleeve at the shoulder, then bare skin.
- **Daniel with the sword.** The same look, but the stripes on his T-shirt turn Nuxt green.
  - He holds the sword like a knight: two hands on the grip in front of his waist, the blade up, and a wide stance when he stands still.
  - The sword arms match his punch arm: short, a two-pixel sleeve at the shoulder, a thin forearm and a two-by-two fist on the grip.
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
  - The horde comes fast. The first wave jumps in about one second after the sword. A new agent jumps in every half second or less while there is room, and the next wave comes less than a second after the last agent of a wave falls.
  - The horde mixes autocompleters, refactor agents and PR spammers.
  - Horde agents are tougher: four health, a shorter wind-up before the lunge, and a faster lunge.
  - They fight with bare hands too, but they chase faster.
  - An agent never comes in at a gate when Daniel stands near it.
  - The boss bar shows "Hacktoberfest of the Bots" and how many are left.
  - If Daniel dies, the horde starts again from wave 1 when he comes back into the arena.
  - When the last one falls, Daniel raises the sword and the gates open. The toast says "The horde is gone. The main power is open."

## One chapter

- The game is one chapter only: The Forge. It has no Chapter Two, but the ending is open: a new pull request opens in the dark, "Pending review."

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
  - **The organ intro** plays on the story screen, in the back yard, after the horde and at the end. It is an original church organ chorale, dark but hopeful: Em C G D Am Em B E. The last bar turns to E major, a lift of hope, before the loop goes back to E minor.
    - The organ holds the chord of each bar over a pedal bass. A soft arpeggio climbs and falls through the chord in eighth notes.
    - An organ melody in the tenor range (no note above A4) plays through the hall echo. It ends on a held G sharp over the E major chord.
    - A bell tolls on bars 1 and 5.
    - When the story screen ends, the organ starts again from Em on the next bar, so the organ chord never plays twice.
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
- The forge has its own small sounds: a soft anvil clink on each hammer blow near the smiths, a sizzle when Daniel falls into lava, a low stone thud when he lands on a slab, a deep boom and rumble when the volcano erupts, and a low strain on each tug at the plug.
- The trapdoor opens with a rising metal creak and a heavy clank.
- The Soul pickup sound is the game's signature sound. It must never sound like a coin:
  - It is a soft, ghostly sigh. It has no sharp "bip" and no two-step jump. It fades in, glides up a fourth into the note and has a slow, gentle vibrato. A faint high fifth and a puff of breath float over it, and it fades into the echo.
  - The pitch comes from the chord that is playing, and the sound waits for the next 32nd note of the music, so the wait is very short.
  - A quick string of pickups climbs the chord, then comes back down. The notes never play at the same moment.
- More Souls make the music richer. The Nitro meter level adds layers:
  - 25%: a high sparkle arpeggio.
  - 50%: a soft choir pad.
  - 75%: a low cello doubles the hymn.
  - 100%: a soft timpani heartbeat on every bar.
  - The layers go away when the Nitro meter resets, after Nitro or a death.

## Look

- 320×180 pixel canvas, scaled up to fit the window at 16:9. Its edges fade into the dark page, so the game floats on it with no hard border.
- Pixel scanlines and a vignette sit on top of the canvas.
- The HUD and menus are Vue on top of the canvas. The music, sound and full-screen toggles are small pixel icon buttons in the bottom-right corner. A red slash marks one that is off.
- The title "DANIEL'S SOULS" is a pixel serif logo in the style of the Dark Souls title: classic carved serif capitals, bone-coloured letters that fade from cream to tan, a dark outline, an ember-red shadow and a warm orange glow. A thin line runs through the middle of the word, behind the letters. It goes out past both ends, fades away and has a small star sparkle near each end. Embers rise around it.
- Speech bubbles have no text shadow.
- The death screen says "BUILD FAILED." with one short line under it, such as "Works on my machine.", "Hydration mismatch." or "Back to the Forge."

## Daniel's lines

- When he punches a dark terminal on, he says "LGTM!".
- **The first Soul.** When he picks up his first Soul, he stops and talks. It is the only time he talks alone for more than one line. He talks in an 8-bit dialogue box, like an old RPG, not in a speech bubble. The box is small and sits at the top of the screen, under the HUD, so it never covers Daniel. It has a black fill, a double cream pixel border with a black gap, and a thin black edge outside. His name "DANIEL" is gold in capitals at the top left. The text is cream in the pixel font, smaller than the "LGTM!" shout. It types out letter by letter, with the soft key blip and a short stop after each full stop. The text keeps its final layout while it types. When a line is complete, a small "Enter ▼" blinks in the bottom right corner. It has its own row under the text, so the text never runs into it. Until the player presses Enter in a dialogue for the first time, a pulsing "Press Enter to continue" also shows in capitals under the box. After the first Enter it never shows again, also after a restart. Long lines wrap inside the box, and the box grows to fit them. It shows four short lines, one after the other:
  1. "A Soul! It belongs to an open source dev."
  2. "A maintainer, burned out by bot PRs."
  3. "The agents took them all."
  4. "I'll save as many as I can."
  - A line never goes on by itself. Enter goes to the next line. Enter during the typing shows the whole line at once.
  - Daniel cannot move while he talks. Other keys and clicks do nothing until the last line is closed.
- **The disguised agent.** The first agent waits disguised as a college student. When Daniel stands next to it, they make small talk in the same dialogue box. The box shows the name of who talks: "STUDENT" or "DANIEL". The student keeps its arms still at its sides. The lines:
  1. Student: "Wait... Daniel Roe? From Nuxt?"
  2. Daniel: "That's me. Still coding?"
  3. Student: "Yes, did you see my PR?"
  4. Daniel: "The 4,000-line one?"
  5. Student: "Yeah, haha. Small refactor."
  6. Daniel: "It deletes the tests."
  7. Student: "Great catch — Daniel. Thank you for the nudge."
  8. Daniel: "...Hold on."
  - **The scan.** After the last line, Daniel holds his front arm out with a small handheld scanner in his fist. The arm is the one he already has. A green beam goes from the scanner to the student, and a green scan line sweeps up and down its body. A rising, wobbly tone and beeps play. A readout over its head counts "SCAN 0%" up. The student glitches a little.
  - At about 1.6 seconds the readout turns red and blinks "AI 99%". An alarm beeps. The beam and the scan line turn red, and the student glitches hard.
  - At about 2.4 seconds the student turns into the Autocompleter. The agent materializes from the feet up with the boot chirp and the bright scan line, and the student is gone above the line. The screen shakes a little. The agent is awake at once and fights.
  - Daniel cannot move during the scan. Keys and clicks do nothing until the agent appears.
  - It happens once. After the scan, the first agent waits as a normal column of code, also after a death or a rest.
- He says nothing else: no catchphrases on other pickups, and no lines for the Nitro move, healing, the lava, the trapdoor, the sword, the horde or getting his Souls back.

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
- 2026-12-22: S no longer skips Daniel's entrance. It skips to the moment the door bangs open.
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
- 2026-12-22: The story was too sad. It is lighter and hopeful, still dark like a soulslike. GitHub is the corporation that ships more AI than it can handle. Daniel does not die under the queue: he goes Hollow at PR nine thousand, and "open source never stays down for long".
- 2026-12-22: The organ intro is new: an original organ chorale with an arpeggio, a melody and a turn to E major for hope. The old Em Am Em B7 organ chords are gone.
- 2026-12-22: The snack bar looked like a library. It is now the agent office: a room full of AI agents at their computers, working nonstop like in a company.
- 2026-12-22: The SHIP IT raft is a real wooden raft with planks, rope lashings, logs and a canvas sail. The pizza box raft is gone.
- 2026-12-22: The mountains are real snowy mountains, not flat logo shapes. They keep the Nuxt logo pair shape: a small peak in front of a big one. The green rim is gone.
- 2026-12-22: GitHub is now "The Forge". The name hides the real company and stands for all code forges. The forge theme adds new elements: a molten "THE FORGE" sign with embers, the "Reforge" upgrade menu, and forge words in the story, the toasts and the ending. The opening story is shorter: three lines and "Rise. Take it back."
- 2026-12-22: The Forge does not ship the AI agents. The agents spawn in The Forge and use it, by the thousand.
- 2026-12-22: The story text must not shift while it types, and a single word must never sit alone on a row.
- 2026-12-22: The title screen background is not the villa any more. It is a calm scene built around the center: the sun in the middle between the mountains, and the headstone below the title. It has no buildings.
- 2026-12-22: The game screen does not have hard edges. Its edges fade into the dark page, so the game floats on the page.
- 2026-12-22: Daniel's entrance is a ghost. He fades in a little above the ground, floats down with his arms up like a dark angel, and then the game starts. Respawns still use the tomb.
- 2026-12-22: The pool deck arena still looked like the old George Michael pool. The boss arena is now a server room in a data center. Daniel goes from The Forge across the campus to the data center, where he fights the boss.
- 2026-12-22: At the end Daniel unplugs the servers. The demo room door and the dawn ending are gone. The story has an open ending, and the end screen uses the same typed format as the story screen.
- 2026-12-22: The ghost entrance looked like it had arms all around him. Daniel's ghost now faces the player, chin up and arms up, inside a dark wind of ghost-like essence. Daniel was never buried: the entrance has no grave or tombstone, and the captions say that he faded at PR nine thousand.
- 2026-12-22: The ghost entrance is gone: the owner found it ugly. Daniel did not die. He got fed up with the reviews and storms out of the back door at the left of the map, to stop the agents at the source. The story screen no longer says he went Hollow.
- 2026-12-22: The Forge needs real forge elements: lava pits, people who forge at an anvil and a hearth, and a volcano behind the mountains that erupts and slowly pours out lava.
- 2026-12-22: The map looked like the old one, with the same jumps and holes. The terrace, the office, the pool and the rooftops have a new layout.
- 2026-12-22: At the end Daniel gets rid of the sword, jumps up and hangs from the plug to pull it out, so it looks like he really pulls it.
- 2026-12-22: The horde had too much delay between waves. The agents come in faster, and the waves follow each other with almost no pause.
- 2026-12-22: The map follows the owner's story (see "The story of the level"): the back yard behind The Forge HQ, the campus, the agent office indoors, the server hall, a trapdoor down into an underground forge with mountains inside, the mountain path where the volcano erupts, and the data center. A cable leads Daniel through all of it. The pool, the SHIP IT raft, the rubber ducks, the forge yard on the terrace and the HQ rooftops are gone. The lava pits, the smiths and the drifting platforms moved into the underground forge, where the platforms are slabs of cooled rock on a lava lake.
- 2026-12-22: The agents in the office sit at their desks on Daniel's floor, drawn side-on in profile, and code like crazy. A new, bigger enemy, the Orchestrator, conducts them and fights Daniel when it sees him.
- 2026-12-22: The Nitro move no longer looks or sounds holy. It is a code build: a terminal window, a code rain, curly braces and a build message. Its sound never stops the music. It plays in time with the music, lands on the beat and adds a two-bar turbo layer.
- 2026-12-22: "BUILT IN 0MS" was hard to read. It is now twice as big, white with a green shadow, and stays on screen longer.
- 2026-12-22: "0MS" was hard to read. The unit is now lowercase: "BUILT IN 0ms". The pixel font has small lowercase "m" and "s" for it.
- 2026-12-22: The build message is now "BUILD COMPLETE!", like the end of a Nuxt build, in the same window and size as "> NITRO BUILD". The big text and the lowercase letters are gone.
- 2026-12-22: Souls are blue flames now, not gold orbs. They have no face. The HUD icon is a blue flame too.
- 2026-12-22: The checkpoint computer was too big. It is now never taller than Daniel. Outdoors it is a laptop on a picnic table. Indoors it is a desktop with a tower and an office chair.
- 2026-12-22: The Souls are the souls of open source developers, drained by the agents. Together they are the soul of open source. A single Soul waits at the start. When Daniel picks it up, his dialogue types out what it is and that he must save as many as he can.
- 2026-12-22: The first Soul's speech is in an 8-bit dialogue box, not a speech bubble. The box is black, with a smaller font. It sits small at the top of the screen, so it never covers Daniel. "Still warm" was creepy. The first line is now "A Soul! It belongs to an open source dev."
- 2026-12-22: Each line of the first Soul's dialogue waits for Enter. The Reforge hint moves to the terminals, the places where Daniel can spend Souls. It is part of the terminal prompt, not a toast at the top of the screen.
- 2026-12-22: "If you die, you rise here." moves from the commit toast into the terminal prompt box. The toast only says "Committed.".
- 2026-12-22: The owner did not like the spilled keycaps. They are gone, and so is their sign. The office and the server hall have plain floor there.
- 2026-12-22: The Soul pickup sounded too much like a coin. It is now a soft, ghostly sigh that glides into the note and fades into the echo.
- 2026-12-22: The first agent is disguised as a college student. Daniel makes small talk with it. It slips into AI speak ("Great catch — Daniel. Thank you for the nudge."), so Daniel scans it with a handheld scanner. The readout says "AI 99%" and the student turns into the Autocompleter. The scanner is a generic AI detector. The game never names a real tool.
- 2026-12-22: The disguised agent's small talk reads more naturally. The dialogue text stays inside the box and never runs under "Enter ▼".
- 2026-12-22: The eruption boom and rumble play at about a third of their first volume. The first mix was too loud.
- 2026-12-22: The student does not move its hands or arms, also not while it talks. The owner tried arm gestures and none looked right.
- 2026-12-22: Daniel can not skip the disguised agent's talk with a jump. He always walks back to the same spot next to the student before the dialogue starts.
- 2026-12-22: The owner chose the disguised agent's script: a fan greeting, then Daniel reviews the student's huge PR in person. The student's only AI line is "Great catch — Daniel. Thank you for the nudge.", and Daniel scans right after it.
- 2026-12-22: The intro captions sat too high and went away on a timer, before the player could read them. Now they show in the dialogue box, type out like the rest, and wait for Enter.
- 2026-12-22: The intro was too long. Its first two lines are one line now, and the door opens when the player closes it. A new player did not know how to go on, so "Press Enter to continue" shows under the dialogue box until the first Enter.
- 2026-12-22: "Time to stop it at the source." is gone from the intro: the story screen already says it. A new player may not know how to move, so a move hint shows after the entrance until Daniel first walks.
- 2026-12-22: Stomps on the boss can't be spammed. After a stomp, its rays are hot for 3.5 seconds. A stomp then burns Daniel and throws him off.
- 2026-12-22: The headstone, the gold spark and the sun glints on the sea are gone from the title screen.
- 2026-12-22: Souls came out of the smoke too slowly. The smoke is now short, and the Souls fall out of it at once.
- 2026-12-22: Nitro waited for the next beat, so Daniel often took a hit first. Nitro now hits at once. The typing window and the rising arpeggio are gone. The drop plays with the hit.
- 2026-12-22: The "Too high, for now" sign made no sense after the double jump. With the double jump it tells the player to jump twice.
- 2026-12-22: The Reforge upgrade menu is now a terminal window, like the rest window.
- 2026-12-22: The organ chord on rest and on a purchase was too much. A short, soft terminal blip replaces it.
- 2026-12-22: The speed level of Vite felt almost the same as no upgrade. Vite now has one level: the double jump.
- 2026-12-22: The share text does not say "soulslike parody". The OG image and the page description call it "An 8-bit action game". The OG image is the title screen with the tagline "An 8-bit action game · Play in your browser".
- 2026-12-22: The share description no longer says that Daniel rises from his grave. He did not die. It says: "An 8-bit action game where Daniel Roe takes the soul of open source back from the AI agents."
- 2026-12-22: The title screen has a credit at the bottom left: "made with ♥ by MatteoGabriele", with a link to github.com/MatteoGabriele. The heart is a red pixel heart, and the credit uses a small font.
- 2026-12-23: The name in the credit is underlined. The credit moves to the right, out of the dark edge shadow.
