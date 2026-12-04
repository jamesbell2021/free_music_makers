// Records the Claire's Sugar Spell reel. A scripted "finger" plays the real game by tapping its on-screen
// keyboard with synthetic touch events, and the sound (music + effects) is copied from whatever the game
// sends to the speakers, so picture and sound are the same performance.
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, COMP = 'file://' + DIR + '/composer.html';
const GAME = 'file:///home/user/gamesdevni-site/silly/sugar-spell/index.html';
const key = 'sugar', spec = JSON.parse(fs.readFileSync(DIR + '/specs.json'))[key];
const OUT = DIR + '/' + key; fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)), enc = encodeURIComponent;

// Runs in every frame before the page: copy everything sent to the speakers into a recorder.
const TEE = () => {
  const oc = AudioNode.prototype.connect, R = window.__rec = { chunks: [], sr: 44100, ctx: null };
  AudioNode.prototype.connect = function (d, ...r) {
    const res = oc.call(this, d, ...r);
    if (typeof AudioDestinationNode !== 'undefined' && d instanceof AudioDestinationNode) {
      const c = this.context;
      if (!c.__sp) { const sp = c.createScriptProcessor(4096, 2, 2); R.sr = c.sampleRate; R.ctx = c;
        sp.onaudioprocess = e => R.chunks.push({ t: e.playbackTime, l: new Float32Array(e.inputBuffer.getChannelData(0)), r: new Float32Array(e.inputBuffer.getChannelData(1)) });
        c.__sp = sp; oc.call(sp, c.destination); }
      oc.call(this, c.__sp);
    }
    return res;
  };
};
// Inside the game: cut a stretch of the recorded sound out as a WAV (base64).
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

// Inside the game: the finger. Plays a script of "type this word", "tap that button", with captions sent out through the console.
// mode 'full' is the reel itself; 'hook' and 'end' are short sound-only takes for the title and end cards.
const PERFORM = async mode => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), doc = document, t0 = performance.now();
  let dot = doc.getElementById('fdot');
  if (!dot) { dot = doc.createElement('div'); dot.id = 'fdot';
    dot.style.cssText = 'position:fixed;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,.3);box-shadow:0 0 12px #000;z-index:9999;pointer-events:none;opacity:0;transition:opacity .15s,transform .12s'; doc.body.append(dot); }
  const ev = (el, type) => el.dispatchEvent(new PointerEvent(type, { pointerId: 5, pointerType: 'touch', bubbles: true, cancelable: true }));
  const tap = async el => { const r = el.getBoundingClientRect(); dot.style.left = (r.left + r.width / 2) + 'px'; dot.style.top = (r.top + r.height / 2) + 'px'; dot.style.opacity = '1'; dot.style.transform = 'scale(.7)';
    ev(el, 'pointerdown'); await sleep(65); ev(el, 'pointerup'); dot.style.transform = 'scale(1)'; clearTimeout(dot._t); dot._t = setTimeout(() => { dot.style.opacity = '0'; }, 300); };
  const press = async el => { const r = el.getBoundingClientRect(); dot.style.left = (r.left + r.width / 2) + 'px'; dot.style.top = (r.top + r.height / 2) + 'px'; dot.style.opacity = '1'; dot.style.transform = 'scale(.7)'; await sleep(70); ev(el, 'pointerdown'); ev(el, 'pointerup'); el.click(); dot.style.transform = 'scale(1)'; clearTimeout(dot._t); dot._t = setTimeout(() => { dot.style.opacity = '0'; }, 350); };
  const keyBtn = k => doc.querySelector('#kb [data-k="' + k + '"]');
  const word = async (w, gap) => { for (const ch of w) { await tap(keyBtn(ch)); await sleep(gap || 85); } };
  const enter = async () => { await sleep(90); await tap(keyBtn('enter')); };
  const until = async (fn, max) => { const s = performance.now(); while (!fn() && performance.now() - s < (max || 7000)) await sleep(40); };
  const settle = async () => { await sleep(200); await until(() => !S.busy); };
  const cap = (t, s) => console.log('CAP|' + t + '|' + s);
  const nextRound = async () => { S.forced = 'candy'; const b = doc.getElementById('goNext'); if (b) b.click(); await sleep(400); };
  const mark = { start: (performance.now() - t0) / 1000 };

  if (mode === 'hook') { await sleep(100); await word('candy', 90); await enter(); await sleep(1800); }
  else if (mode === 'end') { await sleep(50); await word('candy', 70); await enter(); await sleep(2800); }
  else {
    await sleep(450);
    cap('GUESS THE WORD', '5 letters. 3 hearts. 2 free guesses.');
    await word('plain'); await enter(); await settle();            // colours show what is right, close or wrong
    await sleep(150);
    await word('dandy'); await enter(); await settle();
    await sleep(150);
    cap('SPELL IT RIGHT!', 'Win to refill your hearts');
    await word('candy'); await enter();
    await until(() => S.modal, 9000); await sleep(900);
    cap('3 SWEET LOOKS', 'Tap the lolly to switch');
    await nextRound(); await sleep(450);
    await press(doc.getElementById('btnTheme')); await sleep(300);   // -> Christmas
    cap('CHRISTMAS MODE', 'Snow and peppermints in December');
    await sleep(1400);
    await press(doc.getElementById('btnTheme')); await sleep(500);   // -> diet cola
    cap('DIET COLA MODE', 'Bubbles for Claire');
    await sleep(500); await word('candy', 80); await enter();
    await until(() => S.modal, 9000); await sleep(1000);
  }
  const dur = (performance.now() - t0) / 1000, R = window.__rec;
  return { dur, audio0: R.ctx.currentTime - dur, start: mark.start };
};

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--num-raster-threads=4', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] }), meta = { audio: [] };
  const save = async (fr, name, a0, dur) => fs.writeFileSync(`${OUT}/${name}.wav`, Buffer.from(await fr.evaluate(WAV_B64, [a0, dur]), 'base64'));
  // sound-only takes for the two cards: the game on its own, music off, so only the key taps and the win chime are heard
  for (const [mode, len] of [['hook', 2.4], ['end', 3.4]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 700 } }); await ctx.addInitScript(TEE);
    const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(GAME + '?theme=candy&word=candy'); await wait(900); await p.evaluate(() => Snd.setMusic(false));
    const r = await p.evaluate(PERFORM, mode); await wait(300); await save(p, mode, r.audio0, len);
    meta.audio.push({ file: mode + '.wav', seg: mode, at: mode === 'hook' ? .05 : .05, vol: 1 }); await ctx.close();
  }
  // the reel itself
  // the game's glowing canvases are heavy to draw at full video size, so the game is recorded at 810x1440 (smooth) and scaled up by the cutter
  const ctx = await b.newContext({ viewport: { width: 810, height: 1440 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + '/raw', size: { width: 810, height: 1440 } } });
  await ctx.addInitScript(TEE);
  const p = await ctx.newPage(), t0 = Date.now(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`${COMP}?c=${enc(spec.color)}&n=${enc(spec.tool.n)}&t=${enc(spec.tool.t)}&s=${enc(spec.tool.s)}&src=${enc(GAME + '?theme=candy&word=candy')}`);
  await p.addStyleTag({ content: 'html{zoom:1.875!important}' }); await p.evaluate(() => document.fonts.ready); await wait(1800);
  const fr = p.frames().find(x => x !== p.mainFrame());
  p.on('console', m => { const t = m.text(); if (t.startsWith('CAP|')) { const [, a, s] = t.split('|'); p.evaluate(([a, s]) => setCap(a, s), [a, s]).catch(() => {}); } });
  const startAt = (Date.now() - t0) / 1000; meta.toolStart = startAt - .1;
  const r = await fr.evaluate(PERFORM, 'full'); await save(fr, 'main', r.audio0, r.dur + .3);
  meta.audio.push({ file: 'main.wav', seg: 'tool', at: .1, vol: 1 }); meta.toolDur = +(r.dur + .2).toFixed(2);
  await wait(200); const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), `${OUT}/tool.webm`);
  for (const [name, url, dur] of [
    ['hook', `${COMP}?mode=hook&c=${enc(spec.color)}&n=${enc(spec.hook.n)}&h=${enc(spec.hook.h)}&p=${enc(spec.hook.p)}`, spec.hook.dur],
    ['end', `${COMP}?mode=end&c=${enc(spec.color)}&h=${enc(spec.end.h)}&e=${enc(spec.end.e)}&u=${enc(spec.end.u)}`, spec.end.dur]]) {
    const c2 = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + '/raw', size: { width: 1080, height: 1920 } } });
    const pg = await c2.newPage(), tt = Date.now();
    await pg.goto(url); const loaded = (Date.now() - tt) / 1000; await pg.evaluate(() => document.fonts.ready);
    await wait((dur + .8) * 1000); meta[name + 'Start'] = Math.max(0, loaded - .05); const vv = pg.video(); await c2.close(); fs.renameSync(await vv.path(), `${OUT}/${name}.webm`);
  }
  // the cutter reads the tool clip's length from specs.json
  const specs = JSON.parse(fs.readFileSync(DIR + '/specs.json')); specs[key].tool.dur = meta.toolDur; fs.writeFileSync(DIR + '/specs.json', JSON.stringify(specs, null, 1));
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta, null, 1)); console.log('sugar recorded', JSON.stringify(meta)); await b.close();
})();
