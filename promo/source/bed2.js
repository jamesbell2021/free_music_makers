const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/free_music_makers/bit-pocket/index.html'); await p.waitForTimeout(500);
  const b64 = await p.evaluate(async () => {
    const sr = 44100, dur = 3.8, off = new OfflineAudioContext(2, Math.ceil(sr * dur), sr), eng = new Engine(off, false), sd = stepDur();
    for (let k = 0; k * sd < dur; k++) playStepAt(song.patterns[4], k % 16, k * sd, sd, eng);
    const buf = await off.startRendering(); const blob = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], sr, 16, 1);
    const u = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin);
  });
  fs.writeFileSync('bitend.wav', Buffer.from(b64, 'base64')); await b.close(); })();
