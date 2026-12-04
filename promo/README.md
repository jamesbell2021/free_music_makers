# TikTok reel

`free-music-makers-reel.mp4`: 27 seconds, 1080x1920 (9:16), 30 fps, H.264 + AAC,
loudness normalised to -14 LUFS (the level TikTok, Reels and Shorts aim for).

Title card, then each tool playing its own demo (Bit Pocket, Jingle Bits, Grave
Bits with a jump scare), then an end card with the link. Captions sit in the top
third so TikTok's buttons and caption text don't cover them.

## Remaking it

Everything in `source/` runs from this repo's folder layout (paths assume
`/home/user/free_music_makers`; edit `TOOL` in `record.js` if yours differs):

1. `node record.js` records the five clips with Playwright, scaled to 1080x1920
   with CSS zoom, and renders each demo's audio offline with the tool's own engine.
2. `node bed.js` and `node bed2.js` render the music under the title and end cards.
   The title bed starts two bars early, so beat one still lands on the PLAY press.
3. `python3 cut.py` trims, joins and mixes everything with ffmpeg.

Captions are in `record.js` (the `t=` and `s=` parts of each tool's URL) and the
cards are in `composer.html`.

## Follow-up shorts (15 s each)

`tiktok-2-grave-bits.mp4`, `tiktok-3-bit-pocket-sfx.mp4`, `tiktok-4-jingle-bits.mp4`: a hook card, the tool in action, an end card. Made by `source/shorts/`: each short is described in `specs.json` (captions, hook text, timed button presses), `node make_short.js KEY` records it and renders its sounds, `python3 cut_short.py KEY` cuts and mixes it.

`tiktok-5-astro-theremin.mp4` is made by `node make_theremin.js` then `python3 cut_short.py theremin`: a scripted finger plays the theremin with synthetic touch events, and the sound is taken from the theremin's own tape recorder.

`tiktok-6-spriteforge.mp4` (27 s) promotes SpriteForge, which lives in the gamesdevni-site repo. Made by `source/sprite/`: `node record.js` records a scripted finger using the tool at 1080x1920 (the page is zoomed to fill the screen, with its canvases told the real pixel ratio), `node cards.js` makes the hook and end cards, `python3 music.py 27.01 bed.wav` renders the chiptune bed, `python3 cut.py` speeds up the scrolling and joins everything (`segs.json` lists the cut times), then the bed is mixed in with `ffmpeg -i video_only.mp4 -i bed.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k -shortest final.mp4`. Re-recorded on 4 December 2026 with the Animator 2 sprites (clean legs, no dropped frames); `segs.json` has the cut times for that recording, so re-derive them from the `marks.json` that `record.js` writes if the tool's timing changes.

`tiktok-7-pipe-rig.mp4` (18 s) promotes Pipe Rig. Made by `node make_pipe.js` then `python3 cut_short.py pipe` in `source/shorts/` (the `pipe` entry in `specs.json`). A scripted finger taps pads, loads grooves and turns the knobs with synthetic touch events, and the sound is copied from whatever the rig sends to the speakers, so picture and sound are one performance.

`tiktok-8-sugar-spell.mp4` (27 s) promotes Claire's Sugar Spell (in the gamesdevni-site repo). Made by `node make_sugar.js` then `python3 cut_short.py sugar` in `source/shorts/` (the `sugar` entry in `specs.json`). A scripted finger plays the real game by tapping its on-screen keyboard, and the music and sound effects are copied from what the game sends to the speakers. The game is recorded at 810x1440 because its glowing canvases are too heavy to draw smoothly at full video size, then scaled up to 1080x1920 and cut at 25 fps (`fps` in the spec) to match the recorder. The end card's text and link come from the `e` and `u` options of `composer.html`.
