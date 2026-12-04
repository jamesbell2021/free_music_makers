// Records the SpriteForge promo clip: a scripted finger draws a hero, animates it, plays it and shows the export.
// Output: rec/*.webm (1080x1920) and marks.json (seconds from the start of the recording, for the cutter).
const { chromium } = require('playwright'); const fs = require('fs');
const TOOL = 'file:///home/user/gamesdevni-site/spriteforge/index.html', Z = 2.7, sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.rmSync('rec', { recursive: true, force: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: 'rec', size: { width: 1080, height: 1920 } } });
  const t0 = Date.now(); const p = await ctx.newPage(); const marks = []; const mark = k => { marks.push([k, +((Date.now() - t0) / 1000).toFixed(2)]); };
  await p.goto(TOOL); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(500);
  await p.addStyleTag({ content: `html{zoom:${Z}}
    #cap{position:fixed;left:0;right:0;top:46px;text-align:center;z-index:99;pointer-events:none;transition:opacity .25s,transform .25s}
    #cap span{display:inline-block;font-family:'Press Start 2P',monospace;font-size:19px;line-height:1.5;color:#ffec27;background:rgba(10,10,16,.88);border:3px solid #ffec27;border-radius:12px;padding:14px 16px;box-shadow:0 6px 0 #000;max-width:340px}
    #cap.off{opacity:0;transform:translateY(-10px)}
    #fing{position:fixed;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #ff004d;z-index:100;pointer-events:none;transition:transform .08s;left:-50px;top:-50px}
    #fing.dn{transform:scale(1.7);background:rgba(255,0,77,.6)}
    .toast{display:none!important}
    .wrap{grid-template-columns:minmax(0,1fr)!important}.side{max-width:470px!important}` });
  // the page is zoomed to fill a 1080x1920 screen: tell it so, so its canvases stay sharp and sized in CSS pixels
  await p.evaluate(Z => { Object.defineProperty(window, 'devicePixelRatio', { get: () => Z });
    const g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = g.call(this); if (this.id !== 'stage') return r; return new DOMRect(r.x / Z, r.y / Z, r.width / Z, r.height / Z); }; renderEditorCanvas(); }, Z);
  await p.evaluate(() => {
    const c = document.createElement('div'); c.id = 'cap'; c.className = 'off'; c.innerHTML = '<span></span>'; document.body.append(c);
    const f = document.createElement('div'); f.id = 'fing'; document.body.append(f);
    document.addEventListener('pointermove', e => { f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px'; }, true);
    document.addEventListener('pointerdown', () => f.classList.add('dn'), true); document.addEventListener('pointerup', () => f.classList.remove('dn'), true);
    window.cap = t => { const c = document.getElementById('cap'); if (!t) { c.className = 'off'; return; } c.firstChild.textContent = t; c.className = ''; };
  });
  const cap = t => p.evaluate(t => window.cap(t), t || '');
  let sc = 0; const wheel = async (d, ms) => { mark('scr' + (++sc)); const n = Math.max(1, Math.round(ms / 16)); for (let i = 0; i < n; i++) { await p.mouse.wheel(0, d / n); await sleep(16); } mark('act' + sc); };
  const center = async sel => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const tap = async (sel, hold = 120) => { const [x, y] = await center(sel); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.down(); await sleep(hold); await p.mouse.up(); };
  const press = async (sel, ms) => { const [x, y] = await center(sel); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.down(); await sleep(ms); await p.mouse.up(); };
  // grid helpers
  let eb; const refreshBox = async () => { eb = await p.locator('#editorCanvas').boundingBox(); };
  const cell = (x, y) => [eb.x + eb.width * (x + .5) / 24, eb.y + eb.height * (y + .5) / 24];
  const drag = async (x0, y0, x1, y1) => { const [ax, ay] = cell(x0, y0), [bx, by] = cell(x1, y1); await p.mouse.move(ax, ay, { steps: 4 }); await p.mouse.down(); await p.mouse.move(bx, by, { steps: 5 }); await p.mouse.up(); };
  const colour = async hex => { await p.evaluate(h => setActiveColor(h), hex); await sleep(80); };

  // ---- scene 1: draw one hero on a blank canvas ----
  await p.evaluate(() => { state.frames.BASE = [createEmptyGrid(24)]; EXPORT_STATES.forEach(s => { state.frames[s] = [createEmptyGrid(24)]; }); $('nameIn').value = 'MY HERO'; refreshAllUI(); });
  await p.evaluate(() => scrollTo(0, 0)); await sleep(700); await refreshBox();
  await cap('1. DRAW ONE PIXEL HERO'); mark('draw'); await sleep(500);
  await p.locator('#mirrorBtn').click(); await sleep(200);
  await colour('#ffa300'); await drag(8, 4, 11, 4);
  await colour('#ffccaa'); for (const x of [8, 9, 10, 11]) await drag(x, 5, x, 8);
  await colour('#181425'); await drag(9, 6, 9, 6); await drag(11, 7, 11, 7);
  await colour('#ff004d'); for (const x of [7, 8, 9, 10, 11]) await drag(x, 9, x, 15); for (const x of [5, 6]) await drag(x, 9, x, 13);
  await colour('#ffccaa'); await drag(5, 14, 6, 14);
  await colour('#29adff'); for (const x of [8, 9, 10]) await drag(x, 16, x, 20);
  await colour('#5f574f'); await drag(7, 21, 10, 21);
  await p.mouse.move(eb.x + eb.width + 40, eb.y - 60, { steps: 6 }); await sleep(800); mark('act_a');

  // ---- scene 2: animate ----
  await cap('2. PRESS ANIMATE'); const ab = await p.locator('#autoBtn').boundingBox(); await wheel(ab.y - 560, 900); await sleep(300);
  await tap('#autoBtn'); await sleep(500);
  const tb = await p.locator('#tabs').boundingBox(); await wheel(tb.y - 700, 500); await sleep(1500);
  // flick through a few animations on the tabs
  for (const n of [2, 4, 6, 8]) { const btn = p.locator('#tabs .btn').nth(n); await btn.scrollIntoViewIfNeeded(); const [x, y] = await (async () => { const r = await btn.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; })(); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.down(); await sleep(80); await p.mouse.up(); await sleep(450); }

  // ---- scene 3: all 12 at once ----
  await cap('12 ANIMATIONS. AUTOMATIC.'); const st = await p.locator('#stage').boundingBox(); await wheel(st.y - 560, 800); await sleep(200);
  await tap('[data-mode=all]'); await sleep(2600);

  // ---- scene 4: test play ----
  await cap('3. TEST IT. PLAY IT.'); await p.evaluate(() => setStageBackdrop('cyber')); await tap('[data-mode=play]'); await sleep(400);
  const padB = await p.locator('#playPad').boundingBox(); const sb = await p.locator('#stage').boundingBox();
  if (padB.y + padB.height > 1900) await wheel(padB.y + padB.height - 1880, 400);
  const hold = async (key, ms) => { const sel = '[data-hold="' + key + '"]'; const [x, y] = await center(sel); await p.mouse.move(x, y, { steps: 5 }); await p.mouse.down(); await sleep(ms); await p.mouse.up(); };
  const reach = async px => { const [x, y] = await center('[data-hold="ArrowRight"]'); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.down(); const t = Date.now(); while (Date.now() - t < 4000 && (await p.evaluate(() => state.hero.x)) < px) await sleep(30); await p.mouse.up(); };
  await hold('ArrowRight', 500); await hold(' ', 150); await sleep(500);
  const target = await p.evaluate(() => document.getElementById('stage').getBoundingClientRect().width * 0.68 + 14 - state.size * 1.5);
  await reach(target); await sleep(150);
  await hold('ArrowUp', 1500); await hold('z', 200); await sleep(500);
  await hold('ArrowDown', 1800); await hold('ArrowLeft', 500); await hold('x', 150); await sleep(500); await hold('c', 150); await sleep(700);

  // ---- scene 5: export ----
  await cap('4. EXPORT FOR GODOT'); const ex = await p.locator('#pExp').boundingBox(); await wheel(ex.y - 520, 1300); await sleep(300);
  const sh = await p.locator('#expZip').boundingBox(); if (sh.y > 1500) await wheel(sh.y - 1400, 500);
  await sleep(1800); mark('end'); await cap('');
  await sleep(300); await p.close(); await ctx.close(); await b.close();
  fs.writeFileSync('marks.json', JSON.stringify(marks, null, 1));
  const f = fs.readdirSync('rec').find(x => x.endsWith('.webm')); fs.renameSync('rec/' + f, 'rec/clip.webm'); console.log(JSON.stringify(marks));
})();
