// Records one TikTok short from a spec (specs.json -> key), 1080x1920.
// Picture: Playwright screen recording of composer.html (hook card, the tool, end card).
// Sound: rendered offline with the tool's own Engine at the exact moments the
// recorder pressed things, so audio and picture line up.
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, COMP = 'file://' + DIR + '/composer.html';
const TOOL = 'file:///home/user/free_music_makers/';
const key = process.argv[2], spec = JSON.parse(fs.readFileSync(DIR + '/specs.json'))[key];
const OUT = DIR + '/' + key; fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const enc = encodeURIComponent;

const B64 = `async function toB64(chans, sr) {
  const blob = encodeWav(chans, sr, 16, 1), u = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}`;
const renderSong = ({ dur, src }) => (async () => {
  eval(src);
  const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(sr * dur), sr), eng = new Engine(off, false), sd = stepDur();
  const chain = song.chain.length ? song.chain : [song.cur];
  for (let k = 0; k * sd < dur; k++) { const s = k % 16, pi = chain[Math.floor(k / 16) % chain.length]; playStepAt(song.patterns[pi], s, k * sd + swingOffset(s, sd), sd, eng); }
  const b = await off.startRendering(); return toB64([b.getChannelData(0), b.getChannelData(1)], sr);
})();
const renderSfx = ({ P, src }) => (async () => {
  eval(src);
  const sr = 44100, len = P.dur * Math.round(P.rep) + .4, off = new OfflineAudioContext(2, Math.ceil(sr * len), sr), eng = new Engine(off, false);
  eng.sfx(P, .01); const b = await off.startRendering(); return toB64([b.getChannelData(0), b.getChannelData(1)], sr);
})();

(async () => {
  const b = await chromium.launch(), meta = { audio: [] };
  const newCtx = () => b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + '/raw', size: { width: 1080, height: 1920 } } });
  async function finish(ctx, p, name) { const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), `${OUT}/${name}.webm`); }

  // ---- the tool segment first: it also renders every sound the short needs ----
  {
    const T = spec.tool, ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`${COMP}?c=${enc(spec.color)}&n=${enc(T.n)}&t=${enc(T.t)}&s=${enc(T.s)}&src=${enc(TOOL + T.slug + '/index.html')}`);
    await p.evaluate(() => document.fonts.ready); await wait(1400);
    const fr = p.frames().find(x => x !== p.mainFrame());
    const click = sel => fr.evaluate(s => document.querySelector(s).click(), sel);
    if (T.startAtSfx) { await fr.evaluate(() => { const y = document.getElementById('pSfx').getBoundingClientRect().top + scrollY - 6; scrollTo(0, y); }); await wait(300); }
    const ready = (Date.now() - t0) / 1000; meta.toolReady = ready;
    let press = null, stop = null; const sfxEvents = [];
    for (const a of T.actions) {
      const due = t0 + (ready + a.at) * 1000; if (due > Date.now()) await wait(due - Date.now());
      const now = (Date.now() - t0) / 1000;
      switch (a.do) {
        case 'mode': await click('#modeBtn'); break;
        case 'play': await click('#playBtn'); press = now; break;
        case 'stop': await click('#playBtn'); stop = now; break;
        case 'track': await fr.evaluate(i => document.querySelectorAll('.trk')[i].click(), a.i); break;
        case 'theme': await click('#themeBtn'); break;
        case 'caption': await p.evaluate(([t, s]) => setCap(t, s), [a.t, a.s]); break;
        case 'scrollSfx': await fr.evaluate(() => { const y = document.getElementById('pSfx').getBoundingClientRect().top + scrollY - 6; scrollTo({ top: y, behavior: 'smooth' }); }); break;
        case 'jumpSfx': await fr.evaluate(() => { const y = document.getElementById('pSfx').getBoundingClientRect().top + scrollY - 6; scrollTo(0, y); }); break;
        case 'scare': await p.evaluate(() => scare()); await click('#themeBtn');
          sfxEvents.push({ t: now, P: await fr.evaluate(k => SFX_PRESETS[k], a.k || 'scare'), vol: 2.4 }); break;
        case 'preset': await fr.evaluate(k => document.querySelector(`#sfxPresets button[data-k="${k}"]`).click(), a.k);
          sfxEvents.push({ t: now, P: await fr.evaluate(() => JSON.parse(JSON.stringify(sfx))) }); break;
        case 'random': await click('#sfxRnd'); sfxEvents.push({ t: now, P: await fr.evaluate(() => JSON.parse(JSON.stringify(sfx))) }); break;
        case 'mutate': await click('#sfxMut'); sfxEvents.push({ t: now, P: await fr.evaluate(() => JSON.parse(JSON.stringify(sfx))) }); break;
      }
    }
    const endAt = t0 + (ready + T.dur + .3) * 1000; if (endAt > Date.now()) await wait(endAt - Date.now());
    // ---- sounds ----
    const segStart = ready - .1;
    if (press != null) {
      const len = ((stop ?? (ready + T.dur)) - press);
      fs.writeFileSync(`${OUT}/music.wav`, Buffer.from(await fr.evaluate(renderSong, { dur: len + .05, src: B64 }), 'base64'));
      meta.audio.push({ file: 'music.wav', seg: 'tool', at: press - segStart + .06, len, fade: stop != null ? .25 : .35 });
    }
    for (let i = 0; i < sfxEvents.length; i++) {
      const e = sfxEvents[i]; fs.writeFileSync(`${OUT}/sfx${i}.wav`, Buffer.from(await fr.evaluate(renderSfx, { P: e.P, src: B64 }), 'base64'));
      meta.audio.push({ file: `sfx${i}.wav`, seg: 'tool', at: e.t - segStart + .02, vol: e.vol || 2 });
    }
    // card sounds: a list of [preset, time] so the cards never sit in silence
    for (const which of ['hook', 'end']) for (const [i, [k, at, vol]] of (spec[which].sfx || []).entries()) {
      const P = await fr.evaluate(n => SFX_PRESETS[n], k);
      fs.writeFileSync(`${OUT}/${which}${i}.wav`, Buffer.from(await fr.evaluate(renderSfx, { P, src: B64 }), 'base64'));
      meta.audio.push({ file: `${which}${i}.wav`, seg: which, at, vol: vol || 1.8 });
    }
    meta.toolStart = segStart; await finish(ctx, p, 'tool');
  }
  // ---- hook + end cards ----
  for (const [name, url, dur] of [
    ['hook', `${COMP}?mode=hook&c=${enc(spec.color)}&n=${enc(spec.hook.n)}&h=${enc(spec.hook.h)}&p=${enc(spec.hook.p)}`, spec.hook.dur],
    ['end', `${COMP}?mode=end&c=${enc(spec.color)}&h=${enc(spec.end.h)}`, spec.end.dur]]) {
    const ctx = await newCtx(), p = await ctx.newPage(), t0 = Date.now();
    await p.goto(url); const loaded = (Date.now() - t0) / 1000; await p.evaluate(() => document.fonts.ready);
    await wait((dur + .8) * 1000); meta[name + 'Start'] = Math.max(0, loaded - .05); await finish(ctx, p, name);
  }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta, null, 1));
  console.log(key, 'recorded', meta.audio.length, 'sounds');
  await b.close();
})();
