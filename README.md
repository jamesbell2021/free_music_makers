# Free Music Makers · 3BL_Indie

Free 8-bit music and sound effect makers that run in your browser, made for
students and anyone building their own games.
**Start here:** https://jamesbell2021.github.io/free_music_makers/

| Tool | Folder | What it's for |
|---|---|---|
| Bit Pocket | `bit-pocket/` | Chiptune music for any game |
| Jingle Bits | `jingle-bits/` | Christmas music and platformer sound effects |
| Grave Bits | `grave-bits/` | Horror music and scary sound effects |
| Astro Theremin | `astro-theremin/` | Eerie sci-fi tones, saucers and alien ambiences, played by touch |
| Buzz Box | `buzz-box/` | A 1970s pen organ: buzzy tunes, drawn melodies and warped-tape sounds |
| Chroma Sampler | `chroma-sampler/` | Record or load sounds, play them on 16 pads, change your voice, export WAVs |
| Pipe Rig | `pipe-rig/` | A techno drum machine played on plastic pipes, oil drums and scrap |
| Neon Keys | `synth-80s/` | An 80s synth with auto assist (key lights, one-finger chords, auto band), songs that light up the keys, and MIDI import |

Each tool is one self-contained `index.html` with no libraries. Copy the folder
anywhere, or open the file straight from your computer, and it works.

Made by [3BL_Indie](https://jamesbell2021.github.io/gamesdevni-site/), a dad and
twin sons making games in County Down. Forged in Formation is coming to Steam.

---

# Bit Pocket · Chiptune Sequencer

A pocket-sized, phone-first step sequencer for writing **original 8-bit music for
student games**. It runs in any modern browser with nothing to install. Tunes save
in the browser, and finished music exports as a **WAV that loops cleanly** in Godot
or Unreal.

**Play it:** https://jamesbell2021.github.io/free_music_makers/bit-pocket/

## What it does

| Feature | Details |
|---|---|
| 4 chip channels | Pulse 1 (lead), Pulse 2 (harmony), Triangle (bass), Noise (drums). Each channel plays one note at a time, as real sound chips did. |
| 16-step pads | Tap to place notes. Tap a lit pad to select it, then play a key to change its note. Long-press to select without changing anything. |
| Sound knobs | VOL, TONE (pulse width or bass wave), DECAY, GATE, plus BPM and SWING. |
| SFX Workshop | 12 arcade starting sounds (Jump, Coin, Laser, Explosion, Hit, Hurt, Power Up, Pickup, Menu Blip, Game Over, Teleport, Alarm), 12 sliders, plus Mutate, Random and Undo. Exports mono 44.1 kHz WAVs. |
| Step effects | Major and minor chord arpeggios, vibrato, glide, pitch drop, octave flicker, 4x roll. |
| Drum kit | Kick, snare, clap, hats, crash, toms, plus arcade sounds: laser, coin, power-up, boom. |
| Live recording | REC + PLAY records what you tap, quantised to 16ths. REC while stopped types notes in one step at a time. |
| Patterns & song | 16 patterns, copy/paste, and a song chain of up to 128 bars. |
| Key & scale lock | Pick a key and lock the keyboard so every note fits. DICE fills a track with a random in-key idea to edit. |
| Live FX | Hold CRUSH, FILTER or REPEAT while performing. These are live only and are not exported. |
| Saving | Autosaves, keeps a named library in the browser, and backs up or opens `.bitpocket.json` files for moving between school PCs. |
| WAV export | Song or pattern, 1 to 8 repeats, 44.1 kHz/16-bit down to 22 kHz/8-bit. **Seamless loop** renders the tune twice and keeps the second pass, so echoes from the end wrap into the start. Mute tracks to export stems. |

## Using the WAV in an engine

- **Godot 4:** select the WAV, then in the Import dock set *Loop Mode* to *Forward* and click *Reimport*. Play it with an `AudioStreamPlayer`.
- **Unreal:** open the Sound Wave and tick *Looping*.

## Teaching notes

- The four-channel limit is deliberate. Students have to think in lead, harmony,
  bass and drums the way NES-era composers did, and they learn why arpeggios
  were used to fake chords.
- Ask students to export stems (mute all but one track) and evidence each
  channel's role in their audio documentation.
- Everything is original: the synth engine, the drum kit and the demo tune were
  all made for this tool. Student tunes are their own work.

## Tech

One self-contained `index.html` using the Web Audio API with no libraries.
Live playback and WAV export share one `Engine` class (the export uses an
`OfflineAudioContext`), so the exported file matches what students hear.
Notes are scheduled with a look-ahead clock so timing stays tight on phones.

---

# Jingle Bits · Xmas Sound Workshop (`xmas/`)

A Christmas edition of Bit Pocket for **8-bit Christmas platformers**. It has the same
sequencer and LCD screen, plus:

| Extra | Details |
|---|---|
| SFX Workshop | 10 starting sounds (Jump, Present, Snowball, Stomp, Hurt, Magic, Bell, Ho Ho Ho, Freeze, Extra Life). 12 sliders, plus Mutate, Random and Undo. Exports mono 44.1 kHz WAVs for Godot's AudioStreamPlayer2D. |
| Christmas kit | Sleigh-bell jingle, church bell and reindeer hoof, plus Jump, Present, Snowball and Magic as drum pads you can sequence. |
| Bell tone | Pulse channels gain a glockenspiel-style BELL wave. With ARP+ it makes sparkly chords. |
| Demo | The chorus of *Jingle Bells* (1857, public domain), arranged for four chip channels as a 16-bar seamless loop. |
| Look | Candy-cane handheld, frost, holly, candy and night LCD colours, a dancing snowman and snowfall. |

**Play it:** https://jamesbell2021.github.io/free_music_makers/jingle-bits/

Tunes save separately from Bit Pocket (`.jinglebits.json`), because the two drum kits differ.

**Copyright note for students:** traditional carols are public domain and safe to
arrange. Modern Christmas pop songs are not.

---

# Grave Bits · 8-bit Horror Sound Lab (`grave-bits/`)

The horror edition, for creepy and scary games. **Play it:** https://jamesbell2021.github.io/free_music_makers/grave-bits/

| Extra | Details |
|---|---|
| Horror kit | Heartbeat (lub-dub), snare, hat, door creak, drip, church toll, chains, thunder, scream, growl, whisper and static. |
| Unsettling harmony | Phrygian, Locrian, diminished and whole-tone scales; a diminished-chord arpeggio (ARP°); a WARBLE tone whose pitch drifts like an old tape. |
| SFX Workshop | 12 horror starting sounds (Scream, Ghost, Heartbeat, Door Creak, Footstep, Jump Scare, Drone, Glitch, Growl, Drip, Door Slam, Whisper). |
| Demo | "The Cellar", an original 4-bar loop in D Phrygian at 84 BPM. |
| Look | Charred handheld, sickly-green, blood, bone and void LCD colours, a floating ghost, a flickering screen and drifting fog. |

Tunes save separately (`.gravebits.json`) because the drum kit is different.

---

# Astro Theremin · Electronic Tone Generator (`astro-theremin/`)

A touch theremin in the style of 1950s science-fiction films. **Play it:** https://jamesbell2021.github.io/free_music_makers/astro-theremin/

| Feature | Details |
|---|---|
| Play field | Slide left and right for pitch (three octaves), up and down for volume. Two or three fingers play chords. |
| Voices | THEREMIN (singing), SAUCER (whirring), TONALITY (ring-modulated bell clangs), MONSTER (low growl). |
| Controls | WOBBLE (vibrato), GLIDE, ECHO (tape echo), SPACE (reverb), TONE, LEVEL. |
| SNAP | Locks pitch to a key and scale, with a guide line for every note. Off gives true theremin swoops. |
| HOLD | Keeps a note droning after you lift off. |
| TILT | Play by tilting the phone: left and right for pitch, forward and back for volume. |
| CIRCUIT | The machine improvises by itself, for instant alien ambience. |
| Tape recorder | Records exactly what you hear (stereo, up to 2 minutes), trims silence, overdubs onto the last take, keeps the last 6 takes in the browser. |
| WAV export | 16-bit stereo. **Loop-ready** blends the end into the start so ambiences loop with no click. |

The help panel has recipes for game sounds (flying saucer, alien planet ambience,
teleport, monster) and a short history of the theremin and 1950s electronic film scores.

---

# Buzz Box · Pocket Pen Organ (`buzz-box/`)

A 1970s-style pocket organ played with your finger as the pen. **Play it:** https://jamesbell2021.github.io/free_music_makers/buzz-box/

| Feature | Details |
|---|---|
| Pen keyboard | A chrome strip of 20 keys (naturals below, sharps above), one note at a time. Slide along it; slide up a key for wah. Three octaves on the OCTAVE knob. |
| Voices | BUZZ (square), REED (nasal pulse), FUZZ (distorted saw), ALIEN (bubbling pitch). VIBRATO and DUET (adds a fifth) switches. |
| Magic Paper | Draw a line on squared paper and it loops as a two-bar tune: height is pitch, left to right is time, gaps are rests. Always in key (A minor pentatonic). SURPRISE draws one for you. |
| Rhythm box | ROCK, DISCO, BOSSA and WALTZ at 70 to 180 BPM, in time with Magic Paper and the echo. |
| Tape recorder | Records exactly what you hear (stereo, up to 2 minutes), trims silence, overdubs, keeps the last 6 tapes in the browser. |
| Tape tricks | SLUG (half speed, an octave down), CHIPMUNK (double speed) and BACKWARDS, on playback and baked into the exported WAV. |
| WAV export | 16-bit stereo, with an optional loop-ready crossfade. |

It is an original design in the spirit of 1970s stylus organs, not a copy of any product.

---

# Chroma Sampler · Pocket Sampler & Voice Changer (`chroma-sampler/`)

A 16-pad sampler with a voice changer, in the same LCD style as the other makers. **Play it:** https://jamesbell2021.github.io/free_music_makers/chroma-sampler/

| Feature | Details |
|---|---|
| 16 pads | 16 built-in sounds made in code (kick, snare, hats, bass, synth, vocal chops, laser, horn). One sound per pad at a time, like a real sampler. |
| Record and load | Record your voice (6 seconds, dead air trimmed for you) or load WAV and MP3 files (up to 12 seconds). Drag across the screen to trim. LOOP, REVERSE and NORMALISE per pad. |
| Voice effects | CHIPMUNK, MONSTER, ROBOT, 8-BIT, ALIEN, STUTTER, RADIO and WOBBLE, plus pitch, filter, crush and space (echo and reverb) knobs. |
| Live voice | Runs the microphone through the same effects, including a pitch shifter. Use headphones. |
| Modes | PADS, NOTES (play a pad as a keyboard) and STEPS (a 16-step pattern per pad), with tempo and swing. |
| Saving | Autosaves everything, including your recordings, and keeps named kits in the browser. |
| Export | One pad, a pattern loop (1, 2 or 4 bars, seamless if you like), or all pads as a zip of WAVs. The effects are baked in. |
| Case and screen | Four case colours and the four LCD colours. |

The effects chain is built once and used both live and by the WAV renderer, so exports sound like the pads.
Microphone features need the web page itself (Safari or Chrome), not a preview window or another app's browser.

---

# Pipe Rig · Plastic-Pipe Techno Drum Machine (`pipe-rig/`)

**Play it:** https://jamesbell2021.github.io/free_music_makers/pipe-rig/

| Feature | Details |
|---|---|
| 16 pads | Four melodic PVC pipes tuned to F Phrygian, four bass tubes, oil-drum kick, bucket snare, open and closed pneumatic hats (the closed hat cuts the open one off), scaffold clang, rim click, bottle-cap shaker and spring coil. Every sound is made in code. |
| Striker | FOAM PAD, FLIP-FLOP or HARD STICK change the slap, the pitch drop and the decay of every hit. |
| FX rack | Cutoff and resonance (acid filter), drive, dub echo (synced to the tempo), tunnel reverb and master volume. |
| Sequencer | 16 tracks by 16 steps, mute, solo and volume per track, tempo, swing, overdub recording and three quick grooves. |
| Screen | The LCD hangs sixteen pipes from the top; each one shakes and fills when hit, with a bucket-head drummer and a level meter. |
| Saving | Autosave, named patterns in the browser, and backup files. It also opens the older PIPE-909 project files. |
| Export | A loop of 1, 2 or 4 bars (seamless if you like), the selected pad, or all pads as a zip of WAVs. |

The effects chain is built once and used both live and by the WAV renderer, so exports sound like the pads.

---

# Neon Keys · 80s Synth with Lights (`synth-80s/`)

A phone-first 80s synthwave keyboard in a dark red neon, VHS look. It installs to the iPhone Home Screen (Share, then Add to Home Screen),
works offline, and plays even with the silent switch on.

- **Sounds:** synth lead, brass stab, dark pad, sub bass, glass bell and arp pluck, with cutoff, resonance, attack, release, chorus, echo and reverb.
- **Auto assist:** pick a key and scale and the keys show a gold home note and dots on the notes that fit. SNAP TO KEY moves a wrong note to the nearest right one.
  ONE-FINGER CHORDS play a triad or 7th chord from one key. The BAND button runs drums, bass, pad and an arpeggio in the key, and the keys glow for the best notes over the current chord.
- **Arpeggiator and HOLD:** up, down, up and down, random or as played, in 1/16, 1/8 or 1/4 notes over 1 to 3 octaves.
- **Songs:** WATCH plays a song while notes fall onto the keys and the keys light up. LEARN waits for you to press each red key. Speed 50 to 125%.
  Built in are five originals in an 80s style and four public-domain tunes. Add more in `SONGS_SRC` (the format is explained above it).
- **LOAD MIDI FILE:** any `.mid` file lights up the keys the same way. The last three loaded songs are remembered on the phone.
- **REC:** tapes everything you hear (keys, band, songs, echo) and saves a 16-bit stereo WAV, up to 5 minutes. Silence before the first note is cut and the level is brought up to just under full.
  On a phone it opens the share sheet (Save to Files); on a computer it downloads. The WAV button reopens the last take until the app is closed.
- **No chart songs are included.** A song is copyrighted even when the app is free and not for sale, so only add music you wrote or that is in the public domain.
- **After editing:** phones pick up a new `index.html` by themselves. If you change a font or icon, raise the number in `CACHE` in `sw.js`.
