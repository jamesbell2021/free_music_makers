// Records the Astro Theremin short. A scripted "finger" plays the instrument with
// synthetic touch events, and the sound comes from the theremin's own tape
// recorder (it captures the live output), so picture and sound are the same performance.
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, COMP = 'file://' + DIR + '/composer.html', TOOL = 'file:///home/user/free_music_makers/';
const key = 'theremin', spec = JSON.parse(fs.readFileSync(DIR + '/specs.json'))[key];
const OUT = DIR + '/' + key; fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)), enc = encodeURIComponent;
const X = m => (m - 48) / 36;   // midi note -> position across the play field (Middle range, C3..C6)

// Runs inside the tool: moves fingers along keyframed paths and presses buttons on cue.
const PERFORM = plan => new Promise(res => {
  const t0 = performance.now(), pad = document.getElementById('pad');
  const send = (type, id, x, y) => { const r = pad.getBoundingClientRect();
    pad.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true, cancelable: true })); };
  const fingers = plan.fingers.map(f => Object.assign({ down: false, done: false }, f));
  const acts = plan.actions.slice().sort((a, b) => a.t - b.t);
  (function tick() {
    const t = (performance.now() - t0) / 1000;
    while (acts.length && acts[0].t <= t) { const a = acts.shift();
      if (a.voice != null) document.querySelectorAll('#voices button')[a.voice].click();
      if (a.click) document.querySelector(a.click).click(); }
    for (const f of fingers) { const p = f.pts; if (f.done || t < p[0][0]) continue;
      const last = p[p.length - 1];
      if (t >= last[0]) { if (f.down) send('pointerup', f.id, last[1], last[2]); f.done = true; continue; }
      let i = 0; while (p[i + 1][0] <= t) i++;
      const a = p[i], b = p[i + 1], u = (t - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u);   // ease in and out, like a real hand
      const x = a[1] + (b[1] - a[1]) * e, y = a[2] + (b[2] - a[2]) * e;
      if (!f.down) { send('pointerdown', f.id, x, y); f.down = true; } else send('pointermove', f.id, x, y);
    }
    if (t < plan.dur) requestAnimationFrame(tick); else res();
  })();
});
const TAKE_B64 = async () => { const blob = encodeWav(takes[0], false), u = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); };

const MAIN = { dur: 10.35,
  actions: [
    { t: .1, click: '#recBtn' },
    { t: 3.5, voice: 1 }, { t: 5.5, voice: 3 },
    { t: 7.2, voice: 0 }, { t: 7.25, click: '#autoBtn' },
    { t: 9.75, click: '#autoBtn' }, { t: 10.2, click: '#recBtn' } ],
  fingers: [
    // 1. a spooky tune on the THEREMIN voice: G4, C5, Eb5, D5, C5, G4
    { id: 21, pts: [[.3, X(67), .55], [.6, X(67), .2], [.9, X(67), .2], [1.15, X(72), .18], [1.5, X(72), .18], [1.75, X(75), .15], [2.1, X(75), .15], [2.3, X(74), .18], [2.55, X(72), .2], [2.9, X(72), .22], [3.2, X(67), .3], [3.4, X(67), .7]] },
    // 2. SAUCER: a slow rise and fall
    { id: 22, pts: [[3.7, .3, .3], [4.6, .78, .15], [5.25, .45, .3], [5.4, .45, .6]] },
    // 3. MONSTER: growl down low
    { id: 23, pts: [[5.7, .4, .2], [6.5, .1, .15], [7.0, .32, .25], [7.1, .32, .6]] },
    // 4 + 5. a two-finger chord over the self-playing circuit
    { id: 24, pts: [[7.45, X(60), .35], [8.3, X(60), .3], [8.7, X(63), .28], [9.5, X(63), .3], [9.7, X(63), .7]] },
    { id: 25, pts: [[7.55, X(67), .35], [8.3, X(67), .3], [8.7, X(70), .28], [9.5, X(70), .3], [9.7, X(70), .7]] } ] };
const CAPS = [[3.5, 'SAUCER', 'A flying saucer whirr'], [5.5, 'MONSTER', 'Something is out there...'], [7.2, 'CIRCUIT', 'It even plays itself'], [9.0, 'RECORD IT', 'Export the WAV for your game']];
const HOOK = { dur: 1.7, actions: [{ t: .05, voice: 0 }, { t: .1, click: '#recBtn' }, { t: 1.6, click: '#recBtn' }],
  fingers: [{ id: 31, pts: [[.2, X(55), .5], [.5, X(60), .2], [1.2, X(79), .15], [1.45, X(79), .7]] }] };
const END = { dur: 2.5, actions: [{ t: .05, voice: 1 }, { t: .1, click: '#recBtn' }, { t: 2.4, click: '#recBtn' }],
  fingers: [{ id: 32, pts: [[.2, X(76), .2], [1.3, X(55), .2], [1.9, X(60), .25], [2.2, X(60), .8]] }] };

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), meta = { audio: [] };
  const newCtx = () => b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + '/raw', size: { width: 1080, height: 1920 } } });
  async function finish(ctx, p, name) { const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), `${OUT}/${name}.webm`); }
  {
    const T = spec.tool, ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`${COMP}?c=${enc(spec.color)}&n=${enc(T.n)}&t=${enc(T.t)}&s=${enc(T.s)}&src=${enc(TOOL + T.slug + '/index.html')}`);
    await p.evaluate(() => document.fonts.ready); await wait(1500);
    const fr = p.frames().find(x => x !== p.mainFrame());
    await fr.evaluate(() => { Object.assign(S, { snap: true, hold: false, range: 1, root: 0, scale: 0, voice: 0, vib: .6, glide: .35, echo: .45, space: .5, tone: .8, level: .85 });
      document.getElementById('optTrim').checked = false; ensureAudio(); A.voices.forEach(v => v.setVoice(VOICES[0])); applyFx();
      renderVoices(); renderToggles(); drawBackdrop(); document.getElementById('hint').classList.add('gone'); takes = []; renderTakes(); });
    await wait(500);
    const save = async name => fs.writeFileSync(`${OUT}/${name}.wav`, Buffer.from(await fr.evaluate(TAKE_B64), 'base64'));
    // sound for the hook card (performed before the part of the video we keep)
    await fr.evaluate(PERFORM, HOOK); await wait(300); await save('hook');
    await fr.evaluate(() => { takes = []; renderTakes(); renderTransport(); document.querySelectorAll('#voices button')[0].click(); }); await wait(900);
    // the main performance
    const start = (Date.now() - t0) / 1000; meta.toolStart = start - .1;
    const timers = CAPS.map(([at, t, s]) => setTimeout(() => p.evaluate(([t, s]) => setCap(t, s), [t, s]).catch(() => {}), at * 1000));
    await fr.evaluate(PERFORM, MAIN); await wait(350); timers.forEach(clearTimeout); await save('main');
    meta.audio.push({ file: 'main.wav', seg: 'tool', at: .1 + MAIN.actions[0].t, vol: 1.6 });
    await wait(spec.tool.dur * 1000 - MAIN.dur * 1000);
    // sound for the end card
    await fr.evaluate(PERFORM, END); await wait(300); await save('end');
    meta.audio.push({ file: 'hook.wav', seg: 'hook', at: .05, vol: 1.6 }, { file: 'end.wav', seg: 'end', at: .05, vol: 1.6 });
    await finish(ctx, p, 'tool');
  }
  for (const [name, url, dur] of [
    ['hook', `${COMP}?mode=hook&c=${enc(spec.color)}&n=${enc(spec.hook.n)}&h=${enc(spec.hook.h)}&p=${enc(spec.hook.p)}`, spec.hook.dur],
    ['end', `${COMP}?mode=end&c=${enc(spec.color)}&h=${enc(spec.end.h)}`, spec.end.dur]]) {
    const ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    await p.goto(url); const loaded = (Date.now() - t0) / 1000; await p.evaluate(() => document.fonts.ready);
    await wait((dur + .8) * 1000); meta[name + 'Start'] = Math.max(0, loaded - .05); await finish(ctx, p, name);
  }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta, null, 1)); console.log('theremin recorded'); await b.close();
})();
