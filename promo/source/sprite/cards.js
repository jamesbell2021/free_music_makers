const { chromium } = require('playwright'); const fs = require('fs');
const img = n => 'data:image/png;base64,' + fs.readFileSync(n).toString('base64');
const css = `body{margin:0;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 15% 12%,rgba(255,0,77,.28),transparent 45%),radial-gradient(circle at 85% 82%,rgba(41,173,255,.28),transparent 48%),radial-gradient(#2a2c37 2px,transparent 2px) 0 0/40px 40px,#16171d;font-family:'Chakra Petch',sans-serif;color:#f3f1ea;position:relative}
.bar{position:absolute;left:0;right:0;height:34px;background:repeating-linear-gradient(-45deg,#ff004d 0 34px,#ffa300 34px 68px,#ffec27 68px 102px,#00e436 102px 136px,#29adff 136px 170px,#8b5cf6 170px 204px)}
.bar.t{top:0}.bar.b{bottom:0}
.px{font-family:'Press Start 2P',monospace}`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const head = '<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Chakra+Petch:wght@600;700&display=swap"><style>' + css;
  // hook: a drawn hero beside the words
  await p.setContent(head + `.h{position:absolute;left:0;right:0;top:300px;text-align:center}
  .h1{font-size:96px;line-height:1.3;text-shadow:10px 10px 0 #0a0a10}.h1 span{color:#ffec27}
  .h2{position:absolute;left:70px;right:70px;top:1010px;text-align:center;font-size:58px;font-weight:700;line-height:1.3}.h2 b{color:#a3ff12}
  .pill{position:absolute;left:50%;transform:translateX(-50%);top:1400px;font-size:30px;background:#ff004d;color:#fff;padding:30px 38px;border-radius:20px;box-shadow:0 12px 0 #7a0020;white-space:nowrap}
  </style></head><body><div class="bar t"></div><div class="bar b"></div>
  <div class="h px h1">PIXEL<br>ART<br><span>ANIMATES</span><br>ITSELF</div>
  <div class="h2">Draw <b>one</b> character.<br>Get <b>twelve</b> animations.</div>
  <div class="pill px">FREE &middot; ON YOUR PHONE</div></body></html>`);
  await p.waitForTimeout(1200); await p.screenshot({ path: 'hook.png' });
  await p.setContent(head + `.e1{position:absolute;left:0;right:0;top:330px;text-align:center;font-size:92px;line-height:1.3;text-shadow:10px 10px 0 #0a0a10}.e1 span{color:#ffec27}
  .e2{position:absolute;left:70px;right:70px;top:760px;text-align:center;font-size:54px;font-weight:700;line-height:1.35}.e2 b{color:#a3ff12}
  .e3{position:absolute;left:70px;right:70px;top:1160px;text-align:center;font-size:44px;font-weight:700;color:#cfcbe0;line-height:1.4}
  .pill{position:absolute;left:50%;transform:translateX(-50%);top:1460px;font-size:34px;background:#ff8c2b;color:#1b1206;padding:34px 44px;border-radius:20px;box-shadow:0 12px 0 #7a3d00;white-space:nowrap}
  .by{position:absolute;left:0;right:0;top:1650px;text-align:center;font-size:24px;color:#a9a6b8;line-height:1.8}
  </style></head><body><div class="bar t"></div><div class="bar b"></div>
  <div class="e1 px">SPRITE<br><span>FORGE</span></div>
  <div class="e2">A <b>free</b> pixel sprite animator<br>for your games</div>
  <div class="e3">PNG sheet &middot; JSON &middot; Godot 4<br>No sign-up. Nothing to install.</div>
  <div class="pill px">LINK IN BIO</div>
  <div class="by px">MADE BY 3BL_INDIE</div></body></html>`);
  await p.waitForTimeout(1200); await p.screenshot({ path: 'end.png' }); await b.close();
})();
