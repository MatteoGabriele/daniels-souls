# Dark George: the game

This file describes the game: what it is, how it plays, and the decisions the owner made.
Read it before you change the game. Update it when the owner decides something new about the game.

## Idea

Dark George is a soulslike parody in a short side-scrolling level. It has an 8-bit look and 8-bit sound.
George is a pop singer who lost his voice. Each piece of his voice is a gold "Voice" fragment.
Chapter One is "Club Tropicana": a night club with a deck, a bar, a roof and a boss.
At the end, George leaves by the staff door with one piece of his voice back.
The tone is funny but the look is dark, like a soulslike game.

## Level

- One level, left to right: the deck, the bar, the roof, the Bouncer's arena and the staff door.
- Signs teach each move where the player first needs it.
- Gaps and broken glass cost one heart and put George back on the last safe ground.
- Hidden Voice caches sit in hard places. The end screen counts how many the player found.

## Controls

| Key | Action |
| --- | --- |
| A D / arrows | walk |
| Space / W / Z | jump |
| J / X | punch (three-hit combo) |
| K / Shift | dash. It goes through attacks. |
| F | Faith (the Encore super move) |
| Q | heal with a mixtape |
| E | rest at a jukebox, open the door |
| M | sound on or off |

Touch devices show buttons below the screen. A click or tap on the screen punches towards that side.

## Mechanics

- **Hearts.** George starts with five hearts.
- **Punch.** Press punch again during a punch to chain a combo. The third hit is a hook that does more damage and knockback.
- **Head stomp.** George lands on an enemy's head to hurt it, like in Mario. He bounces up a little. Hold jump to bounce higher. A stomp resets the double jump and the air dash. There is no stomp button.
- **Dash.** A short burst with no damage. George can dash once in the air.
- **Voice.** Defeated skeletons leave smoke. Voice fragments fall out of the smoke. Voice is the currency.
- **Death.** George drops all his Voice where he fell. Reach the spot to get it back. If he dies again first, it is lost forever. Enemies come back.
- **Jukeboxes.** These are the checkpoints. Resting refills hearts and mixtapes, brings the skeletons back, and opens the upgrade menu.
- **Mixtapes.** George has three heals. A heal takes time, and he can't move while he heals.
- **Encore and Faith.** Each Voice fragment fills the Encore meter. When it is full, F releases Faith, the super move:
  - A beam of holy light falls from the sky onto George. A halo appears over his head. Light rays turn around him, a gold ring grows out and hits every enemy near him, and feathers drift down.
  - George says "Gotta have faith!". The music ducks while the Faith jingle plays.
  - The jingle is four original notes in the rhythm of "got-ta have FAITH" over a harp sweep, then a church "A-men" (organ IV to I chord) with a soft choir. It must never copy the real melody.
- **Upgrades.** Spend Voice at a jukebox. The upgrades are named after songs:
  - I'm Your Man: harder punches.
  - Heal the Pain: one more heart.
  - Praying for Time: the Encore meter fills faster.
  - Fastlove: level 1 adds a double jump, level 2 adds speed.

## Enemies

- **Skeleton.** Walks, then chases George. Its eyes go red before it lunges, and it hurts only during the lunge. Three health.
- **The Bouncer (boss).** Gates close around his arena. He slams the floor and sends shockwaves along it. He charges and gets stunned when he hits a wall. At half health he attacks faster.

## Camera

- George moves freely in the middle of the screen.
- The camera only moves when he comes near the left or right edge (32% and 68% of the screen width).
- There is no look-ahead. A turn must never swing the camera.
- The camera locks to the arena while the gates are closed.

## Sound and music

- All sound is made in code with the 8-bit synth. Never use real songs or melodies.
- The music must have the vibe of a late-80s gospel-rockabilly pop hit, so the player thinks "oh, I see what you did". It must never copy that song's melody, lyrics or chord sequence. The vibe comes from parts no one owns:
  - A church organ intro with a pedal bass. In the last intro bar the organ stops halfway, two claps play, and then the guitar comes in.
  - A Bo Diddley beat (16th steps 0, 3, 6, 10, 12) played as loud acoustic-style strums with slapback echo. Muted chops fill the steps between, with downstrokes and upstrokes.
  - Floor toms on the beat pattern, handclaps on 2 and 4, a 16th-note shaker and a short bass on the beat pattern.
  - B major at 96 BPM with almost no swing. Main bars: B B A B E E B F#. Intro and jukebox organ: B G#m E F#.
  - An original pentatonic lead with slapback echo, on every second loop.
  - Every fourth loop is an organ and clap break.
- The Voice pickup sound is the game's signature sound, like the coin sound in Mario, but it is not a coin:
  - It is George singing: a short thin "bip", then a jump of an octave to a held "AAH". The held note scoops up into pitch and has an 8-bit vibrato.
  - The pitch comes from the chord that is playing, and the sound waits for the next 32nd note of the music, so the wait is very short.
  - A quick string of pickups climbs the chord, then comes back down. The notes never play at the same moment.
- More Voice makes the music richer. The Encore level adds layers:
  - 25%: a high sparkle arpeggio.
  - 50%: a soft choir pad.
  - 75%: the lead melody plays on every loop.
  - 100%: an octave bass.
  - The layers go away when Encore resets, after Faith or a death.

## Look

- 320×180 pixel canvas, scaled up to fill the window at 16:9, with black bars where needed.
- Pixel scanlines and a vignette sit on top of the canvas.
- The HUD and menus are Vue on top of the canvas. The music, sound and full-screen toggles sit small in the bottom-right corner.
- The title "DARK GEORGE" is a pixel serif logo in the style of a soulslike title: bone-coloured letters, a dark outline, an ember-red shadow, a long tapered line under the letters and rising embers.
- Speech bubbles have no text shadow.

## George's lines

- George speaks in short bubbles of 3 to 4 words. The lines are funny, excited riffs on the titles of his classics, for example "I'm your man!", "Careless? Me? Never!" and "Wake me up!".
- He says a catchphrase on the first pickup of a string of Voice, and on every third pickup after that. He never says the same line twice in a row.
- "Gotta have faith!" is kept for the Faith super move.
- Other lines: "Heal the pain!" when he heals, and "Careless no more!" when he gets his dropped Voice back.

## Owner decisions

Add new decisions here, with the date.

- 2026-12-21: The camera uses a dead zone, not a look-ahead. Only the character moves until he comes near an edge.
- 2026-12-21: The game fills the window and must not look cheap.
- 2026-12-21: The title logo is a pixel version of a soulslike title.
- 2026-12-21: The S + punch stomp is gone. Stomps work like in Mario: land on a head and bounce.
- 2026-12-21: The music has the vibe of "Faith" (organ intro, Bo Diddley strum, claps, slapback) without copying it.
- 2026-12-21: The Voice pickup sound must be memorable and easy to tell apart, like the Mario coin sound, but sung, not a coin.
- 2026-12-21: George's lines are short (3 to 4 words), funny riffs on his classics' titles.
- 2026-12-21: The super move is "Faith", not "Freedom". It looks holy and plays a short "gotta have faith" jingle that is original. The Faith upgrade is renamed "Praying for Time".
- 2026-12-21: Voice pickup sounds follow the music, sound good when many happen together, and more Voice makes the music richer.
