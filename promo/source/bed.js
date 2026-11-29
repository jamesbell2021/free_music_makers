const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/free_music_makers/bit-pocket/index.html'); await p.waitForTimeout(500);
  const r = await p.evaluate(async ({ dur, pre }) => {
    const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(sr * dur), sr), eng = new Engine(off, false), sd = stepDur();
    const chain = song.chain.length ? song.chain : [song.cur], L = chain.length, start = ((L - pre) % L + L) % L;
    for (let k = 0; k * sd < dur; k++) { const s = k % 16, pi = chain[(start + Math.floor(k / 16)) % L]; playStepAt(song.patterns[pi], s, k * sd + swingOffset(s, sd), sd, eng); }
    const buf = await off.startRendering(); const blob = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], sr, 16, 1);
    const u = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return { b64: btoa(bin), bar: 16 * sd };
  }, { dur: 12, pre: 2 });
  fs.writeFileSync('bitlong.wav', Buffer.from(r.b64, 'base64')); console.log('bar', r.bar); await b.close(); })();
