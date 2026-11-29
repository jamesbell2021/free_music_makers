// Records each reel segment as a 1080x1920 video, and renders matching audio
// offline with each tool's own Engine (so sound and picture agree).
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, COMP = 'file://' + DIR + '/composer.html';
const TOOL = 'file:///home/user/free_music_makers/';
const wait = ms => new Promise(r => setTimeout(r, ms));

const RENDER_SONG = async (dur) => {
  const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(sr * dur), sr), eng = new Engine(off, false), sd = stepDur();
  const chain = song.chain.length ? song.chain : [song.cur];
  for (let k = 0; k * sd < dur; k++) { const s = k % 16, pi = chain[Math.floor(k / 16) % chain.length]; playStepAt(song.patterns[pi], s, k * sd + swingOffset(s, sd), sd, eng); }
  const buf = await off.startRendering();
  const blob = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], sr, 16, 1);
  const u = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
};
const RENDER_SFX = async (name) => {
  const P = SFX_PRESETS[name], sr = 44100, len = P.dur * P.rep + .4;
  const off = new OfflineAudioContext(2, Math.ceil(sr * len), sr), eng = new Engine(off, false);
  eng.sfx(P, .01);
  const buf = await off.startRendering();
  const blob = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], sr, 16, 1);
  const u = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
};

(async () => {
  const b = await chromium.launch();
  const meta = {};
  async function seg(name, url, run) {
    const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: DIR + '/raw', size: { width: 1080, height: 1920 } } });
    const p = await ctx.newPage(); const t0 = Date.now();
    p.on('pageerror', e => console.log(name, 'ERR', e.message));
    await p.goto(url); await p.evaluate(() => document.fonts.ready); await wait(1200);
    const info = await run(p, t0);
    const v = p.video(); await ctx.close();
    const path = DIR + '/' + name + '.webm'; fs.renameSync(await v.path(), path);
    meta[name] = info; console.log(name, JSON.stringify(info));
  }
  async function toolSeg(name, slug, cap, extra) {
    await seg(name, `${COMP}?src=${encodeURIComponent(TOOL + slug + '/index.html')}&` + cap, async (p, t0) => {
      const f = p.frameLocator('#tool'), fr = p.frames().find(x => x !== p.mainFrame());
      const click = sel => fr.evaluate(sl => document.querySelector(sl).click(), sel).catch(() => {});
      await click('#modeBtn');
      await click('#playBtn'); const press = (Date.now() - t0) / 1000;
      // flip between tracks so the pads change while the tune plays
      for (const [ms, i] of [[1500, 1], [3000, 2], [4500, 3], [6000, 0]]) setTimeout(() => fr.evaluate(n => document.querySelectorAll('.trk')[n].click(), i).catch(() => {}), ms);
      if (extra) extra(p, click);
      await wait(7400);
      const wav = await fr.evaluate(RENDER_SONG, 7.6);
      fs.writeFileSync(DIR + '/' + name + '.wav', Buffer.from(wav, 'base64'));
      if (name === 'grave') fs.writeFileSync(DIR + '/scream.wav', Buffer.from(await fr.evaluate(RENDER_SFX, 'scare'), 'base64'));
      if (name === 'bit') {
        fs.writeFileSync(DIR + '/powerup.wav', Buffer.from(await fr.evaluate(RENDER_SFX, 'powerup'), 'base64'));
        fs.writeFileSync(DIR + '/coin.wav', Buffer.from(await fr.evaluate(RENDER_SFX, 'coin'), 'base64'));
        fs.writeFileSync(DIR + '/pickup.wav', Buffer.from(await fr.evaluate(RENDER_SFX, 'pickup'), 'base64'));
      }
      return { press };
    });
  }
  const enc = s => encodeURIComponent(s);
  await seg('title', COMP + '?mode=title', async (p, t0) => { const start = (Date.now() - t0) / 1000 - 1.2; await wait(2600); return { start }; });
  await toolSeg('bit', 'bit-pocket', `c=${enc('#ff4fa3')}&n=1%20OF%203&t=BIT%20POCKET&s=${enc('Chiptunes + retro game SFX')}`);
  await toolSeg('jingle', 'jingle-bits', `c=${enc('#ff4a5a')}&n=2%20OF%203&t=JINGLE%20BITS&s=${enc('Christmas music for festive games')}`,
    (p, click) => setTimeout(() => click('#themeBtn'), 3800));
  await toolSeg('grave', 'grave-bits', `c=${enc('#b6ff3b')}&n=3%20OF%203&t=GRAVE%20BITS&s=${enc('Horror sounds... if you dare')}`,
    (p, click) => setTimeout(() => { p.evaluate(() => scare()).catch(() => {}); click('#themeBtn'); }, 4500));
  await seg('end', COMP + '?mode=end', async (p, t0) => { const start = (Date.now() - t0) / 1000 - 1.2; await wait(3800); return { start }; });
  fs.writeFileSync(DIR + '/meta.json', JSON.stringify(meta));
  await b.close();
})();
