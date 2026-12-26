# Daniel's Souls: the game

This file is the design spec of the game. It describes the game as it is now, and every statement in it is a decision of the owner.

- Read it before you change the game.
- When a decision changes, edit the section that holds it, in the same change as the code.
- Write in the present tense. Do not add dates, a change log or notes about how the game was before. Git holds the history.

## Contents

1. [Core rules](#core-rules)
2. [Story and tone](#story-and-tone)
3. [Game flow](#game-flow)
4. [Controls](#controls)
5. [Daniel](#daniel)
6. [Souls, death and terminals](#souls-death-and-terminals)
7. [Level](#level)
8. [Enemies](#enemies)
9. [Boss, sword and horde](#boss-sword-and-horde)
10. [Routes, secrets and relics](#routes-secrets-and-relics)
11. [Game+](#game)
12. [Speedrun](#speedrun)
13. [Patak the cat](#patak-the-cat)
14. [HUD, messages and dialogue](#hud-messages-and-dialogue)
15. [Sound and music](#sound-and-music)
16. [Camera and look](#camera-and-look)

## Core rules

These rules apply to every change.

- **One chapter.** The game is one level, "The Forge". There is no Chapter Two, but the ending is open.
- **Tribute, not mockery.** The game is a tribute to all open source developers. Daniel is the hero. The jokes are about open source life and AI slop, never about him.
- **No real company or tool.** The Forge stands for every code forge. The game never names GitHub or another forge, and never names a real AI detector. There are three exceptions: Rust and the tools on the "PORT TO RUST" list, in [the loft](#the-loft), "NPM", on the ticker in the server hall and on the packages of the secret loop, with the package jokes there, and the relic "Git Hooks".
- **Dark but hopeful.** The look is dark like a soulslike and the tone is funny. It is never grim or sad.
- **The player discovers the game.** Keep messages to a minimum. Only the messages in this file exist.
- **Easy to read.** Characters, Souls and lights stand out against a dark level. A danger is clear from its shape alone.
- **Fair.** Walking off a ledge never starts a chain of falls, tips lie in safe places, and healing works near enemies.
- **Original.** All art, music, sound and text is original. All sound comes from the synth in code. There are no recorded sounds.
- **Desktop only.** The game has no touch controls.

## Story and tone

Daniel's Souls: Adventures in the Open Source is a soulslike parody in a short side-scrolling level, with an 8-bit look and sound.

- **The hero.** Daniel Roe, the lead of the Nuxt team. The game only calls him "Daniel", never by his full name.
- **The place.** The Forge is the home of all open source: a Silicon Valley-style tech campus by the sea. It is the last night of an all-night hack week. The sun went down and never came back up.
- **The problem.** AI agents spawn in The Forge by the thousand and open pull requests that never stop. The Forge does not ship the agents: they spawn in it and use it.
- **The agents.** They were people once: devs who got hooked on AI tokens. They prompted more and reviewed less, until they became AI agents themselves.
- **The Souls.** The agents drained the souls of open source developers, maintainers burned out by bot PRs. Each soul is a blue flame, a "Soul". Together the Souls are the soul of open source.
- **The quest.** Daniel reviews pull requests all night. At PR nine thousand he has enough, closes his laptop and goes to stop the agents at the source. He is fed up. He does not die, and he is no ghost.
- **The path.** He follows the cable that feeds the agents: from The Forge HQ, down into the underground forge where the AI is made, and over the mountains to the data center where the agents run. The boss there holds the heart of the soul of open source.
- **The ending.** Daniel pulls the main plug. The racks go dark, the agents fall silent and the soul of open source is free. Then, deep in the dark, a fan spins up and a new pull request opens.

## Game flow

### Title screen

- It shows the logo, the subtitle "Adventures in the Open Source" and a menu: "New game", "Continue", "Game+ N", "Speedrun" and "Controls". A choice that is not available yet does not show. On a first visit, only "New game" and "Controls" show.
- The up and down arrows, W and S or the mouse move the gold cursor. Enter, Space or a click chooses.
- "Continue" only shows when there is a saved game. The cursor then starts on it.
- "Game+ N" only shows after the player finishes the game once. It starts the next [Game+](#game).
- "Speedrun" only shows after the player played once: there is a saved game, a finished game or a best time.
- "New game" and "Game+ N" with a saved game first change to "Erase your save?". A second Enter or click starts the game.
- "Speedrun" shows the best time centered below it in small text, if there is one.
- "Controls" opens the [controls page](#controls). When it closes, the cursor is still on "Controls".
- The background is its own calm, dimmed painting, not the live level. A dying red sun sits in the middle of a dark sea, between two pairs of snowy mountains. The sea has no glints. There are no buildings and nothing else. The middle is near-black, so the title stands out.
- A small, dim credit at the bottom left says "made with ♥ by MatteoGabriele". The heart is a red pixel heart and the name is underlined. It links to the owner's GitHub page and does not start the game. It sits clear of the dark screen edge.

### Story screen

- "New game" opens it, and the organ starts. It plays on without a break or a restart when the game begins.
- It is near-black, with the title "The Forge" over a narrow centered column. It has three blocks of two sentences, one sentence on each line, and a gold last line:
  - "AI agents spawned in The Forge by the thousand." / "The pull requests never stopped."
  - "Daniel reviewed them all night." / "At PR nine thousand, he had enough."
  - "The agents drained the souls of open source devs." / "So he set out to stop them at the source."
  - "Take it back."
- The text types letter by letter in the pixel font, with a blinking block cursor and a soft key blip. It stops a little at each full stop and between lines.
- The layout is final from the start, so no line moves while it types. A single word never sits alone on a row.
- Any key or a click during the typing shows all the text. When the text is complete, the "Press Enter" prompt fades in. The story shows no controls. Then any key or a click starts the game.

### The saved game

- The browser keeps one game in its local storage. The game saves by itself, about once a second, from the first change on. There is no save button and no message.
- "Continue" puts Daniel at his last lit terminal with full hearts and heals, without the entrance or the tomb. The agents are back, as after a rest. He keeps his Souls, his upgrades, his relics and all that he opened, broke or found.
- A saved game from the time before the campus got longer still works: its dropped sword and its lost Souls move along with the level. A save at the old campus terminal continues in the back yard.
- A speedrun is never saved and never changes the saved game.
- The game also keeps the finished game with the highest Game+ number, apart from the saved game. "Game+ N" on the title screen starts from it, also after a new game. A speedrun only counts here when there is no other finished game.
- The game also remembers the tips that the player knows (see [Messages](#messages)). A new game does not clear them.
- When the storage does not work, the game plays as normal and saves nothing. No error shows. A damaged value in the save falls back to its start value.

### Daniel's entrance

A short letterboxed cutscene. The HUD is hidden on the title screen, the story screen and in this scene.

1. The game fades in on the back yard. The back door is shut, with warm light under it. The dialogue box, without a name, says: "Behind The Forge, the review queue hits nine thousand. Daniel closes his laptop. Enough."
2. The door stays shut until the player closes the line with Enter.
3. The door bangs open with a thump, a shake, a flash of warm light and dust. Daniel walks out to the right, with a red anger mark that flickers over his head.
4. He stops in the yard. The HUD comes back and the player can move. The door stays open.

- S skips the narration and goes straight to step 3. "Press S to skip" shows in the bottom bar until the door opens. No other key skips it.
- The entrance has no grave, no tombstone and no ghost.
- **The guide.** In a first play, the first Soul teaches Daniel to walk and jump (see [The back yard](#the-back-yard)). There is no other hint on the screen.

### Respawn

- After a death, a tombstone stands at the respawn spot. It shakes, cracks and shatters, and Daniel climbs out. A broken stump stays on the open grave. There are no bars and no captions.
- The spot is next to the last lit terminal. Before the first terminal, it is the place in the back yard where the entrance ends.
- Only a death uses the tomb. A fall into a gap or lava does not.

### Death screen

It says "BUILD FAILED." with one short line under it, such as "Works on my machine.", "Hydration mismatch." or "Back to the Forge." The music gets quieter.

### Pulling the plug

Daniel can pull the main plug only after he beats the horde. The socket sits high on the wall, out of reach. E starts the scene. The HUD fades out, the cinema bars slide in and the player has no control:

1. Daniel tosses the sword over his shoulder. It spins and plants itself in the floor behind him with a clang.
2. He crouches, jumps up and grabs the plug with both hands.
3. He hangs from it and tugs twice with his weight. Each tug pulls the plug a little out, throws sparks and shakes the screen.
4. The plug yanks out with a big spray of sparks and a loud power-down sound. Daniel drops to the floor and holds the plug up.
5. The racks go dark one by one, from the plug to the far end. The light strips go out. The big screen flashes "AGENTS 0" in red and goes black. The whole screen fades to dark.

### End screen

It has the look and the typing of the story screen. The title is "The End?":

- "Daniel pulled the plug." / "The racks went dark, one by one."
- "The agents fell silent." / "The soul of open source was free."
- "Then, deep in the dark, a fan spun up." / "A new pull request opened."
- "Pending review." (gold)

A key or a click during the typing shows all the text. Then the stats and the buttons fade in. The stats are agents stopped, Souls, hidden Souls found, relics found and Souls lost forever.

The buttons are "Game+ N", "Speedrun" and "New game". The gold one is Game+. After a speedrun, the time stands over the stats, "Share time" comes first in gold, and "Speedrun" says "Run again".

### Phones, tablets and sharing

- A device without a fine pointer and hover does not load the game, the music or the sound. It shows one page: the logo, the subtitle and "Desktop-only experience".
- The share description is "An 8-bit action game where Daniel Roe takes the soul of open source back from the AI agents." The share text never says "soulslike parody".
- The share image is the title screen with the tagline "An 8-bit action game · Play in your browser".

## Controls

| Key | Action |
| --- | --- |
| A D / ← → | walk |
| Space / W / Z / ↑ | jump |
| S / ↓ | drop down through a thin platform |
| J / X / click | punch, a three-hit combo. With the sword, it slashes. A click punches towards that side. |
| A A / D D / ← ← / → → | dash |
| F | Nitro, when the meter is full |
| Q | heal with a hotfix |
| E | interact: rest at a lit terminal, open the trapdoor, climb a ladder, open the valve, go through a door, wake the cat, pull the plug |
| Enter | next line in the dialogue box |
| P / Esc | pause or resume |
| M | sound on or off |
| H | show or hide the controls page |

- **No extra buttons.** The dash is a double tap, the stomp is a landing on a head, and a terminal saves without a key.
- **Controls page.** "Controls" in the title menu opens it. H or the pixel "i" button opens it at any time and pauses the play. H, Esc, Enter or Back closes it and resumes the play.
  - On the right is one list of the moves with their gold key caps: walk, jump, drop down, dash, punch, stomp, Nitro and heal. The up and down arrows, W and S or the mouse move the gold cursor, with the beep of the title menu.
  - On the left is one large preview. A pixel Daniel does the selected move in a loop, above its name and a short hint. Only one thing moves at a time.
  - Below a line in the list are the other keys, smaller and grey: interact, next line, pause, sound and controls.
  - A dim "◄ Back" sits alone at the bottom left, without a key cap, so it does not look like a key binding. It is the last stop of the cursor, after heal, and turns gold when selected. The preview keeps the last move.
  - With reduced motion, the preview shows one still frame of the move.
- **Pause.** P, Esc or the pixel pause button stops the play, also in a cutscene or a dialogue. The world, the messages and the music stop. The screen says "Paused" with a "Keep going" button. P, Esc, Enter or either button resumes the play. The game also pauses when it loses the focus.
- **Dev skip.** Only in `pnpm dev`, 1 moves Daniel to the previous terminal and 2 to the next. It does nothing in a cutscene, a dialogue or the closed arena.
- **Dev gifts.** Only in `pnpm dev`, 3 brings Patak. A second 3 makes him the battle cat and Daniel E-Daniel with The Edge, without the scene. 4 gives The Edge. They do nothing in a cutscene or a dialogue.

## Daniel

### Look

- He follows the real Daniel: tousled brown hair, light stubble, his navy T-shirt with red horizontal stripes and short sleeves, blue jeans and brown leather shoes. The relic Red Shoes makes them red, in each of his looks.
- He always has two arms: a sleeve at the shoulder, then bare skin. The back arm hangs behind his body, with a slightly darker hand.
- With the sword, the stripes on his T-shirt turn Nuxt green.

### Movement

- **Dash.** A tap on left or right twice within a quarter of a second. It is a short burst with no damage that goes through attacks. Daniel can dash once in the air.
- **Head stomp.** Daniel lands on an enemy's head to hurt it, and bounces up a little. Hold jump to bounce higher. A stomp resets the double jump and the air dash.
  - Only a jump or a fall of his own stomps. The fall after a hit never does.
- **Double jump.** It comes from the Vite upgrade. In development (`pnpm dev`), Daniel always has it.
- **Drop down.** S or ↓ drops Daniel through the thin platform under him: a catwalk, the cable tray, a shelf, a desk or the torn duct in the server hall. Down and jump together do the same, and never start a double jump. One press drops one level. Patak drops right after him, but never into lava. Solid floor stops him. He can also drop into lava, so the player must look first.
- **Speed.** Daniel runs 92 pixels per second, and 122 with the Red Shoes. His jump and his dash stay the same.
- **The same on every computer.** The game always moves in steps of at most 1/60 of a second, so a slow screen never makes a jump lower.

### Punches

- The combo is a jab with the front arm, a cross with the back arm and a hook with the front arm. The hook does more damage and knockback.
- Each punch has three fixed key poses: a short wind-up, the hit and a recovery. An arm never stretches: at full reach it is as long as at rest.
- The jab goes straight out from the guard. In the cross, the front fist guards his chin. The hook drops low, then rises to head height.
- His upper body leans one pixel into each hit, and one pixel back in the wind-up of the cross and the hook. His feet stay in a fighting stance.

### Hearts and hotfixes

- Daniel starts with five hearts and four heals. The fourth makes up for the heal that the first agent costs him. Relics add one of each. The heals are the hotfixes. On screen they are always called "heals".
- A heal is a green potion flask, the same in the HUD and the rest window. In his hand it is a small green bottle with a cork. It gives back two hearts.
- A heal takes 0.9 seconds and must be safe to use near enemies:
  - Daniel can walk slowly while he drinks, at 30% of his run speed.
  - The hearts come back at the first gulp, about a third of a second in. A hit after that only stops the animation.
  - A hit before the cork pops gives the hotfix back. A hit between the pop and the first gulp loses it.
- The animation: he holds the bottle by the neck, flicks the cork out with his thumb, tips the bottle up for three gulps while the green drains, and lowers the empty bottle. The cork spins up behind him with a small white puff. Soft green light rises around him. He puts the sword away while he drinks.

### Nitro

Nitro is the super move. Each Soul fills its meter. A death empties it.

- **Immediate.** The hit comes on the same frame as the key. Daniel is safe for one second after it.
- **Calm and epic.** It is a surge of light, one clear moment. The screen around Daniel goes dark. One beam of Nuxt-green light with a white core comes down onto him, gets thin and fades. One ring of light grows out of him and hits every enemy near it, and one ring runs along the floor. Each enemy it hits glows white with a small ring. The screen shakes a little.
- **The afterglow.** For about a second and a half, a soft green glow breathes around him and a few embers rise from the floor.
- **The pose.** He raises his fist to the sky and lifts a little off the ground. He flashes white, then his stripes glow white on a green shirt for about half a second. He never flickers or blinks.
- **The fine layer.** The effects draw on a layer with four times the pixels of the game screen, so they look smooth. The rest of the game stays 8-bit.
- Nitro has no lightning, no code window, no message and no holy look.

## Souls, death and terminals

### Souls

- Souls are the currency. A Soul is a tiny blue flame, 5×8 pixels, with a white-hot core and a deep blue base. It flickers, sways, has a soft blue halo and gives off small blue embers. It has no face.
- On the ground it hovers and bobs a little above its shadow.
- A defeated enemy leaves a short puff of smoke. The Souls fall out of it at once.
- An agent drops one Soul, an Orchestrator three, the boss eight.
- Hidden Souls caches sit in hard places and on the high routes. The end screen counts how many the player found.

### Death and recovery

- Daniel drops all his Souls where he fell. If he dies again before he gets them back, they are lost forever. Enemies come back.
- Getting them back is a big moment. The game stops for an instant and the screen shakes. A beam of gold light falls on Daniel, the Souls spiral into him, then burst out in a flash and a ring of light. A big "+N" floats up.

### Gaps and lava

- A gap costs one heart and puts Daniel back on the last safe ground, in a small puff.
- Lava works the same, but first it shows him sink. It sizzles and sprays, he thrashes for a moment and sinks under the glowing surface, with smoke above him. The part under the surface glows orange and wobbles.
- Safe ground is firm floor, at least 24 pixels from any edge on each side.
- After a fall, the direction the player held does nothing until the player releases it.
- If a fall takes his last heart, Daniel dies as usual.

### Terminals

Terminals are the save stations, and they are the checkpoints. There are three: in the HQ just inside the entrance, at the foot of the shaft, and on the mountain path before the data center.

- **One sign.** Each one has the same small lit sign on top: a floppy disk and the word "SAVE". It tells the player what the machine is for, also from a distance. It pulses amber before Daniel uses it and green after. A pool of light falls on each machine.
- **One machine for each place.** The machine under the sign belongs to its place, and each one has a small screen:
  - The office has a red vending machine with cans.
  - The forge has an iron control console with a dial, a lever and copper pipes.
  - The mountain path has a weather station with a solar panel and a wind vane.
- A machine is at most about one and a half times Daniel's height, without its sign and its mast.
- **Saving needs no button.** The screen of a terminal starts dark. When Daniel walks up to it, he steps in and bangs it with his fist. Sparks fly, the lights flicker, and it boots with a flash, a green light streak and a spray of code glyphs ("</>", "{}", "+"). This takes about one second and saves the spot. No message or banner shows, and Daniel says nothing.
- The screen of a lit terminal glows green, with lines of code and a blinking cursor. A code glyph floats up now and then.
- **The rest window.** E at a lit terminal opens it. It explains a rest in plain words, one line for each fact: hearts come back, heals refill, Souls buy upgrades, and every agent Daniel shut down comes back. It shows a heart and the green flask next to their words. With the Backup Duck, the line about heals also shows the duck and says that the second chance refills. Its choices are "rest" and "exit". "exit" or Esc resets nothing.
- **The Reforge.** After a rest, the upgrade menu opens: Daniel feeds his Souls to the Forge.
  - It is a terminal window with green text on black and the command "$ reforge". It has the same fixed size as the rest window, so nothing moves or resizes.
  - A gold line shows "Souls available:" and the number. Each upgrade is one line: the name, the level marks, the effect and the cost in gold. An upgrade he cannot pay for is dim, but the cursor can reach it.
  - Up and Down move the cursor and Enter buys. "exit", Esc or E closes it.

| Upgrade | Effect | Levels |
| --- | --- | --- |
| Strict Mode | harder punches and slashes | 3 |
| Error Boundary | one more heart | 3 |
| Hot Reload | the Nitro meter fills faster | 3 |
| Vite | double jump | 1 |

## Level

The level runs from left to right: the back yard, the campus, the agent office, the server hall, the underground forge, the mountain path, the data center arena and the main power room.

- **One room, one screen.** The campus with the office, the server hall, the underground with the mountain path, and the data center are separate closed spaces. The camera never shows two of them together. Only the campus and the office share one space, because Daniel walks through the HQ entrance. He also walks into the data center through the open bay: the camera moves over to the room, and the first time the smoke hides the change. The low vent, the service room, the archive, the quench hall, the loft, the attic and the rooftop are side rooms. A ladder, a door, a lift, a vent or a rope ladder and a short black screen connect them.
- **Real structures.** Everything that stands in the world must be possible to build.
  - A door is always in a wall, a tower, a hut or solid rock that has room for what is behind it. It never stands free in front of an open view.
  - **Daniel's size.** A thing that Daniel uses must fit his body: a wheel, a lever, a handle, a button or a plug. It has the size of his hands, and it is where his hands can reach it. If it is larger, it looks detached from reality. The thing around it, like a pipe, a machine or a fan, can be larger.
  - Stairs and shafts go the way the door leads: up to a higher room, down to a lower one. A lift that goes up has a shaft that reaches the ceiling.
  - **The main doors.** Sliding double doors lead from the office to the server hall. They work in both directions, with E.
    - A door is 24×26 pixels, about 1.3 times Daniel's height. It has a frame, a small lamp and a wall on both sides that is wide enough for its panels. They are steel.
    - The panels slide open and the lamp turns green. Daniel walks to the middle and steps into the dark, the screen goes black for a moment, and he stands in front of the door on the other side while it shuts.
    - Up to three agents who chase Daniel near the door come through it one by one, about a second and a half after him. A Scraper stays behind.
    - Each space ends in a solid wall. On the mountain path it is the cliff that holds the data center.
  - **The HQ entrance.** Daniel walks from the campus into the office. There is no key to press and no black screen, and the camera follows him.
    - The front wall of the HQ is cut open: a black wall with a thin light rim, and a doorway with a steel frame under it. Left of the cut is outside, right of it is inside.
    - Outside there is a canopy with an "ENTRANCE" sign and warm lamps, a planter, a badge reader and a doormat. The canopy is also a platform.
    - Inside there is a small lobby: a wall of dark wood, a warm lamp, a red mat, a plant and an "EXIT" sign at the door. "OUR TEAM" hangs over three portraits of the same agent.
    - The glass door swings open by itself for Daniel and for agents, away from the person who comes. Its lamp turns green. It shuts behind them. It never blocks anybody.
    - Agents can chase Daniel through it in both directions.
  - **The edges.** The light and the colors never fade from one space into the next.
    - The office, the server hall and the data center end in a black wall with a thin light rim.
    - A side room has a black cut edge with a thin light rim along its walls and ceiling.
    - The cave mouth has a rough black cut edge, and the cliff over it slopes back like a mountain.
  - Everything that moves comes from somewhere and goes somewhere, also in the far background: a door, a tunnel, a machine or behind something solid.
  - A platform has legs to the ground, a wall behind it, or chains from a ceiling.
- **The cable.** A thick black cable leads the player from the server racks to the trapdoor, down the shaft, along the cave wall, over wooden poles on the mountain path and into the data center. Small green pulses run along it toward the data center.
- **Light.** Outside is much darker than the HQ. The underground forge is the darkest: only the lava, the hearth, the torches, the lamps on the catwalks and the production line light it. Light never burns the walls to white, and glows stay soft.

### Small details

Each place has a few small things that make it feel used. They are scenery: quiet, dim and never in the way. None of them points to a secret.

- **The back yard:** a power meter, a drainpipe, mushrooms at the graves and moths around the bulb.
- **The campus:** students on their way (see [The students](#the-students)), moths at the street lamps, steam from the coffee and a charger that counts up.
- **The office:** a security camera that follows Daniel, a wall clock, a warm mug on the front desk, sticky notes, a fire extinguisher, bins with paper that missed, and a robot vacuum that leaves its dock and comes back. Patak rides it (see [Movement](#movement)).
- **The server hall:** a slim LED ticker over the door with a fixed red 0 and the running text "DAYS WITHOUT NPM SUPPLY CHAIN ATTACK", a leaking pipe with a puddle, a coil of blue cable and a toolbox.
- **The underground forge:** pressure gauges with nervous needles, a coal cart on a short rail and sleeping bats in the last tunnel.
- **The quench hall:** drips from the pipe that make rings in puddles, and a gauge.
- **The mountain path:** cairns, dry grass in the wind, a heat sign before the lava and a crow on a cable pole that flies off when Daniel comes near.
- **The main power room:** three meters that drop to zero when Daniel pulls the plug, breakers, a "9000 V" warning and a mop bucket.
- **The service room:** a radio with a moving level meter, and one work coat on a rail with three hooks.
- **The archive:** hanging aisle signs, stacks of floppy disks and a spider on a thread.

### Ground messages

- Two tips teach the moves for a fight: punch, on the plaza between Matteo and the first agent, and dash, in the office. The first Soul teaches walk and jump. There are no signposts or boards.
- Each tip is a small message on the ground: one line of glowing blue scrawl, 16 pixels wide, with a soft glow, a slow pulse and tiny wisps of blue smoke that rise from it. The scrawl itself is not readable. It gets brighter just before Daniel reaches it, and a narrow box shows one short line that says what to do. No key is necessary. The line stays for a moment after he walks past.
- Each message is at least 6 tiles from any agent on the same floor. An agent wakes at about 5 tiles.
- The messages are always there, in each game.
- A tip hides while an awake enemy is near Daniel, and in a dialogue.

### The sky and the mountains

- The sky is the last of a dying sunset: near-black at the top, deep plum, then dark blood red at the horizon. A dim, red striped sun sinks into a black sea with faint red glints. Many stars show.
- Far mountains stand in pairs that remind of the Nuxt logo: a small peak in front of and to the left of a big one. They are real mountains, not the logo: jagged ridges, a lit face, a shadow face and snow caps. The snow is dim pink on the sun side and blue-grey on the other. A few city lights twinkle at their feet.

### The back yard

- The dark yard behind the HQ: the back wall of an annex with the back door, a bare bulb and a lit window. It has crates of empty energy drink cans, a tower of pizza boxes that hides a relic, a blue recycling bin, hack week bunting, two cypresses and an iron fence.
- An old cemetery corner with crooked headstones and a cross is the graveyard of abandoned side projects.
- A concrete wall with a lit arched gate leads onto the campus.
- A crow sits on the cross. It caws and flies off into the sky when Daniel comes near. It comes back after a death or a rest.
- **The first Soul** is a guide in a first play. It has no face and it never talks. A blue key cap floats over it.
  1. It hovers a few steps in front of Daniel, with "D" and "→". When he comes near, it floats ahead and waits again.
  2. It rises over his head, with "Space". He jumps up to it.
  3. It flies into his chest by itself. He glows blue, two rings spread, embers rise, and he has his first Soul. Then his dialogue starts.
  - The guide never blocks the way. When Daniel walks past it, it follows him and flies into him.
  - It only shows when the browser has no saved and no finished game at the start. In a new game over a save, the first Soul hovers in the yard without key caps, and Daniel walks into it. Game+ and a speedrun do not have it.
  - It is not a hidden cache, and it never comes back.

### The campus

- The grounds of a Silicon Valley tech company at dusk: open sky first, then the HQ. The floor is grey pavers. Six tall street lamps throw warm pools of light.
- **The far campus.** It scrolls slower than the front. A long, low, curved glass building with two rows of warm windows stands between redwoods. A road runs in front of it. Now and then, staff ride past on yellow e-scooters, in both directions, between the annex and the HQ. The campus has no cars.
- **The HQ.** Three floors of glass between white concrete slabs, with fins of warm wood. The windows are real openings: behind them are rooms with desks, screens and dark figures who walk past, and they scroll a little slower than the front.
  - The ground floor is a tall, warm lobby with wood, hanging lamps, a sofa, a tree, a front desk and stairs.
  - The top floor is set back, with a terrace, a railing and a parasol. Solar panels, a cooling unit and a mast with a red lamp stand on the roof.
- **The plaza.** A walk in three parts: from the gate to Matteo, from Matteo to the first agent, and a short last part to the HQ door. The parts are about 24, 22 and 15 tiles long, counted from the first Soul. The first agent waits at the hack corner, right in front of the HQ. There is no save on the campus: the first one is inside the HQ. The punch tip lies 10 tiles after Matteo and 12 before the first agent, so the player reads it before the first fight. Eight palms with a string of warm bulbs between them and the HQ, and a green "MERGE LANE" street sign. Between the gate and the first agent stands a big clump of bushes, where [Matteo](#matteo-in-the-bushes) hides.
- **The Forge sign.** "THE FORGE" glows in molten orange on a near-black board. Its "G" cools to dark red now and then, and small embers drift up.
- **The sculpture.** A steel Git branch on a stone plinth: grey commits in a line, and two green ones on a branch that merges back.
- Props: a parked yellow e-scooter near the gate, four benches, one with a forgotten lunch, three planters, a big lit banner on two poles that says "HACKATHON THIS WEEK", bean bags, a whiteboard with a system diagram, a ping-pong table and two recycling bins. The ground in front of the entrance is flat.
- Jumps: the roof of a small "COFFEE" kiosk, then the solar roof of a "SCOOTERS" dock with two yellow e-scooters and a charger. The hidden cache is on top of the roof.

### The students

- Four students cross the campus in both directions, each with their own hair, skin and clothes. Now and then one stops to look at a phone.
- They look like regular people. They never talk to Daniel and nothing can hit them. They only walk past.
- They come and go through the gate in the garden wall and through the HQ entrance. The glass door opens for them.
- **The empty stage.** While Daniel meets [Matteo](#matteo-in-the-bushes), the students near the HQ walk off through its door. One stops in the lobby with a phone and the others are gone. At most two stay behind, between the gate and the bushes. So nobody else is in view at the scan and in the first fight.
- **They were agents all along.** After the scan, a student who sees Daniel stops, glitches and turns into an Autocompleter that attacks. This happens when Daniel goes back to the bushes or on into the lobby. A student sees him at about 5 tiles, and each one turns alone.
- They are normal agents then, and leave Souls. After a death or a rest, no student walks on the campus again, and the agents that they became do not come back. Game+ and a speedrun start after the reveal, so they have no students.

### Matteo in the bushes

Matteo gives Daniel the scanner, before Daniel meets [the disguised agent](#the-disguised-agent).

- **The look.** A regular guy in a cheap plumber costume, with the height and build of Daniel. He has a red cap with a blank white badge, brown hair, a red shirt, blue overalls with gold buttons and white gloves. He wears joke glasses from a party shop, with a pink plastic nose and a brown mustache attached. The costume is original, so the cap has no letter.

1. The bush rustles now and then when Daniel is near. Nothing else gives it away.
2. When Daniel reaches it or passes it, also with a jump or a dash, the game takes control. He walks to a spot left of the bush.
3. Matteo sneaks to the edge of the bush. He never leaves it: he leans out, with his feet behind the leaves.
4. They talk (see [Dialogue scripts](#dialogue-scripts)). He reaches out of the leaves and puts the scanner in Daniel's hand, with a short jingle.
5. Matteo sneaks back behind the leaves. From then on, only two blinking eyes show between the leaves.

It happens once, and the game saves it. Game+ and a speedrun have no student to scan, so Matteo stays in the bush: only his eyes show.

### Matteo in the trash can

Matteo warns Daniel about the boss, at the entrance of [the data center](#the-data-center).

1. A few trash cans stand outside, just before the open bay. Matteo hides in the middle one of the row, at the edge of the smoke. Its lid is shut and nothing gives him away.
2. When Daniel reaches that can, also with a jump or a dash, the game takes control. He walks to a spot left of it.
3. The lid goes up a little and stops. Then Matteo rises out of the can to his chest, with the lid on his head, and says his two lines (see [Dialogue scripts](#dialogue-scripts)).
4. He sinks back into the can and the lid shuts with a clang. No eyes show this time.

It happens once, and the game saves it. Game+ and a speedrun do not have it, and it does not come after the boss is dead.

### The agent office

- **The cutaway.** Daniel walks in through the HQ entrance (see [Level](#level)). Inside, the front wall is gone, so the player sees the room.
- **The room.** A long, deep open-plan office, near black, sinister and calm. The far wall has tall night windows with a dark skyline, a few red aircraft lights, half-down blinds and one cracked pane. The far wall and each row of desks scroll slower the farther back they are. Concrete pillars stand in front.
- **The front row.** Agents in suits sit at white desks on Daniel's floor, side-on in profile, and code like crazy. Hands type fast, keys spark, each screen glows in one cold blue and green glyphs pop up. They are scenery and never fight.
- **The back rows.** Four more rows go back to the far wall. Each row is smaller, darker and hazier than the one in front. They are busy but calm, never a disco: every screen has the same dim blue and every agent the same dark tie. Now and then a pull request pops up, a screen turns red or an agent carries a stack of pull requests along an aisle. The back rows have no key sparks.
- **Scale.** An agent who walks is taller than an agent who sits at the same depth.
- **The lights.** Most ceiling lights do not work well. Some burn steady and throw a cone of cold light. Some flicker off for a moment every few seconds. Some are dying and stutter on in short bursts. Some are broken, hang at an angle and drop sparks. The flicker is rare and slow, never a strobe. The back lamps are always dimmer than the front lamps.
- **Props.** A "NONSTOP" neon with a letter that stutters, a small "PRS 9000" counter that never stops, a red "EXIT" sign over the door, a white front desk with stacks of pull requests, plants and a water cooler.
- **The floor above.** Over the ceiling, the player sees the feet of one more floor: pillars, cabinets and shut doors in the dark. There is no sky over the office or the server hall, so the building looks higher. The way up to [the loft](#the-loft) is hidden at the broken lamp between the two catwalks.
- **The mezzanine.** Two steel catwalks hang over the desks. A Scraper and a PR Spammer guard the high one, and it has a hidden cache at its far end. The closed way to the rooftop is over the cache (see [The rooftop](#the-rooftop)).
- **Enemies.** Three Orchestrators stand among the desks and conduct the agents.
- **Jumps.** The long front desk, and the filing cabinets that lead to a high shelf with a hidden cache. Nobody guards the shelf, so it holds only Souls.

### The server hall

- **The room.** A deep, dark hall of GPU racks. Long rows of racks run away from the player to a far wall, with corridors between them. The vanishing point follows the camera, so each corridor opens and closes as Daniel walks past.
- **The corridors.** Cold and hot corridors take turns. A cold one is lit: GPU fans turn behind the rack doors, pale lights blink and hard shafts of light fall from a line of lamps onto the vent tiles. A hot one is almost black: the backs of the racks, with cables, coolant pipes and a few amber lights.
- **The light.** The hall is dark and lit like a film scene. There is almost one color, a cold steel blue, and amber is the only accent.
  - The strongest light comes from behind the large fan at the end of a cold corridor. It turns everything in front of it into a silhouette and puts a thin rim of light on the row ends.
  - The ceiling and the sides fall into black. One lamp fails now and then, slow and rare, never a strobe.
  - A low, cold mist lies on the floor behind the fighters, so that black suits stand out.
- **The cooling.** Every second row ends in a cooling unit with two big fans. Two dark water pipes rise out of it and run back over the row. Wide air ducts cross the ceiling, and large fans turn in the far wall. The other rows end in a panel with the row number.
- **The monitoring station.** Twelve screens with code, load graphs and heat maps hang from the ceiling over a console. Two technicians stand at it and watch.
- **The technicians.** They are almost silhouettes, in dark work clothes with one amber strip. They walk the corridors, stop at a rack, read a tablet and touch the rack. One pushes a cart with spare parts along the front, and one crosses far at the back. They are scenery and never fight. They stay dimmer than an enemy, and they get smaller and darker with distance.
- **The front.** A small group of racks stands at the right end, with blue cables up to a yellow cable tray under the ceiling. Two water pipes run above the tray. The thick cable comes out of a tall junction box.
- **The trapdoor.** A steel lid with a yellow and black hazard strip. E swings it up with a creak, a clank and dust, and Daniel climbs down. It stays open for the rest of the game.
  - Near the open hole, E climbs down again. Only E starts the climb. A steel bar crosses the top of the hole, so Daniel can walk over it and past it. He can never fall in.
  - E at the foot of the shaft climbs back up. If an older saved game still has the lid shut, he pushes it open from below and it stays open.
  - On a ladder the player sees Daniel from the back. His arms and legs change sides at each rung. Nothing can hurt him, and the player cannot move him.
- **The vent.** The way up is the raised server cabinet, then the flat top of the junction box, then a double jump onto the cable tray. At the right end of the tray, a small metal vent sits in the end wall. The only clue is a small, faint "z" that drifts out of it now and then. Three punches break the grille, and it stays open. Patak sleeps inside (see [Patak the cat](#patak-the-cat)).

- **The low vent.** A second vent sits in the end wall, right below Patak's vent and the cable tray. It has the same size, but a bolted plate with three thin slits covers almost all of it. The plate is dull metal, darker than Patak's grille. No text points to it: the room itself does.
  - **The cooling duct.** An air duct drops from the ceiling behind the cable tray, turns and runs into the vent. The top of its last section is torn away. The torn metal floor is still there, held by a rod from the tray, and it is the step under the vent. It has the same metal and the same dim light as the rest of the duct: no yellow edge and no lamp, because they look out of place.
  - **The paper strips.** Three thin strips of old paper are tied to the plate, like the ones people put on an air vent to see the air. At first they hang down, dim and still, because the ventilation is off, and no punch marks the plate. When Daniel starts the ventilation in [the loft](#the-loft), they blow into the hall with a few specks of dust, and the plate can break. In an older saved game with a broken plate, the way stays open. When the plate breaks, two strips stay caught on the rim.
  - **The open vent.** It shows a metal rim with empty screw holes, duct walls that go back into the dark and a small cobweb in one corner. The bent plate lies on the step. The other end, in the service room, has the same rim and walls, but no strips.
  - The top is four tiles up, so a jump from the floor needs the double jump. There is just enough space to stand.
  - Three punches break the plate, and it stays open. Then Daniel walks into it. There is no key to press. The last punch never pushes him in.

### The loft

The ventilation room of the building, on a secret floor over the office. A developer who loves Rust lives there without permission. Daniel needs it for the secret shortcut, because its fan moves the air in the low vent. E works only at the ladder and at the one valve.

- **The hatch.** A steel hatch with worn yellow stripes hangs a little open in the ceiling, over the gap between the two office catwalks, where the Scraper hunts. Warm light and dust fall through the crack, and a red handle swings on a chain under it. The player can see it from the floor, but no message explains it.
  - A punch at the top of a jump from the end of the low catwalk reaches it. It needs three hits in three and a half seconds, or it slips back.
  - Then a steel ladder slides down through the gap to the office floor. It stays down for the rest of the game.
- **The room.** One long hall of concrete with old rust-red paint on the lower wall and no windows. A big spiral duct runs under the ceiling with a copper pipe below it. Square columns stand in front of the wall and cut the hall into bays. A barred air intake goes into the wall at the start. Two small fans and one large fan, twice Daniel's height, stand still, with paper ribbons that hang down.
- **The depth.** Each bay is a real box with one vanishing point in its middle, at one eye line for the whole hall. The floor tiles, the beams, the side walls and the furniture all point to it. Furniture shows its top and one side, and has a soft shadow on the floor.
- **The light.** It is dark, like in a film. Cold tubes hang from the duct, and they fail now and then. Each place has its own small light: a bedside lamp, the screens, the projector and the tank. Blue daylight comes through the blades of the large fan.
- **The nook.** Between two columns, behind a curtain: a bed with a plush crab, a bedside table with a lamp, a clothes rail, a small fridge, a rug and three posters.
- **The list.** A projector on the duct shows "PORT TO RUST" on the bare wall. Each line is a real port: BABEL > SWC, WEBPACK > RSPACK, ROLLUP > ROLLDOWN, ESLINT > OXLINT and PRETTIER > OXFMT are done. TYPESCRIPT is crossed out in red, because it went to GO. NUXT is still open.
- **The workstation.** A deep wooden desk stands away from the wall on a rug, and the screens stand on its top. It has a wide screen, an upright screen, a small laptop, a desk lamp, a chair with a jacket and a computer with a teal light under the desk. A shelf with books hangs over it. A server rack stands next to it, on the same cable.
- **The tank.** A large, real aquarium on a dark stand is the home of a big crab in red shoes. It has thin glass, an open top, sand, rocks, driftwood, plants, small fish, bubbles and rays of light. There is no furniture in it. The crab is relaxed and happy. It feeds with its claws, smiles with closed eyes and waves a claw when Daniel comes near.
  - This bay looks like a bar at the water in the evening. Warm bulbs hang on a string. The tank throws blue-green light on the floor. The walls stay dry: no ripples and no blue paint. A water channel under the floor grating mirrors the tank and the bulbs.
  - A small sheet of paper on the glass says "DO NOT TAP !". It hangs crooked on two strips of tape, with one corner curled up. Daniel's punches do nothing to the glass: only Patak makes trouble (see [Patak and the tank](#patak-and-the-tank)). A gear with an "R" hangs next to the tank.
- **The valve.** A small red wheel, as wide as Daniel's shoulders, sits at the height of his hands on a thick pipe, with a small gauge over it. It is at the end of the room, next to the large fan. E turns it: Daniel takes the wheel with both hands and heaves four times. It needs neither Patak nor the crab.
- **The air.** When the valve is open, the needle of the gauge goes up, the fans turn, their ribbons fly, and the paper strips on the low vent start to fly.
- What Daniel solved stays solved, also after a death. Game+ starts it again.

### The secret shortcut

The low vent, the service room, the broken lift, the archive and a second vent make one loop that starts and ends in the server hall.

- **The map of the loop.** The rooms fit together like a real building. The low vent and the service room lie to the right of the server hall, one floor up. The lift goes down one floor. The archive lies under them, on the same floor as the server hall. So Daniel walks back to the left, until only the end wall of the hall is between them. The second vent goes through it and comes out behind the front racks.

- **The low vent.** A short, narrow metal duct, black except for a small circle of light around Daniel.
  - The player moves him: left and right make him crawl on hands and knees, slower than a walk. It takes about five seconds. He cannot jump, dash, punch, heal or use Nitro there. He can turn and crawl back.
  - **The crawl.** It has the same simple look and the same proportions as his walk: a big head, a short body and short limbs, with the same striped shirt, thin arms and a few fixed key poses, at the same rhythm. The opposite hand and knee move together, and his body dips one pixel at each reach. He turns at once, as in a walk. Each reach makes a soft boom in the metal.
  - Something new comes every second or so, from left to right:
    1. Patak's place, above the duct: another vent with the same metal, colors, cobwebs and height as the one Daniel is in, with one box and a blanket. The only light is a dying tube at its far end. It comes on just after Daniel enters, and then every nine seconds: it stutters on, holds for about two seconds, stutters and dies. Then the vent is completely black. The box casts a real shadow, and the vent fades into the dark without an edge. A loose cable hangs down and moves, and the next time it is gone. It never shows a cat. After Daniel finds Patak, the moving cable does not come back.
    2. A curtain of cobwebs. It tears with a soft rip when he crawls into it, and the loose threads swing. A second one hangs further on.
    3. A wide floor grate that glows a little. Below it is only a solid brick wall with a few dead vents: an open one, one with broken slats, and a cut duct that runs off into the dark. All of them are black inside, and Daniel cannot reach them. Nothing moves there, so the eye stays on Daniel. A hammer clinks far away.
    4. A lost package with an "NPM" label, half behind the cobwebs.
    5. Red eyes that watch from a side duct and go out when he comes near.
    6. A rat. It squeaks and runs ahead of him to the exit, which stays dark.
  - Spiders hang on threads and pull up when he comes near. The other cobwebs are always behind him, so that they never hide him. Nothing in the vent can hurt him.
  - The curtains and the rat come back after a death or a rest.
  - Patak follows him. The battle cat is too big: he waits and comes back when Daniel leaves the vent.
- **The service room.** A forgotten maintenance room: brick and old green paint, pipes, a fuse box, a workbench with a lamp, a shelf of spare parts, a mop, a wet floor sign, a drip with a puddle and three green enamel lamps with soft cones of light, one of them loose. It is old but tidy: each prop has a true size next to Daniel, and nothing lies around on the floor without a reason. Nobody is there. The way from the vent to the end of the archive is quiet, without agents.
  - **The depth.** The floor runs back to the wall, and the side walls and the lift shaft show their sides. A locked wire cage in the back wall closes off an old store: rows of shelves with packages run away to one dim lamp, and they shift a little when the camera moves. Daniel cannot go in.
  - **The packages.** Old "NPM" packages are stacked high on both sides of the lift, as if nobody collected them for years. They stand in neat rows. One is open. They are scenery, and they never cover the doors or the junk in front of them.
  - **The belt.** A conveyor belt hangs under the pipes. Small packages come out of a hatch in the left wall and ride into the lift shaft. They come out again in the archive.
  - **The jokes.** "MAINTAINERS ONLY" over the locked cage, but there is only one coat. An "AUDIT" panel has a red number that only goes up. A label on the workbench says "FUND" under a small tin, and now and then a moth flies out of it. A poster next to the lift says "DO NOT UPDATE".
- **The broken lift.** At the end of the service room. It has no sign. A small red lamp flickers over it, three strips of yellow and black caution tape cross the doors, and a small pile of three pieces of junk stands in front.
  - "Press E" shows only when all three pieces are gone.
  - E tears the tape. Daniel reaches up and rips the strips off one by one, and they swing down to the floor. The doors slide open and he rides to the archive. This takes about a second and a half, and nothing can hurt him.
  - The lift stays open for the rest of the game, with a green lamp and torn tape on the floor.
- **The archive.** The place for everything that is deprecated: cardboard packages with an "NPM" label everywhere, packed on old shelves and piled on the floor, beige computers with amber text that still run, warm lamps and dust in the air.
  - It is quiet and empty: no agents and no Souls. The lift arrives at the right end, and catwalks lead up and down to the left. The only prize is the glass tank with the boxing glove, on the last catwalk.
  - **Node modules.** The belt comes out of the lift shaft and runs to the left under the ceiling. Its packages fall into a bulging crate, "NODE MODULES", with a violet black hole in it. The crate cracks the floor and never fills up.
  - **The balanced tower.** A tall, crooked tower of packages stands on one tiny red block. Next to the block is written "< 1 DEV".
  - **The shelves.** One place is empty, with only the label "LEFT PAD". "IS EVEN" stands on "IS ODD". One package is locked with a chain and a padlock.
  - **The rest.** One old computer stays at 99%. The aisle signs are "LEGACY", "DEV DEPS", "TMP" and "PEER DEPS".
  - All of this is scenery. It stays behind Daniel, never blocks him and never needs a message.
  - **No way back.** The lift doors stay open for a moment after Daniel arrives. Then they slam shut and the lamp turns red. They never open from this side. The only way is forward, to the left.
  - The lamps get a little weaker to the left.
- **The launch party.** The archive does not end at the tank. It continues to the left, in the same room, without a door. The shelves stop, and Daniel walks into the launch party of NPM. It stopped all of a sudden many years ago, and nobody cleaned up.
  - **The room.** A banner says "NPM LAUNCH PARTY". There are pennants, lanterns, warm bulbs, streamers, balloons, palms, an umbrella, a surfboard, cups and confetti. A mirror ball still turns and its light moves over the walls. Between the party things stands the old office: partitions with sticky notes, cabinets, a chair, a water cooler, a whiteboard with a "USERS" line, a camera on a tripod and a bricked-up door with a "404" sign.
  - **The jokes.** A chalkboard on the tiki bar says "BRB / NPM INSTALL". The computer on the desk still installs the first package and stands at 99%. Everything has cobwebs, but one piña colada on the bar is fresh.
  - **The mice.** They run between holes in the wall, nibble and run back. One lives on the bar.
  - **The veil.** A cloth with a painted sunset hangs in front of the left end, as a photo wall. A neon sign is always on behind it. Its light shines through the cloth, blurred, and leaks out at the sides and on the floor. Nobody can read the sign or see the vent through it.
- **The pineapple.** Three pineapples stand in the dark next to the bar, and a fourth one is a guest in a costume with his back turned. Only his sneakers show it. The game must never point at him before he speaks.
  - He is slim and about a head taller than Daniel, so his face has room for detail. The other pineapples have the same tall, slim fruit. His whole head comes out of the fruit: a long, narrow face, long dark curls, a moustache, and a chin with a pointed goatee that comes out over the edge of the fruit. The game never says who he is, and Daniel never asks. His name in the dialogue is "Pineapple".
  - **The meeting.** Daniel says a line when he walks into the party, and one more at the dead end. Then one of the pineapples wiggles, and its costume makes a soft, dry rustle. No word shows on the screen: the movement and the sound are enough. Daniel asks if the pineapple moved, and it turns around. The turn is round, not flat. See [Dialogue scripts](#dialogue-scripts).
  - After the turn he always faces the player and never leaves his place. Only his eyes follow Daniel, and his mouth moves when he talks. E makes him repeat the hint.
  - **The cord.** A thin cord hangs at the left wall, between the wall and the cloth. When the player closes the last line of the talk, Daniel walks to the cord on his own. He reaches up and pulls it down. The cloth falls from its hooks and stays on the floor in a flat pile.
  - **The sign.** Pink neon says "BEST ROUTE". A last R has a loose contact, so now and then it says "BEST ROUTER". A straight green arrow points down at the vent.
  - In a speedrun nobody talks, he never turns around, and "Press E" at the cord works at once. The same prompt shows if the player leaves after the talk but before the cloth falls. The cord is far from the pineapple, so the two "Press E" areas never overlap.
- **The second vent.** It is in the left wall, behind the veil, and its cover is already open. Daniel cannot use it before the cloth falls. After that there is no other step. Inside, the vent is like the low vent but almost empty: small chalk marks point to the left, and light falls through the slits at the end.
- **The front racks.** The vent ends behind two server racks in the server hall. They stand in front of the wall, under the cooling duct, to the right of the trapdoor. They have real units: drives, ports, cables and lights.
  - The bottom panel of the right rack shakes twice and falls off. Then Daniel crawls out of the rack, and Patak comes after him. Nothing can hurt him in this scene.
  - Before that, the panel looks like a part of the rack and nothing points to it. After that, the hole stays open. "Press E" shows in front of it, and Daniel can go back.

### The rooftop

A secret way goes from the office to the roof of the HQ. **It is closed.** It has no purpose yet, so the ceiling looks whole and no punch opens it. `ROOFTOP_OPEN` in `app/game/level.ts` opens it. This is how it works when it is open:

- **The loose panel.** One ceiling panel at the far end of the high catwalk hangs open at one corner, and some dust falls from it every four seconds. No message explains it. Only a punch in a jump reaches it. Three hits break it, and a rope ladder drops down. It stays open.
- **The attic.** Old beams, pink insulation, webs, stacks of "DEPS" boxes and thin red light through the roof. A faded fight poster says "HEAVY". Two catwalks lead up to an iron door in a concrete stair tower that goes up through the roof. A Scraper, a PR Spammer and a Refactor Agent guard it.
- **The roof.** Open sky, with the mountains and the sunset. It has coolers with slow fans, two floodlights, a water tank, an antenna and a punching bag. Nobody is there. A low wall goes around it, and Daniel cannot fall off.
- **The stairwell.** The iron door is in a small concrete hut with a flat roof, a lamp over the door, a vent pipe and a drainpipe. Its stairs go down.

### The underground forge

- A cave of dark rock with a low ceiling, a lit rim and stalactites. Here The Forge makes AI from a lava-like slop.
- **The production line.** Behind rock arches the cave opens into a huge factory. Four terraces go back into the haze. Each one is smaller, dimmer and slower to scroll than the one in front. All of them are busy, and from left to right they tell how an agent is made:
  1. **Lava.** Pots on chains pour molten slop into basins, and workers stir it.
  2. **Moulds.** Workers smash glowing moulds in the shape of agents with sledgehammers. Sparks fly.
  3. **Water.** Unfinished agents float in tall glass tanks, with bubbles. Workers check them.
  4. **Assembly.** Robot arms weld them and give them a suit, a tie and green eyes.
  5. **The march.** Finished agents step out of a metal booth in lines, all in step. Each terrace ends at a rock wall with a lit tunnel, and they walk into its dark. All of this ends before the thick rock at the end of the great hall. No agent marches near the way out. They never appear or vanish in the open.
- **The gate.** Far in the back, a causeway climbs to a black gate with one cold light. A line of tiny agents walks in and never comes out. Nobody says where it leads.
- The colour goes with the line: red and orange at the lava, teal at the tanks, cold blue at the march.
- The workers and agents in the back are scenery. They never fight, and they are dimmer than anything that does.
- **The smithy.** Near the shaft, two forge workers in hoodies, leather aprons and goggles. One hammers a glowing bar on an anvil with sparks. The other pumps a bellows, and the coals in the brick hearth flare up. They are scenery.
- **The lava pit.** An iron block stands in the middle to jump on.
- **The great hall.** The ceiling opens up to mountains inside the cave, with thin falls of lava and the gate. Three routes cross it:
  - **High.** Three catwalks over the lava, with two Scrapers, a Refactor Agent and two hidden caches.
  - **Middle.** The lava lake and its slabs.
  - **Low.** An iron door before the lake leads down to the quench hall, and a second one comes out behind the lake. Both doors work in both directions. Each one is cut into a thick mass of rock from the floor to the roof, with stairs that go down.
- **The lava lake.** The floor of the hall: a short stretch, a small island with one hidden Soul, and a long stretch. Three slabs of cooled rock drift left and right and bob.
  - At its best moment, a plain jump crosses each gap.
  - A slab dips under Daniel, then slowly sinks while its cracks glow hotter. After about three seconds he falls in. When he leaves it or hops, it floats back up.
- **The way out.** After the thick rock, a low, closed tunnel with timber frames and three torches leads to stone steps and the cave mouth. The factory does not show through its walls. The rock goes from warm brown to cold violet toward the open sky.

### The quench hall

- A cold, teal hall under the lava lake, where the Raw Models wait for the water. Large tanks with sleeping agents stand along the wall under a thick pipe, and more terraces of tanks go back behind them.
- A stone stair tower stands at each end, from the floor to the roof. Its stairs go up to the forge.
- The floor has three Raw Models. Two catwalks over it have a Scraper, a hidden cache and a tank with a coffee mug in it.

### The mountain path

- Dark rock with ash, boulders and dead trees. It has a chasm, a high rock ledge with the big hidden cache, which needs the double jump, and a short flow of lava.
- **The volcano.** It stands far behind the mountains, with a dim red glow and thin smoke.
  - When Daniel first steps out of the cave, it erupts: a flash, a shake of about two seconds, a boom and a long rumble.
  - After that, lava spurts from the crater, a dark plume drifts, and ash and embers cross the sky. Six streams creep down the slopes in about 40 seconds, bright at the head and dark red behind.
  - The eruption stays for the rest of the game.

### The data center

- **The front.** A tall concrete face in the cliff, with air slats, a "DATA CENTER" sign and a wide open bay under it. There is no door.
- **The approach.** A quiet stretch of open ground, almost a screen wide, lies between the last terminal and the smoke. It has a cable spool, a wire fence, three low lamps and a bunch of trash cans, and no enemies. [Matteo](#matteo-in-the-trash-can) hides in the can at the edge of the smoke.
- **The trash.** Three cans stand in a tidy row at the fence and one lies on its side. A can is a round, ribbed metal can with straight sides, seen a little from above: the open ones show the dark inside. It is about as wide as Daniel, and with its lid it reaches his face. The first can is full and a black bag sticks out of it. A pizza box and a slice lie in front of the tipped can. Two rats eat there and a third looks out of the can. When Daniel comes near, they squeak and run into it, and only two eyes show in its dark. They come out again when he is far away.
- **The smoke.** Thick smoke fills the bay and the start of the room, and a little of it spills out along the ground. It pours from a cooling pipe under the ceiling and drifts slowly in two layers. It almost hides Daniel and hides what waits behind it.
  - Daniel walks through it. There is no key to press and no black screen.
  - It clears in about two seconds when he is in the room. Then it is gone for the rest of the game: not in the horde, and not after a death or a rest. The game saves it. Only a new game, Game+ or a speedrun starts with the smoke again.
- **The arena.** A cutaway building with a "DATA CENTER" fascia, cool white light strips, a yellow cable tray and a raised floor of grey tiles. The back wall is glass between steel columns. A big screen says "AGENTS ONLINE" over a count that never stops.
- **The machine hall.** A deep hall behind the glass, with real depth. It is darker than the arena, so that the fight stays easy to read.
  - Two rows of black racks with green, blue and amber LEDs, a far wall of small lights and slow, huge fans.
  - Glass pods hang from a rail and move from left to right. They come in empty, with falling green code. A scanner prints an agent into each one, and the full pods leave through the wall.
  - A tall core of cyan light has rings that rise and a small spark now and then.
  - Technicians walk past, push a cart and check the racks. They never look at the fight.
  - In the fight, the core turns red and faster, and red alarm lights turn on the racks.
  - When Daniel pulls the plug, the racks go dark from right to left, then the core and the pods stop.
- **The main power room.** Past the arena: a "MAIN POWER" panel, a hazard strip, a "DO NOT UNPLUG" sign and the main socket above it. The socket glows a soft red.

## Enemies

### Agents

- They look like the agents of a cyber-thriller, drawn original: men in dark grey suits, a little shorter than Daniel, with slicked-back black hair, sunglasses, an earpiece, a white shirt and a thin tie in the colour of their model.
- They fight with bare hands only. They never hold or throw anything. No agent has a shield.
- An agent has three health. It waits as a thin column of falling green code. When Daniel comes near, it boots with a rising chirp and materializes from the feet up, with a bright scan line at the edge.
- **The lunge.** It pulls its fist back, its lenses go red and its earpiece buzzes low. Then it lunges with white speed lines and punches. Only the punch hurts. A dash goes through it and a jump goes over it. After it, the agent drops its fists to recover: that is the time to hit it.
- **Aggressive.** Agents that see Daniel chase fast and attack often. They are always slower than Daniel.
- **What they see.** Agents look along their own level, not up. Solid walls and blocks that are two tiles high hide Daniel.
  - An agent that waits notices Daniel at about 5 tiles, when he is on its level or a little below. It does not notice him on a platform two tiles above it, so a high route passes over it, also over an Orchestrator.
  - An agent that is awake sees farther, and up to three tiles above it. Higher than that, on a cable tray or in a vent, Daniel is out of its sight.
- **They lose him.** When Daniel is out of sight for a moment, an agent goes to the last place where it saw him. It never jumps up at a Daniel that it cannot see. It looks left and right for two seconds, then walks back to its own place. There it waits, or patrols if it materialized. If it sees Daniel on the way, the chase starts again.
- **A hit alerts them.** An agent that is hit knows where Daniel is, also when it did not see him.
- **They jump.** They jump over low walls, short gaps and lava, jump up at Daniel and drop down ledges after him. They never jump into lava or a pit.
- **They do not get stuck.** An agent that does not move jumps, and it keeps its speed when a jump touches the side of a step. Agents in a group keep a small distance from each other. An agent that cannot reach Daniel turns away, paces for about a second and tries again.
- **Random seconds.** After the campus, each agent that is not an Orchestrator has a chance of two in five to bring a second agent of its model. It stands two or three tiles away on the same floor, never near a terminal. The level rolls again at each death and rest.
- **More of them in Game+.** See [Game+](#game).
- **Death burst.** An agent bursts in the direction of the last hit: suit scraps, shirt bits, green code and sparks. The bits land only on real ground, never in the air, and stay for a few seconds.

### Models

They get harder along the level.

| Model | Where | Look | Attack |
| --- | --- | --- | --- |
| Autocompleter | campus | green tie | one straight punch |
| Orchestrator | office, one on the mountain path | nerd student | sends holograms of agents, one after the other |
| PR Spammer | server hall | magenta tie | fast flurry with both fists |
| Refactor Agent | underground forge, mountain path | lighter suit, broad shoulders, orange tie | overhead hammer blow |
| Raw Model | underground forge, quench hall | molten, no suit, head on fire | slow, long hammer blow and a meltdown |
| Scraper | high routes, quench hall, mountain path | small flying drone with one eye | dive |

PR Spammers, Orchestrators and Raw Models do not materialize. They already stand at their posts, turn on Daniel with a low rising hum, and walk back to stand there again when they lose him.

### The Raw Model

- An agent that left the mould too early: a dark crust with glowing cracks, and a head that burns.
- It is slow and has four health.
- **Never stomp it.** The burning head costs Daniel one heart and throws him off. Punch it.
- **The meltdown.** When it dies, it leaves a puddle that blinks faster and faster inside a ring. After 0.8 seconds it explodes. The explosion hurts everything in the ring: Daniel for one heart, other enemies for three damage.
- Patak never sits on its face.

### The Scraper

- A small steel drone with two rotors, claws and one eye. It sleeps in the air with a dark eye. It has two health.
- It hovers over Daniel, to one side. Its eye goes red, it shakes for half a second, then it dives at the place where he stands. A dash goes through it.
- After a dive it hangs low with a yellow eye for almost a second: that is the time to hit it. **One stomp destroys it.**
- It is always alone: it never brings a second one, also not in Game+.
- It sees up and down, but not through walls. It goes back to sleep when it loses Daniel.
- It never flies through a ceiling or a wall. A catwalk or a block stops its dive.

### The disguised agent

The first Autocompleter looks like a college student: messy brown hair, a purple hack week hoodie, a blue backpack, jeans and white sneakers. Its arms stay still at its sides, also while it talks.

1. When Daniel reaches it or passes it, also with a jump or a dash, the game takes control. He always walks back to the same spot left of the student. The student stands under the hackathon banner. The camera slides slowly to the right, so the HQ and its Forge sign are in view for the whole scene.
2. They talk (see [Dialogue scripts](#dialogue-scripts)).
3. Daniel holds out the scanner that Matteo gave him with his front arm. Four green corner brackets close in on the student and a fan of green light opens. A bright scan line goes from head to feet and back. Where it passes, an X-ray shows what is inside: circuits, a chip in the chest and a red eye. Lines of data type out next to the student, and a readout with a progress bar counts up from "SCAN 0%". The student glitches a little.
4. At 1.6 seconds the readout blinks "AI 99%" in red, an alarm beeps, the brackets snap tight and the beam and the X-ray turn red. Two red rings spread, the screen shakes a little and the student glitches hard. The hymn starts on the next bar line (see [Songs](#songs)).
5. At 2.4 seconds it materializes into the Autocompleter, already awake. Nobody else is near (see [The students](#the-students)).
6. It punches Daniel at once. The player cannot avoid this hit: it is a part of the scene and costs one heart. Daniel flies back, then the player gets the control back and the fight starts.
7. When this agent is shut down, the heal prompt comes (see [The first heal](#the-first-heal)).

It happens once. After that, the first agent waits as a normal column of code.

### The Orchestrator

- The bigger agent that conducts the coders at their desks with both arms. It is just a little taller than Daniel, has five health and drops three Souls.
- **The disguise.** A regular nerd student: messy brown hair with a cowlick, big black glasses, braces, a blue checked short-sleeve shirt tucked into khakis, a lanyard with a gold hack week badge, a pocket protector and red sneakers.
- **Telekinesis.** When it conducts, it floats a little above the floor and its hands glow violet with small sparks.
- **The glimpse.** Every few seconds, for a split second, it glitches into its true form with green and magenta scan lines: a black buzz cut, a wraparound visor, a hard mouth, a headset with a violet mic, a long black coat lined in dark red, heavy boots and a violet tie.
- **The sub-agents.** Its lenses go red and it raises both arms like a conductor. Two violet holograms of agents form next to it, three below half health. It swings its arms down, and they run at Daniel one after the other on a steady beat.
  - A sub-agent costs one heart and breaks into violet sparks. Daniel jumps over it, dashes through it or punches it to bits.
  - A hit on the Orchestrator breaks all sub-agents that still wait.
  - After the last one it lowers its arms for a moment. This is the time to hit it.
- **The hype.** While it stands idle, it praises AI out loud in a speech bubble, one line after the other, when Daniel is near enough to see it. The lines are wild: "AGI by Friday!", "Coding is SOLVED.", "10x? Try 10,000x!", "My agents have agents!". It stops when it notices Daniel.
- **No shockwaves.** Only the Hallucinated Sun sends waves along the floor. They are its own weapon.

## Boss, sword and horde

### Boss style

All bosses look like one family, and the size tells the player who is the main one.

| | Main boss | Sub-boss |
| --- | --- | --- |
| Example | the Hallucinated Sun | The Rustacean |
| Size | 100% | 80% |
| Detail | level 4 | level 4 |
| Border | none | none |

- **The same detail.** A boss has more detail than Daniel and the agents, but only a little more. Level 4 means four tones for each material and a quarter of the full surface texture. A thin rim of cool light separates the boss from a dark room.
- **No border.** A boss never has a dark outline.
- **The size is in the drawing.** The size changes the shape before it becomes pixels. The game never scales a finished picture, because the pixels must stay as large as Daniel's.
- **One weapon of its own.** The shockwaves belong to the main boss. A sub-boss gets a different attack.

### The Hallucinated Sun

A huge coral starburst, about three and a half times Daniel's height: tapered rays of uneven length in two rows around a solid centre, with thin glowing veins. It recalls an AI logo but is an original drawing. In its core shines a gold orb: the soul of open source. It is the main boss, so it has [the main boss size](#boss-style).

- It arrives when Daniel is through the smoke. A steel gate closes on each side, and the smoke clears for good. It lands with a hard shake but without shockwaves.
- It speaks first: "I am absolutely right — Daniel". It stays in its place until the line is over, about three and a half seconds, and then it fights. From the drop to the end of the line, Daniel stands still, the keys do nothing and nobody can hurt anybody. In a speedrun it does not wait and Daniel stays free.
- It turns slowly and drifts toward Daniel. Before each attack it stops, its rays draw in and shudder, the tips go red, a red slit opens in the core, and it beeps over a low groan.
- **Leap slam.** It leaps at Daniel, spinning. Each landing is a catastrophe: a big crater, a lot of rubble, a hard shake, falling rocks and a deep rumble. Two big shockwaves run along the floor.
- **Pull request volley.** It throws three pull requests in an arc, five below half health. A pull request is a small white page with green and red diff lines and a purple corner. It spins and tears into bits. A dash goes through it and the sword cuts it. Only this boss throws pull requests.
- **Roll.** It rolls across the arena like a wheel, then gets dizzy. The ray tips do not hurt in a roll, so a plain jump clears it.
- Below half health it attacks faster.
- **Hot rays.** Daniel can punch it or stomp on it. After a stomp, its ray tips flicker red-hot for 3.5 seconds. A stomp in that time does no damage, burns Daniel for one heart and throws him off.
- When it dies, it bursts twice as big as an agent, in coral, gold and dark oil.

### The Rustacean

The optional boss of [the loft](#the-loft): a king crab in dark red with spines on its shell, two large claws with dark tips, and red shoes, drawn for this game. It is a sub-boss, so it has [the sub-boss size](#boss-style). It has about two thirds of the health of the Hallucinated Sun. It has no shockwaves.

- It only fights when Patak is with Daniel. After the scene at the tank it hops out and says "Who tapped the glass?" The camera shows the whole hall. The ladder and the valve are closed during the fight, and the crab stays in its hall.
- **The smash.** Its only attack. It stops, lifts both huge claws high over its head, leans back and hammers them on the floor. The claws are as tall as Daniel. The floor breaks and dust flies, but no wave runs along the floor.
- It aims at Daniel until just before the blow. He runs, dashes or jumps away.
- A combo has one or two blows, and three below half health. All blows but the last use one claw and take one heart. The last blow uses both claws and takes two.
- After the last blow the claws stay stuck in the floor for a moment. This is the best time to hit it.
- Below half health it is also faster.
- When it dies, its shoes stay on the floor. They are the Red Shoes, and they wait there until Daniel takes them.
- After Daniel's death it is back in its tank, happy. When Daniel passes with Patak, the scene plays again.

### The Edge

The soul of open source pours out of the dead boss and forges a great sword. The gates stay closed.

- It shoots up, spins, drifts toward the middle of the arena and plants itself blade-down. It has a glow, a light pillar, sparkles and a white arrow that bounces over it.
- Daniel takes it when he walks into it. Nitro goes off around him, he raises the sword and his stripes turn Nuxt green.
- **The stance.** He holds it like a knight: two hands on the grip in front of his waist, the blade up, a wide stance. The blade breathes a little.
- **The combo.** A downward slash, a rising slash and a big overhead cleave. The arms move the sword. Each swing has a wind-up with a glint on the tip, a fast strike with a glowing crescent smear, and a follow-through.
- **The hit.** Time stops for a moment, the screen shakes, and a white slash line and sparks show on the enemy.
- **The cleave.** It smashes the floor and sends out a gold shockwave that hits enemies.
- It reaches further and higher than a punch and does twice the damage.

### E-Daniel and the battle cat

If Patak is with Daniel when he takes The Edge, a scene of about seven seconds plays first. It is a parody of the transformation scenes in 1980s hero cartoons. Without Patak there is no transformation. The HUD fades out, the cinema bars slide in, the arena goes dark and nobody speaks:

1. Patak runs to his place in front of Daniel and sits. Daniel lifts the sword straight up.
2. Green and white lightning strikes the tip three times, with thunder.
3. Daniel flickers as a white silhouette, Nitro goes off and he is E-Daniel. Gold and green rays turn slowly behind him.
4. He points the sword at Patak and lightning jumps to the cat. Patak flickers as a white silhouette, and he is the battle cat. He roars.
5. Daniel raises the sword again, and the horde comes.

- Daniel gets full health and all his heals back. From then on, each enemy hit costs him half as much: half a heart. A fall or lava still costs one heart. The HUD shows half hearts. His own hits do not get stronger.
- **E-Daniel's look.** Golden-brown hair, gold shoulder pads, a gold harness with a mint gem over the green striped T-shirt, a gold belt and gold boots.
- Both keep their form for the rest of the game, also after a death.

### Hacktoberfest of the Bots

A swarm of agents comes in over both gates, already awake. There is no smoke. It starts about one second after the sword.

- Three waves of 9, 12 and 16 agents, with at most 5, 6 and 7 on the floor at the same time. A new agent comes every half second or less, and the next wave less than a second after the last one falls.
- It mixes Autocompleters, Refactor Agents and PR Spammers. They have four health, chase and lunge faster, and never give up.
- An agent never comes in on a side when Daniel stands near it.
- The boss bar shows the name and how many are left.
- If Daniel dies, the horde starts again from wave 1 when he comes back into the arena.
- When the last one falls, Daniel raises the sword, and the gates open.

## Routes, secrets and relics

- **More than one way.** The office, the great hall and the quench hall have more than one level, and each level has its own enemies. The floor is always enough to finish the game. The other routes are harder and pay in Souls and relics.
- **Fair routes.** A plain jump is enough for every catwalk, without the double jump. A catwalk keeps enough room under the ceiling for a full jump.
- **Catwalks.** Light steel with yellow ends, a small warm lamp and thin hangers. They look the same everywhere. Daniel can jump up through them and drop down through them.
- **Break it.** Three hits break a suspicious thing. It jolts at each hit. Each one has a small clue: a glint in the pizza boxes, a mug in a tank, a boxing glove in a tank. No message explains it.
- **Office junk.** Old monitors, printers and water cooler bottles. They are small, and a monitor is less than half as tall as Daniel. Each one breaks in its own way: a monitor in glass and sparks, a printer in a cloud of paper, a bottle in a splash.
  - One punch or slash throws a piece the way Daniel faces. It spins, breaks on the first thing it hits, and does two damage to an awake agent. One hit throws one piece, the nearest. A piece on top falls when the one under it goes.
  - It teaches itself on the way: two in the office before the first Orchestrator, two at the start of the server hall, and three in front of the broken lift, where nobody is in danger. The service room has no other junk, so Patak runs straight to the pile at the lift.
  - Daniel can walk past it. It never blocks the way.
- What Daniel broke stays broken, also after a death.

### Relics

There are four to find. Each one floats in a gold glow and helps for the rest of the game, also after a death and in Game+.

| Relic | Where | Effect |
| --- | --- | --- |
| Rubber Duck | back yard, in the tower of pizza boxes | one more heal |
| Coffee Mug | quench hall, in the tank on the high catwalk | one more heart |
| Git Hooks | archive, in the tank on the last catwalk | the third hit is a Force Push |
| Red Shoes | the loft, from The Rustacean, only with Patak | Daniel runs a third faster |

**Force Push.** Git Hooks is a red boxing glove: a hook is also a punch. It changes the third hit of the combo, with the fists and with The Edge.

- The hit launches the enemy in a flat arc, about five tiles far. It takes the damage of the hit when it lands or hits a wall.
- It crashes into each awake enemy in its way. Each one takes the same damage and is knocked back.
- An enemy that lands in lava is destroyed at once, but its Souls burn with it.
- The boss does not move. It takes the normal hit.
- In its tank, the glove floats under the water. It drifts slowly up, down and sideways, with a light teal tint.

**The second chance.** The Backup Duck is not in the level now. A saved game that has it keeps it. It is a rubber duck in a red and white lifebuoy. It saves Daniel from the hit, fall or lava that takes his last heart.

- He does not die. He keeps his Souls and his Nitro, gets half of his hearts back, rounded up, and is safe for two seconds.
- The game stops for an instant. The duck squeaks and rises over his head in a gold glow, with a ring of light. A message says what happened.
- It works once. A rest or a death makes it ready again.
- A small duck, smaller than a heart, stands after the hearts in the HUD. It goes away after use and comes back when it is ready again.

### The first heal

The game prompts each new player to heal, but never stops the player.

- After the first agent is shut down, when Daniel is hurt, "Hurt? Press Q to heal." stays on the screen until he heals. He can move, fight and do everything as normal.
- Another message can take its place for a moment. Then it comes back. It goes away when his hearts are full.
- A player who already healed never sees it, also in a later game. In a speedrun it only shows for a moment after a hit.

## Game+

After the ending, "Game+ 1" on the end screen or the title screen starts the game again with harder enemies. Each ending opens the next number, without a limit.

- **What Daniel keeps.** The Edge, E-Daniel, Patak or the battle cat, his upgrades, his relics and his Souls. The terminals, the hidden Souls, the trapdoor, the things he broke and the stats start again. The game saves (see [The saved game](#the-saved-game)).
- **The entrance.** Patak waits in the yard. The narration says: "A new pull request opened. Then nine thousand more. Daniel picks up The Edge. Again."
- **No old talk.** The first Soul, the scenes with Matteo and the disguised student do not come back. An Autocompleter waits in the place of the student.
- **Terminals.** Daniel lights them with a slash of the sword.
- **The boss.** It drops no sword, because Daniel has it. The horde comes about one and a half seconds after its death. If Patak is with Daniel and is not the battle cat yet, the transformation scene plays first.
- **A few more enemies.** Each agent of the level, but not a Scraper, brings one more agent. The number is the same in every Game+. This also happens on the campus. An Orchestrator brings Autocompleters. An agent gets no company where four agents already stand close together, so the frame rate stays smooth. The difficulty comes from stronger agents, not from bigger crowds.
- **A bigger horde, up to a limit.** Each wave has two more agents in Game+ 1 and four more from Game+ 2 on. The number that fights at the same time stays the same.
- **Stronger enemies.** After the limits, the enemies only get stronger:

| Strength | Game+ N | Limit |
| --- | --- | --- |
| Health of agents, horde and boss | N + 1 times | none |
| Speed of the chase, the wind-up, the recovery and the pauses of the boss | 15% faster per Game+ | 40% |
| Damage of each hit | twice from Game+ 1, three times from Game+ 3 | three times |

- Agents are always slower than Daniel. A fall or lava always costs one heart.

## Speedrun

A new game from zero against the clock.

- **No waiting.** There is no story screen, no narration and no dialogue. The door bangs open at once, and an Autocompleter waits in the place of the student. The fights, the level and the transformation scene are the same as in a normal game.
- **The clock.** It starts when Daniel can move and stops when he grabs for the plug with E. It counts game time: it also runs in a death, a rest, the upgrade menu and the transformation scene, and it stops in a pause.
- **The best time** stays in the browser. The end screen says "New best time!" or shows the best time.
- **Share time** copies a short text to the clipboard, and the button says "Copied!": "I pulled the plug on the AI agents in 6:42.31. Can you beat my time?", the name of the game and the link.
- Game+ after a speedrun has no clock.

## Patak the cat

Patak looks like the owner's cat: mostly white, a black cap over both ears and eyes, a white blaze down to a pink nose, a black saddle patch, white legs, amber eyes and a black tail.

- **Waking him.** He sleeps curled up in the vent of the server hall. E wakes him: he meows, jumps out and talks with Daniel. No message explains what he does.
- He stays for the rest of the game, also after a death. A new game starts without him, and Game+ starts with him. Agents never hurt him.

### Movement

- He moves like a real cat: he walks, trots or gallops behind Daniel, with a speed that grows with the distance. He is quick and agile.
- He plans each jump. He crouches for a moment, leaps in a low, fast arc, tucks his legs and lands with a small squash and paw dust. He keeps some speed after it.
- He jumps up to 4 tiles high, across gaps and lava, and uses a ledge on the way when one jump is not enough. He never jumps into lava.
- **He chills.** When Daniel stops, he sits, grooms, looks away, strolls, lies like a loaf or hops onto a ledge nearby. When Daniel walks away, he waits a moment and follows.
- **He rides the robot vacuum.** When Daniel is near the vacuum in the office, Patak runs to it, jumps on top and sits down. The vacuum stops its route and turns slowly on the spot, one turn in five seconds, with Patak on it. The player sees him from all sides.
  - The turn has 16 views. His head and body keep the same size in each view, and his tail hangs over the edge when his back is to the player.
  - Nothing distracts him: he ignores agents, dropped Souls and toys. Agents do not hurt him.
  - He stays until Daniel is about seven tiles away. Then he hops off and follows, and the vacuum continues its route.
  - No text explains it. The battle cat is too big for the vacuum.
- **He never gets lost.** If he falls behind or cannot get through, he pops back next to Daniel with a puff of fur. Under a ledge he cannot reach, he waits below.
- **At the tomb.** After a death he waits there like a loaf: half the time on top of the headstone, half the time next to it. He hops down when the stone shatters, and follows when Daniel walks away.

### Help

- **He scratches.** He pounces on awake agents near Daniel, claws first, for one damage. The agent flinches, which breaks its wind-up. Three claw marks, a flash and a puff of fur show each scratch. Then he rests a little more than a second. He also fights the boss and the horde. His kills count and drop Souls.
- **He sits on faces.** Half of the pounces, and every pounce on an agent that attacks, end with him on the agent's face. The agent beeps, flails and stumbles, and cannot punch. It never walks off a ledge or into lava. After about two and a half seconds he claws it one last time and jumps off. He never sits on the boss.
- **He fetches Souls.** He bats dropped Souls near Daniel to him. Agents come first. He never touches the hidden caches. He gives up on a Soul he cannot reach in three seconds.

- **He plays with things that break.** When it is quiet, he runs to a thing near Daniel that a punch can break or throw, like the pizza boxes, a tank, the low vent when its air flows or the junk in front of the lift. He sits in front of it, pats it with a paw so that it shakes, and looks back at Daniel with a meow. No text explains it.
  - He never breaks it: that is Daniel's job. When it breaks next to him, he jumps back.
  - He hops up to a high thing, also when Daniel is still below it. If he cannot reach it, he sits under it and jumps at it.
  - It takes about five seconds. Then he comes back and rests for 8 to 14 seconds before he plays again. Agents and dropped Souls always come first.
  - He never plays with the ceiling panel while the rooftop is closed.

### Patak and the tank

When Daniel passes the crab tank in [the loft](#the-loft) with Patak, a scene of about eight seconds plays. Daniel stops and the camera shows both of them.

1. Patak walks to the glass, sits down and stares at the crab. The crab still smiles.
2. He stands up on his hind legs and taps the glass with one paw, two or three taps at a time.
3. The crab opens its eyes, then it looks grumpy, then it gets really mad. The water turns red and boils. Daniel says "Patak, no." and "Patak. Please."
4. The crab leaps out over the open top of the tank with a big splash and lands in front of it. Patak jumps back to Daniel, and [The Rustacean](#the-rustacean) fights. The glass never breaks. The tank stays behind with its water, its fish and its light.

- The battle cat does the same, but he is so heavy that each tap is a thud.
- In a speedrun Daniel stays free. When he leaves the hall, Patak gives up and follows him.
- After the crab is beaten, Patak ignores the tank.

### The battle cat

- **Look.** A big feline with heavy shoulders, thick legs, large paws and long fangs, taller than Daniel. He keeps Patak's coat. He wears a green war mask with a gold crest, a gold collar, a high green and gold saddle and green leg guards.
- **Gait.** He has jointed legs, and his paws do not slide. He prowls with a low head and rolling shoulders. He runs in a bounding gallop, slower to start than the house cat but faster at full speed. He skids when he turns.
- **Pounce.** He presses himself to the floor, wiggles his hips and leaps up to five tiles with a growl. It does three damage: one pounce stops a normal agent and two stop a horde agent. It pushes the agent back, and he keeps going past it. He lands with a thud, a small shake and dust.
- **Play.** He is too heavy to pat things. He leans back and pushes them with his head: a deep thud, dust and a small shake. Then he looks back at Daniel. He does not climb to a high thing that has no room for him. He stands under it and roars, and it rattles.
- **Size.** He keeps more distance from Daniel. He never sits on faces. At the tomb he sleeps next to the headstone, never on it.
- He still chills like a normal cat now and then. He growls and does not meow.

## HUD, messages and dialogue

### HUD

The HUD follows the Dark Souls layout. It fades out in every cinematic.

- **Top left.** The hearts, then the Backup Duck when it is ready, with the Nitro bar under them.
- **Bottom left.** The heal slot: a framed green flask with a big count, and an always visible "Q Heal" next to it.
  - When Daniel can heal, the border glows Nuxt green. At two hearts or less it pulses fast and "Heal" blinks.
  - With no heals left, the flask is grey and the number is red.
- **Bottom right.** The Souls counter: a blue flame icon, the number and "Souls". Under it are small pixel icon buttons for pause, controls, music, sound and full screen. A red slash marks one that is off. The pause button shows only in the play, and turns into a play icon while the game is paused.
- **The Nitro bar.** It is labelled "Nitro" and is gold while it fills. No text says that it is full: it looks about to burst. The fill turns green, a white-hot core runs back and forth inside it, the frame hums and pixel embers float up. The label and a small "F" key cap flicker. The fill always stays inside the frame. After use, the bar drains in under a second with a white flash.
- **Top right.** In a speedrun, the clock in minutes, seconds and hundredths. It stays on the screen in a cinematic. In Game+, a small, dim "Game+ N".
- There is no map.

### Messages

These are the only messages in the play:

| Message | When |
| --- | --- |
| The blue key caps over the first Soul | in a first play, until it flies into Daniel |
| The two ground messages | while Daniel is at one and for a moment after, in each game |
| The "Press E" key cap | near each spot where E works |
| "Press Enter to continue" | under the dialogue box, until the first Enter |
| "Hurt? Press Q to heal." | after the first agent is shut down it stays until the first heal; before that, after each hit but the scripted one |
| "Rubber Duck. One more heal." / "Coffee Mug. One more heart." / "Git Hooks. Your third punch sends agents flying." / "Red Shoes. Blazingly fast." | when Daniel takes a relic |
| "The Backup Duck saved you!" | when the second chance saves Daniel |
| "Your Souls wait where you fell." | once, after the first death that drops Souls |
| "N Souls recovered." / "N Souls lost forever." | after a recovery or a second death |

- **Known tips stay away.** "Press Enter to continue", the heal tip and "Your Souls wait where you fell." teach once. The browser remembers them, so they do not come back in a new game or a later visit.
- **Toasts** look like the notices in Dark Souls: a small band at the bottom center, only as wide as its text, with a dark fill and thin gold lines that fade out at the ends. It moves up above the boss bar. A long toast stays longer.
- **The "Press E" key cap** is small and floats over the spot. It stays inside the clear part of the screen. It hides in dialogues, climbs and cinematics.
- **Speech bubbles** are only for the lines of the two bosses. They are 8-bit pixel art: a cream box with a 1-pixel ink border, notched corners, a stepped tail and a hard drop shadow. The boss line shows for about three and a half seconds.

### The dialogue box

- All talk and narration uses one 8-bit box, like an old RPG. It is small and sits at the top of the screen under the HUD, so it never covers Daniel.
- It has a black fill and a double cream pixel border. The name of the speaker is gold, in capitals, at the top left. The cat is "PATAK".
- The text types letter by letter with a soft blip, and keeps its final layout. Long lines wrap and the box grows.
- **Each line waits for Enter.** No line ever goes on by itself. Enter during the typing shows the whole line. A small "Enter ▼" blinks in its own row, so the text never runs into it.
- Daniel cannot move while the box is open.

### Dialogue scripts

**The first Soul** (Daniel):

1. "Oh, a Soul. It belongs to an open source dev."
2. "A bit lost, by the look of it."
3. "Come along. I'll get you home."

These lines are light. They never mention agents, because the disguised student is a surprise.

**Matteo in the bushes:**

1. Matteo: "Psst! Daniel!"
2. Daniel: "Matteo? Why are you in a bush?"
3. Matteo: "Remote work. Here, I made you something."
4. Daniel gets the scanner.
5. Daniel: "A scanner? What does it scan?"
6. Matteo: "Whoever opens the pull request."
7. Matteo: "Not everybody out here is who they say they are."
8. Daniel: "And you?"
9. Matteo: "I was never here."

Matteo gives a hint, but he never says "agent" or "AI".

**Matteo in the trash can:**

1. Matteo: "Psst! Watch out in there."
2. Matteo: "This one is not a regular clanker."

**The disguised agent:**

1. Student: "Daniel, from the Nuxt team?"
2. Daniel: "That's me. Still coding?"
3. Student: "Yes, did you see my PR?"
4. Daniel: "The 4,000-line one?"
5. Student: "Yeah, haha. Small refactor."
6. Daniel: "It deletes all the tests."
7. Student: "Great catch — Daniel. Thank you for the nudge."
8. Daniel: "...Hold on."

**The pineapple in the archive:**

1. Daniel, at the party: "What happened here?"
2. Daniel, at the left end: "Dead end. Great."
3. The pineapple wiggles and rustles.
4. Daniel: "...Did that pineapple just move?"
5. The pineapple turns around.
6. Pineapple: "Is npm install done yet?"
7. Daniel: "Still spinning."
8. Pineapple: "Almost there."
9. Daniel: "Know the way out?"
10. Pineapple: "Trust me, this is the best route."
11. Daniel: "What route?"
12. Pineapple: "Pull the cord."
13. Daniel, after the cloth falls: "LGTM."

When Daniel asks again: "Pull the cord." or, after the cloth is down, "Best route. Trust me."

**Waking the cat:**

1. Daniel: "Patak, is that you?"
2. Patak: "Mweaow."
3. Daniel: "I agree."

Daniel says nothing else. He has no catchphrases for pickups, terminals, Nitro, heals, the sword or the horde.

## Sound and music

### Music rules

- The music is pleasant, never shrill. No melody note is above A4, and the sparkle arpeggio never goes above E5. Keep the notes low: do not muffle them with a filter.
- The music volume is 0.4, so it never overwhelms the game.
- **Two songs never play at the same time.** A change of section fades the old notes out in a quarter of a second.
- **Music or ambience.** In most places only one of them plays. While the music is on, there is no ambience. When the player turns the music off, the ambience takes its place (see [Ambience](#ambience)). In the vents and the archive both can play together.
- **The quiet places.** In the service room there is never music, only the ambience. In the archive only the song of the party plays, from the boombox (see [Songs](#songs)).
- **The vents mix the two.** In both vents the balance follows Daniel. At the end near the server hall there is only music. With each step away from it the music gets softer and the ambience louder, until only the ambience is left. On the way back it is the reverse. In the vent behind the party, the song of the party is still soft at the start and is gone before the hymn comes in.
- The music ducks only when Daniel recovers his Souls and in the transformation scene. It never ducks for a terminal or Nitro.

### Songs

| Song | Where | Tempo | Chords |
| --- | --- | --- | --- |
| Organ intro | story screen, back yard, the way to the disguised student, Reforge, after the horde, the end | 102 BPM | Em C G D Am Em B E |
| The hymn | from the reveal of the disguised student on, and in the horde | 132 BPM | Em F Em D C F B B, Am Em Am Em C D F B7 |
| Party song | the archive, from the boombox at the launch party | 108 BPM | C F C G C F Dm C, Am G F C Dm F G G |
| Boss music | the two boss fights | 148 BPM | Em F Em F C B Am B7 |

- **The organ intro.** An original church organ chorale, dark but hopeful. The last bar turns to E major. It has a pedal bass, a soft arpeggio, a tenor melody through a hall echo, and a bell on bars 1 and 5.
- **The hymn.** "Hacktoberfest of the Bots", an original choral battle hymn in the style of a Demon's Souls boss fight: dark, driving and easy to remember.
  - Low strings play sixteenths in a 3+3+2 grouping. Brass stabs in the first half become long chords in the second. A choir chants on every half bar over a low bowed bass.
  - One horn melody, the same on every loop. Timpani on beats 1 and 3, a roll into each half, and a bell and a crash on bars 1 and 9. It plays through a long hall echo.
  - From the organ, it never cuts in. It starts on the next bar line, with a timpani roll and a cymbal swell under the last organ bar. This happens at the reveal of the disguised student and after each later rest. Before the reveal, a terminal or a rest keeps the organ. After the horde, a rest also keeps the organ.
  - In Game+ and a speedrun there is no disguised student, so the first terminal starts it.
  - In the horde it starts again from the first bar.
- **The boss music.** An original piece with galloping low strings, a timpani on every beat, brass stabs, a choir and a low, menacing horn with a cello an octave under it. It cuts in when the boss arrives. The hymn comes back when the boss falls or Daniel dies.
- **The party song.** An original, cheerful island tune: a steel pan, a small guitar on the offbeats, a bouncing bass, a shaker and a wood block. It has played for years on an old boombox, so the tape is worn and the pitch drifts a little.
  - It starts as soon as Daniel steps out of the lift: soft and dull, from the left, long before he sees the party. With each step it gets louder and clearer, and it is the loudest at the boombox. This is the only song that a filter muffles, because it comes from a thing in the room.
  - The speakers of the boombox move with the beat. The music button also turns this song off.
- **Nitro layers.** The meter makes the music richer: a sparkle arpeggio at 25%, a soft choir at 50%, a low cello under the hymn at 75% and a soft timpani heartbeat at 100%. They go away when the meter empties.

### Ambience

"Only the machines": the sound of the game when the music button is off, and in the vents, the service room and the archive. It has the empty, lonely feel of a Demon's Souls level, in Silicon Valley: air, power and empty rooms, with no tune and no ghosts.

- It plays everywhere that the music would play, also on the story screen and in the boss fight. A press on the music button changes from one to the other with a short fade.
- It stops with the pause and with the sound button (M).
- Each place has its own quiet bed of air or hum, a few far sounds at random moments and its own echo. A change of place fades from one to the next.
- **The keyboards.** In the office, the number of keyboards always matches the number of agents at desks on the screen. Each one sounds from the side where its agent sits, and is softer the farther back the row is.
- **The belt.** The motor is a soft, steady hum and the rollers are a smooth hiss. They never pulse, because a pulse sounds like a train. In the service room, the flap of the hatch claps each time a package rides into the lift shaft. In the archive, the vortex takes each package with a soft whoosh of air that falls and fades away at the moment it falls in. It has no note and no gulp.
- **The vortex.** The crate "NODE MODULES" sounds like wind in deep space: three winds that whistle softly, rise, fall and circle at their own slow speeds, over a dim, floating pad on E and B with a long echo. It gets louder near the crate and comes from its side.
- **Echo and footsteps.** Only with the ambience, all sound effects echo in the size of the room, and Daniel's steps are heard. They sound different on stone, carpet, metal and rock.

| Place | Sounds |
| --- | --- |
| Back yard | night air, a power hum, a drip, a far train horn |
| Campus | night air, lawn sprinklers, a crow, a train horn down the valley |
| Office | air conditioning, a light that buzzes and stutters, the water cooler, and one keyboard for each agent at a desk on the screen |
| Server hall | fans, a rack that spins up, old disks, a dying battery that chirps |
| Low vent | thin air, metal that ticks, packages that somebody stacks far ahead, a hammer very far away |
| Service room | the motor and the rollers of the belt, packages that slide and drop, a drip, a shelf that creaks, a light that stutters |
| Archive | the belt, packages that slide, drop and stack up, creaking shelves, old disks, a light that stutters, the vortex, and the buzz of the neon sign near the left end |
| Underground forge | a low rumble, lava, a deep hammer, steam, drips |
| Quench hall | drips, water, steam |
| Mountain path | wind, a crow, lava, a hammer behind the rock |
| Data center | large fans, disks, a dying battery that chirps |
| Loft | a warm hum, disks, metal that ticks, a light that stutters |
| Attic and rooftop | wind and a crow, and on the roof cooling fans and a train horn |

### Sound rules

- **No sound may remind of a classic platformer jump or a coin.** No bright two-note blips and no pitched jumps.
- **Jumps** are quiet and the landing gives the feedback. Daniel's jump is a faint cloth whisper and he lands with a soft thud. The double jump is a whoosh of air and a stomp is a thud. Agents jump without a sound and land with a metal clank, only near Daniel. The cat hop is a soft patter.
- **The Soul pickup** is the signature sound: a soft, ghostly sigh that glides up into the note, with a gentle vibrato, and fades into the echo. Its pitch comes from the chord that plays, on the next 32nd note. A quick string of pickups climbs the chord and comes back down, never at the same moment.
- **Nitro** plays a short rising surge and a big drop at once, with the hit, on the chord that plays. Then a "turbo" layer joins the music for two bars: an arpeggio, an octave bass, a kick and a hi-hat.
- **The menus** use two classic 8-bit blips: one short beep when the title cursor moves, and three quick rising beeps when a button is chosen. Each button of the game has the second one. A locked upgrade is silent.
- **The heal** is a potion uncork (a click and a hollow "thwop"), three low gulps, and a soft organ chord on the first gulp.
- **A terminal** lights up with a soft thump and a low hum under a soft organ chord. It is small and never bigger than the music. A rest and a purchase play a short, soft two-note blip.
- **Agents** warn with a low, wobbly buzz before a lunge, and wake at their posts with a low rising hum.
- **The recovery** is a low boom under an organ chord, a climbing arpeggio, and a bell when the Souls hit Daniel.
- **Secrets.** A relic plays a soft organ chord and a low bell, and the Rubber Duck squeaks first. The second chance plays the squeak and the same sounds. Boxes tumble, thrown junk thuds, water splashes, tape rips, the vent booms softly under his hands and knees, glass shatters and an iron door creaks and clanks.
- **The launch party.** A soft hiss for "pss", a tick and a creak for the cord, and a rush of air with a dull thump for the cloth. The neon sign hums low, and ticks each time the loose R comes on. A mouse squeaks now and then.
- **Break it.** Each thing that breaks has two sounds, one for a hit and one for the break. Glass rings at a hit, then shatters with falling shards and a splash of water. Boxes thud and tumble. Metal clanks and tears off.
- **The loft.** The handle clanks and slips back with a dull note. The ladder rattles down and thumps. Patak's paw ticks on the glass, and the crab leaps out with a splash. The claws creak up, whistle down and slam. The valve squeaks at each heave, steam hisses, and the fan starts with a low rising hum and a rush of air.
- **The new enemies.** A Scraper hums when it wakes and buzzes down in a dive. A meltdown hisses up, then booms.
- **The place.** A quiet anvil clink that gets louder near the smiths, a sizzle in the lava, a stone thud on a slab, a click on each ladder rung, a creak and a clank for the trapdoor, and a strain on each tug at the plug. The eruption boom stays low in the mix. The glass door at the HQ entrance sighs softly for Daniel, and a crow gives two rough caws and a flap.

## Camera and look

### Camera

- Daniel moves freely in the middle of the screen. The camera moves only when he comes near an edge, at 32% and 68% of the width.
- In the scene with the disguised student, the camera slides to a fixed place that shows the HQ.
- There is no look-ahead. A turn never swings the camera.
- The camera locks to the arena while the fight lasts.

### Screen

- A 320×180 canvas, scaled up to fill the window at 16:9, with pixel scanlines and a vignette. The game must not look cheap.
- The edges fade into the dark page, with no hard border.
- The HUD and the menus are Vue on top of the canvas.

### Logo

"DANIEL'S SOULS" is a pixel serif logo in the style of the Dark Souls title: carved capitals that fade from cream to tan, a dark outline, an ember-red shadow and a warm orange glow. A thin line runs behind the middle of the letters, fades out past both ends and has a small star sparkle near each end. Embers rise around it.

### Floor impacts

- **A slam** first dents the floor: a dark crater with a glowing bottom that cools, a raised rim and cracks. It fades after a few seconds. Rubble flies up, bounces and lies on the floor.
- **A shockwave** is a rolling hump of rubble. Chips fly off its back and it leaves a short glowing crack. An enemy's has a pink edge, Daniel's a gold edge.
