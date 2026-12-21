# Dark George: the game

This file describes the game: what it is, how it plays, and the decisions the owner made.
Read it before you change the game. Update it when the owner decides something new about the game.

## Idea

Dark George is a soulslike parody in a short side-scrolling level. It has an 8-bit look and 8-bit sound.
George is a pop singer who lost his voice. It broke into gold "Voice" fragments, and the club took them all. The club's dead regulars rise as skeletons and carry the pieces, and the boss plays the solo with his stolen voice.
Chapter One is "Club Tropicana": a night club with a deck, a bar, a pool, a roof and a boss.
At the end, George leaves by the staff door with his voice back piece by piece, tries one note, and carries a great sword on his shoulder.
- **The game tells the story.** The start screen says that George lost his voice. When he wakes up, his bubble says "...?" and a toast says "Your voice is gone. Its pieces glow gold. Take them back." The first pickup says "A piece of your voice!". The boss toast says that it plays the solo with his stolen voice. The HUD labels the counter "Voice".
The tone is funny but the look is dark, like a soulslike game.

## Level

- One level, left to right: the deck, the bar, the pool, the roof, the boss arena and the staff door.
- The staff door opens only when George has beaten the skeleton horde, the Bone Choir.
- Signs teach each move where the player first needs it.
- Gaps and broken glass cost one heart and put George back on the last safe ground.
- Hidden Voice caches sit in hard places. The end screen counts how many the player found.
- **Cracked wall.** A bricked-up wall closes the way from the deck into the bar. Punch it down: it takes about two combos and shows more cracks with each hit. George says "Freedom!" when it falls. It stays broken after a death.
- **The pool.** The bar opens onto an open-air pool terrace under the night sky, like the pool in the "Club Tropicana" video. It works like the lava pits in Mario, but it is water.
  - Two stretches of water with a small tiled island in the middle. The island has a pink-and-white parasol.
  - Sunbathers float on inflatable lilos and an inflatable flamingo. One lies in the sun, one sips a cocktail, one reads a magazine and one snores. The floats are platforms: they drift left and right, bob, and sink a little under George. The riders flail when he lands on them.
  - Each gap opens and closes as the floats drift. At its best moment a plain jump crosses it. The double jump is not needed.
  - If George falls in, he splashes, loses one heart and goes back to the last safe ground. He says "Glug!" and the toast says "The drinks are free. The pool is not." 

## Controls

| Key | Action |
| --- | --- |
| A D / arrows | walk |
| Space / W / Z | jump |
| J / X | punch (three-hit combo). With the sword, it slashes. |
| K / Shift | dash. It goes through attacks. |
| F | Faith (the Encore super move) |
| Q | heal with a Faith cross |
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
- **Jukeboxes.** These are the checkpoints. Resting refills hearts and Faith crosses, brings the skeletons back, and opens the upgrade menu.
- **Faith crosses.** George has three heals: gold cross earrings, like his Faith-era look. The HUD shows them as three gold crosses. A heal takes time, and he can't move while he heals. A glowing gold cross floats over his head and light rises around him.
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

- **Skeleton.** An undead soldier in the style of Demon's Souls, drawn original: a bone-white skull and ribs with a dark outline, a tattered dark red rag, a rusty sword and a round wooden shield with an iron rim and boss. The arms are separate bones that move the sword and the shield.
  - It waits as a pile of bones with its skull, sword and shield on the floor. When George comes near, it rattles and rises out of the pile.
  - It patrols and turns at edges and walls. When it sees George, it follows him with the shield up and the sword ready.
  - **Shield.** While it walks or chases, the shield blocks punches from the front. George bounces back with a clank and sparks. Stomps, the sword, Faith and hits in the back always go through.
  - **Lunge.** Near George it raises the sword over its head, its eyes glow red and its bones rattle. Then it lunges forward and slashes, with a dark red arc. Only the slash hurts. A dash goes through it, and a jump goes over it.
  - After a lunge it drops the sword and shield low to recover. That is the time to hit it.
  - Three health. When it falls, it collapses in a clatter of bones.
- **The Careless Whisperer (boss).** A giant living golden saxophone, twice the size of George. Gates close around its arena. It says "I am the solo." Its eyes go red and it honks before every attack:
  - **Hop slam:** it hops at George and lands with shockwaves along the floor.
  - **Note volley:** it blows music notes from its bell. They arc at George and hurt on contact. At half health it blows five notes instead of three.
  - **Slide charge:** it slides across the arena and gets dizzy when it hits a wall.
  - At half health it attacks faster. George can punch it or stomp its head.
- **The Edge of Heaven.** When the boss dies, the sax melts into a great sword, like the swords in soulslike games. The gates stay closed.
  - The sword shoots up out of the boss, spins in the air, drifts toward the middle of the arena and plants itself blade-down in the floor.
  - It has a glow, a light pillar, sparkles and a white arrow that bounces over it.
  - George takes it when he walks into it. A Faith wave of holy light falls on him (the beam, the halo and the "A-men" jingle). He flashes white and his outfit changes to his late-era look. He says "Edge of Heaven!".
- **George with the sword.** His late-era look: short salt-and-pepper hair, a goatee, dark shades, a black suit, a dark red shirt and the gold cross earring.
  - He holds the sword like a knight: two hands on the grip in front of his waist, the blade up, and a wide stance when he stands still.
  - When he takes the sword, he raises it straight up over his head with a glint running up the blade. He does it again when the horde is gone.
  - At guard the blade breathes a little with his stance.
  - The punch button slashes. The combo is a downward slash, a rising slash and a big overhead cleave. The arms move the sword.
  - Each swing has three parts, like a real sword swing:
    - A wind-up: the sword goes back, and a glint flashes on the tip.
    - A fast strike: George steps into it and leans forward. A glowing crescent smear trails the blade, white at the edge.
    - A follow-through past the target, then a return to guard.
  - A hit stops time for a moment, shakes the screen, and leaves a white slash line and sparks on the enemy, with a steel "shing".
  - The cleave smashes into the floor in front of him. Sparks and dust fly, the screen shakes, and a gold shockwave runs along the floor and hits enemies.
  - The blade cuts thrown bones out of the air.
  - The sword reaches further and higher than a punch and does twice the damage. "I'm Your Man" makes it stronger too.
- **The Bone Choir.** A short time after George takes the sword, the dark music starts and skeletons climb in over both gates, already awake, each with a rattle.
  - Three waves: 7, 10 and 13 skeletons. Only 4, 5 and 6 are on the floor at the same time. They never stop the chase.
  - Horde skeletons are tougher: four health, a shorter wind-up before the lunge, and a faster lunge.
  - From further away they throw spinning bones in an arc. A bone hurts on contact and clacks on the floor. A dash goes through it, and the sword cuts it.
  - A skeleton never comes in at a gate when George stands near it.
  - The boss bar shows "The Bone Choir" and how many are left.
  - If George dies, the horde starts again from wave 1 when he comes back into the arena.
  - When the last one falls, George says "Freedom!" and raises the sword, the gates open and the staff door opens.

## Next chapter (not built yet)

- Do not build Chapter Two until the owner asks.

## Camera

- George moves freely in the middle of the screen.
- The camera only moves when he comes near the left or right edge (32% and 68% of the screen width).
- There is no look-ahead. A turn must never swing the camera.
- The camera locks to the arena while the gates are closed.

## Sound and music

- All sound is made in code with the 8-bit synth. Never use real songs or melodies.
- The level music is the most "George Michael" song possible: a late-80s solo-era pop groove. It must sound like his style but never copy a real song or melody.
  - E major at 100 BPM with a light shuffle. Main bars: E E A E C#m A B B. Intro and jukebox organ bars: E A E B.
  - A muted, slapback guitar strum in the jungle beat (the Bo Diddley clave), with a low tom on the same hits.
  - Handclaps and finger snaps on 2 and 4, a kick on 1 and 3, and a tambourine.
  - A rockabilly boogie bass on eighth notes.
  - One swaggering, original sax hook with blue notes. It is the main melody. Every fourth loop it has a harmony a fourth below.
  - Every third of four loops is a late-night sax breakdown: only snaps, a soft pad and a slow, sultry sax solo.
  - A gang "Hey!" shout ends every second loop.
- **The horde music** is dark and ominous, still in George Michael's style, and original:
  - C# minor at the same tempo: C#m C#m A A F#m F#m G#7 G#7.
  - A low church organ drone and a soft detuned choir on every bar, and a bell toll every four bars.
  - A half-time beat: a kick on 1, a ghost kick and a kick on the "and" of 3, and a big gated 80s clap on 3 with echo.
  - A pulsing octave bass in eighth notes and a tom fill at the end of each loop.
  - A mournful, original sax lament comes in halfway through the first loop. Every second loop it has a harmony.
  - When the horde is gone, the jukebox organ plays.
- The Faith flavour (a church organ with a pedal bass) stays in the intro and at the jukebox. The intro organ stops halfway through its last bar before the groove comes in.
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

- George speaks in very short bubbles of 1 to 3 words, so they are easy to read in play. The lines are his signature words and song titles, like an ad-lib, for example "Wham!", "Jitterbug!", "Go-go!", "Faith, baby!" and "Choose life!".
- He says a catchphrase on the first pickup of a string of Voice, and on every third pickup after that. He never says the same line twice in a row.
- "Gotta have faith!" is kept for the Faith super move.
- Other lines: "...?" when he wakes up with no voice, "Heal the pain!" when he heals, "Careless no more!" when he gets his dropped Voice back, "Glug!" when he falls in the pool, "Edge of Heaven!" when he takes the sword, and "Freedom!" when the horde is gone.

## Owner decisions

Add new decisions here, with the date.

- 2026-12-21: The camera uses a dead zone, not a look-ahead. Only the character moves until he comes near an edge.
- 2026-12-21: The game fills the window and must not look cheap.
- 2026-12-21: The title logo is a pixel version of a soulslike title.
- 2026-12-21: The S + punch stomp is gone. Stomps work like in Mario: land on a head and bounce.
- 2026-12-21: The music has the vibe of "Faith" (organ intro, Bo Diddley strum, claps, slapback) without copying it.
- 2026-12-21: The Voice pickup sound must be memorable and easy to tell apart, like the Mario coin sound, but sung, not a coin.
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
