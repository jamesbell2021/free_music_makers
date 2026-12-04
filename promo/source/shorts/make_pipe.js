// Records the Pipe Rig short. A scripted "finger" taps the pads, loads grooves and turns knobs with
// synthetic touch events, and the sound is taken from the rig's own audio output (a tee on whatever it
// connects to the speakers), so picture and sound are the same performance.
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, COMP = 'file://' + DIR + '/composer.html', TOOL = 'file:///home/user/free_music_makers/';
const key = 'pipe', spec = JSON.parse(fs.readFileSync(DIR + '/specs.json'))[key];
const OUT = DIR + '/' + key; fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)), enc = encodeURIComponent;

// Runs in every frame before the page: copy everything sent to the speakers into a recorder.
const TEE = () => {
  const oc = AudioNode.prototype.connect, R = window.__rec = { chunks: [], sr: 44100 };
  AudioNode.prototype.connect = function (d, ...r) {
    const res = oc.call(this, d, ...r);
    if (typeof AudioDestinationNode !== 'undefined' && d instanceof AudioDestinationNode) {
      const c = this.context;
      if (!c.__sp) { const sp = c.createScriptProcessor(4096, 2, 2); R.sr = c.sampleRate;
        sp.onaudioprocess = e => R.chunks.push({ t: e.playbackTime, l: new Float32Array(e.inputBuffer.getChannelData(0)), r: new Float32Array(e.inputBuffer.getChannelData(1)) });
        c.__sp = sp; oc.call(sp, c.destination); }
      oc.call(this, c.__sp);
    }
    return res;
  };
};
// Inside the tool: cut a stretch of the recorded sound out as a WAV (base64).
const WAV_B64 = ([t0, dur]) => {
  const R = window.__rec, sr = R.sr, p0 = R.chunks[0].t, from = Math.max(0, Math.round((t0 - p0) * sr)), n = Math.round(dur * sr);
  const L = new Float32Array(n), Rr = new Float32Array(n); let pos = 0;
  for (const c of R.chunks) { const a = pos, b = pos + c.l.length; pos = b; if (b <= from || a >= from + n) continue;
    const s = Math.max(from, a), e = Math.min(from + n, b); L.set(c.l.subarray(s - a, e - a), s - from); Rr.set(c.r.subarray(s - a, e - a), s - from); }
  const out = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, Rr[i])) * 32767, true); }
  const u = new Uint8Array(out.buffer); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin);
};
// Inside the tool: put the rig back to a known state.
const SETUP = () => {
  Element.prototype.setPointerCapture = function () {};   // synthetic touches have no real pointer to capture
  if (S.playing) stopSeq();
  S.pattern = blankPattern(); Object.assign(S.fx, { cutoff: 100, reso: 15, drive: 15, delay: 25, verb: 22, master: 90 });
  S.bpm = 130; S.swing = 0; S.paddle = 'rubber'; S.sel = 8; S.odub = false; S.mute.fill(false); S.solo.fill(false); S.vol.fill(1);
  document.getElementById('nameIn').value = 'WAREHOUSE PVC 01'; ensureAudio(); renderAll(); fxChanged(); scrollTo(0, 0);
};
// Inside the tool: plays a keyframed performance of taps, clicks, scrolls and knob turns. Returns the audio clock at its start.
const PERFORM = plan => new Promise(res => {
  const doc = document; let dot = doc.getElementById('fdot');
  if (!dot) { dot = doc.createElement('div'); dot.id = 'fdot';
    dot.style.cssText = 'position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,.35);box-shadow:0 0 14px #000;z-index:9999;pointer-events:none;opacity:0;transition:opacity .15s,transform .12s'; doc.body.append(dot); }
  const at = el => { const r = el.getBoundingClientRect(); dot.style.left = (r.left + r.width / 2) + 'px'; dot.style.top = (r.top + r.height / 2) + 'px'; };
  const show = el => { at(el); dot.style.opacity = '1'; dot.style.transform = 'scale(.7)'; setTimeout(() => { dot.style.transform = 'scale(1)'; }, 90); clearTimeout(dot._t); dot._t = setTimeout(() => { dot.style.opacity = '0'; }, 380); };
  const ptr = (el, type, y) => { const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: y == null ? r.top + r.height / 2 : y, bubbles: true, cancelable: true })); };
  const acts = plan.actions.map(a => Object.assign({ done: false }, a)).sort((a, b) => a.t - b.t);
  const t0 = performance.now(), audio0 = ctx.currentTime;
  (function tick() {
    const t = (performance.now() - t0) / 1000;
    for (const a of acts) {
      if (a.done || t < a.t) continue;
      if (a.tap != null) { a.done = true; const b = padEls[a.tap]; ptr(b, 'pointerdown'); show(b); }
      else if (a.click) { a.done = true; const b = doc.querySelector(a.click); b.click(); show(b); }
      else if (a.scroll != null) {
        if (a.y0 == null) { a.y0 = scrollY; if (a.scroll === 'export') a.scroll = doc.getElementById('pExp').getBoundingClientRect().top + scrollY - 70; }
        const u = Math.min(1, (t - a.t) / a.dur), e = u * u * (3 - 2 * u); scrollTo(0, a.y0 + (a.scroll - a.y0) * e); if (u >= 1) a.done = true;
      } else if (a.knob) {   // a finger turning a knob: up = more
        const cap = doc.querySelector(a.knob), p = a.path, last = p[p.length - 1];
        if (!a.down) { a.down = true; a.cy = cap.getBoundingClientRect().top + cap.getBoundingClientRect().height / 2; ptr(cap, 'pointerdown', a.cy); at(cap); dot.style.opacity = '1'; }
        if (t >= a.t + last[0]) { ptr(cap, 'pointerup', a.cy); a.done = true; dot.style.opacity = '0'; continue; }
        let i = 0; while (p[i + 1][0] <= t - a.t) i++;
        const A = p[i], B = p[i + 1], u = (t - a.t - A[0]) / (B[0] - A[0]), e = u * u * (3 - 2 * u), dy = A[1] + (B[1] - A[1]) * e;
        ptr(cap, 'pointermove', a.cy - dy); dot.style.top = (a.cy - dy) + 'px';
      }
    }
    if (t < plan.dur) requestAnimationFrame(tick); else res(audio0);
  })();
});

const b4 = 60 / 130, T0 = 1.2;   // one beat, and when the first kick lands
const tapsA = [];
for (let k = 0; k < 7; k++) tapsA.push({ t: T0 + k * b4, tap: 8 });                                  // oil drum kick, four on the floor
for (let k = 1; k < 7; k++) tapsA.push({ t: T0 + (k + .5) * b4, tap: 10 });                          // pneumatic hats on the off-beat
for (const k of [1, 3, 5]) tapsA.push({ t: T0 + k * b4, tap: 9 });                                   // bucket snare
tapsA.push({ t: T0 + 2.5 * b4 + .0, tap: 4 }, { t: T0 + 4.5 * b4, tap: 4 }, { t: T0 + 5.5 * b4, tap: 6 });   // bass tubes
tapsA.push({ t: T0 + 3.5 * b4, tap: 2 }, { t: T0 + 4 * b4 + .1, tap: 3 }, { t: T0 + 5 * b4, tap: 0 }, { t: T0 + 6.5 * b4, tap: 12 });   // pipes + a clang
const MAIN = { dur: 13.6, actions: [
  { t: .4, scroll: 300, dur: .6 },
  ...tapsA,
  { t: 4.2, scroll: 760, dur: .7 },
  { t: 5.0, click: '#grooves .btn:nth-child(1)' }, { t: 5.5, click: '#playBtn' },
  { t: 7.4, click: '#grooves .btn:nth-child(3)' },
  { t: 8.0, knob: '#knobsFx .knob:nth-child(1) .knob-cap', path: [[0, 0], [.8, 75], [1.0, 75], [1.9, -22], [2.3, -22], [2.9, 50]] },
  { t: 10.9, knob: '#knobsFx .knob:nth-child(4) .knob-cap', path: [[0, 0], [.9, 70]] },
  { t: 11.7, scroll: 'export', dur: .8 } ] };
const CAPS = [[1.1, 'TAP THE PIPES', '16 pads: pipes, drums, scrap'], [5.0, '16-STEP BEATS', 'Load a groove. Hit play.'], [7.4, 'ACID FILTER', 'Twist the knobs live'],
  [10.7, 'DUB ECHO', 'Tunnel reverb. Warehouse vibes.'], [11.9, 'EXPORT WAV', 'Loops cleanly in Godot & Unreal']];
const HOOK = { dur: 1.7, actions: [{ t: .1, tap: 8 }, { t: .5, tap: 8 }, { t: .5, tap: 10 }, { t: .95, tap: 9 }, { t: 1.0, tap: 12 }, { t: 1.2, tap: 15 }] };
const END = { dur: 2.5, actions: [{ t: .05, tap: 8 }, { t: .5, tap: 8 }, { t: .5, tap: 9 }, { t: .75, tap: 10 }, { t: 1.0, tap: 8 }, { t: 1.25, tap: 10 }, { t: 1.5, tap: 8 }, { t: 1.5, tap: 9 }, { t: 1.75, tap: 12 }, { t: 1.75, tap: 4 }] };

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), meta = { audio: [] };
  const newCtx = async () => { const c = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + '/raw', size: { width: 1080, height: 1920 } } }); await c.addInitScript(TEE); return c; };
  async function finish(ctx, p, name) { const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), `${OUT}/${name}.webm`); }
  {
    const T = spec.tool, ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`${COMP}?c=${enc(spec.color)}&n=${enc(T.n)}&t=${enc(T.t)}&s=${enc(T.s)}&src=${enc(TOOL + T.slug + '/index.html')}`);
    await p.evaluate(() => document.fonts.ready); await wait(1500);
    const fr = p.frames().find(x => x !== p.mainFrame());
    const save = async (name, a0, dur) => { fs.writeFileSync(`${OUT}/${name}.wav`, Buffer.from(await fr.evaluate(WAV_B64, [a0, dur]), 'base64')); };
    await fr.evaluate(SETUP); await wait(500);
    // sound for the hook card (performed before the part of the video we keep)
    let a0 = await fr.evaluate(PERFORM, HOOK); await wait(900); await save('hook', a0, 2.4);
    await fr.evaluate(SETUP); await wait(900);
    // the main performance
    const start = (Date.now() - t0) / 1000; meta.toolStart = start - .1;
    const timers = CAPS.map(([at, t, s]) => setTimeout(() => p.evaluate(([t, s]) => setCap(t, s), [t, s]).catch(() => {}), at * 1000));
    a0 = await fr.evaluate(PERFORM, MAIN); timers.forEach(clearTimeout); await save('main', a0, MAIN.dur + .3);
    meta.audio.push({ file: 'main.wav', seg: 'tool', at: .1, vol: 1 });
    await fr.evaluate(SETUP); await wait(300);
    a0 = await fr.evaluate(PERFORM, END); await wait(1200); await save('end', a0, 3.2);
    meta.audio.push({ file: 'hook.wav', seg: 'hook', at: .05, vol: 1 }, { file: 'end.wav', seg: 'end', at: .05, vol: 1 });
    await wait(300); await finish(ctx, p, 'tool');
  }
  for (const [name, url, dur] of [
    ['hook', `${COMP}?mode=hook&c=${enc(spec.color)}&n=${enc(spec.hook.n)}&h=${enc(spec.hook.h)}&p=${enc(spec.hook.p)}`, spec.hook.dur],
    ['end', `${COMP}?mode=end&c=${enc(spec.color)}&h=${enc(spec.end.h)}`, spec.end.dur]]) {
    const ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    await p.goto(url); const loaded = (Date.now() - t0) / 1000; await p.evaluate(() => document.fonts.ready);
    await wait((dur + .8) * 1000); meta[name + 'Start'] = Math.max(0, loaded - .05); await finish(ctx, p, name);
  }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta, null, 1)); console.log('pipe recorded', JSON.stringify(meta)); await b.close();
})();
