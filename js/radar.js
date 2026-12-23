/* CRT radar, laid out like the training simulator used in class: six knobs, green screen, MARPA, guard zone, joystick. */
{
  const CW = 580, CH = 622, CX = 290, CY = 320, R = 266, S = 2 * R + 8, N = 720, CELLS = 190, RNG = [.25, .5, 1, 2, 4, 8, 16, 32], GR = '#2fe04a', arc = d => d >= 5 ? 2.4 : d >= 1 ? 2.4 + (5 - d) * 6 : Math.min(180, 27 + (1 - d) * 200);
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  function create(host) {
    const s = { mode: 'off', warm: 0, ri: 5, brill: .92, gain: .56, tune: .6, sea: .5, rain: 0, ftc: 0, up: 'N', rings: false, hm: 0, exp: false, ir: false, trails: false, ev: false, ebl: 0, vrm: 2, cx: 1, cy: 1, adj: null, gz: null, trk: [], sel: null, alarm: false, seaState: .5, rainCell: null, sart: null, jam: false };
    const w = new World({ own: { hdg: 30, spd: 8 }, tg: [{ n: 'A', x: 3, y: 3.4, cog: 215, sog: 11, rcs: .82 }, { n: 'B', x: -3.4, y: 1.2, cog: 100, sog: 5, rcs: .75 }, { n: 'BUOY', x: .5, y: -1.5, cog: 0, sog: 0, rcs: .62 }] });
    const KN = [['brill', 'BRILLIANCE'], ['gain', 'GAIN'], ['tune', 'TUNE'], ['sea', 'SEA'], ['rain', 'RAIN'], ['ftc', 'FTC']];
    const B = (k, l) => `<button class="rb" data-k="${k}">${l}</button>`, G = (t, part, ...b) => `<fieldset data-part="${part}"><legend>${t}</legend>${b.map(x => B(...x)).join('')}</fieldset>`;
    const root = el(`<div><div class="crt"><div class="ck">${KN.map(([k, l]) => `<fieldset data-part="${k}"><legend>${l}</legend><div data-n="${k}"></div></fieldset>`).join('')}
      <p><b>CRT radar</b><span id="rs"></span><span id="rt"></span></p><button class="rb" data-k="tx" data-part="tx">TRANSMIT/<br>STANDBY</button><button class="rpw" data-k="pwr" data-part="pwr" aria-label="POWER"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v8M7 6.5a7.5 7.5 0 1 0 10 0"/></svg></button></div>
      <div class="cs" data-part="ppi"><canvas role="img" aria-label="מסך המכ&quot;ם"></canvas></div>
      <div class="cb">${G('RANGE', 'range', ['rp', '<big>+</big>'], ['rm', '<big>−</big>'])}${G('HEADING MODE', 'mode', ['hu', 'HEAD UP'], ['nu', 'NORTH UP'])}${G('SCREEN', 'screen', ['rings', 'RINGS ON/OFF'], ['shm', 'HIDE SHM'])}${G('TARGETS', 'targets', ['exp', 'EXPANSION'], ['ir', 'INT REJ'], ['wk', 'WAKES'], ['cwk', 'CLEAR WAKES'])}${G('VRM/EBL', 'ebl', ['ev', 'SHOW/CHANGE'], ['evx', 'HIDE'])}${G('GUARD ZONE', 'guard', ['gz', 'SHOW/CHANGE'], ['gzx', 'HIDE'])}${G('MARPA', 'marpa', ['acq', 'ACQUIRE TARGET'], ['sel', 'SELECT TARGET'], ['ctg', 'CANCEL TARGET'], ['call', 'CANCEL ALL TARGETS'])}<div class="ec" data-part="enter">${B('ent', 'ENTER')}${B('can', 'CANCEL')}</div>
      <div class="joy" data-part="joy" tabindex="0" role="application" aria-label="ידית הסמן. מקשי החצים מזיזים אותו"><i></i>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<u style="transform:rotate(${a}deg) translateY(-32px)">▲</u>`).join('')}</div></div></div></div>`);
    const hs = helm(w); root.append(hs); host.append(root);
    const cv = $('canvas', root), c = scr(cv, CW, CH), mk = () => { const e = document.createElement('canvas'); e.width = e.height = S; return e; }, pic = mk(), g = pic.getContext('2d'), tr = mk(), tg = tr.getContext('2d');
    const K = {}; for (const [k, l] of KN) K[k] = knob($(`[data-n=${k}]`, root), { label: l, val: s[k], step: .04, on: v => s[k] = v });
    const range = () => RNG[s.ri], off = () => s.up === 'H' ? w.own.hdg : 0, clear = () => { g.clearRect(0, 0, S, S); tg.clearRect(0, 0, S, S); }; let sweep = 0, vec = null, held = 0;
    const cur = () => ({ rng: Math.hypot(s.cx, s.cy), brg: norm(Math.atan2(s.cx, s.cy) / RAD) }), rel = b => norm(b - w.own.hdg);
    const put = (b, r) => { r = Math.min(r, range()); s.cx = r * Math.sin(b * RAD); s.cy = r * Math.cos(b * RAD); if (s.adj === 'ebl') { s.ebl = norm(b); s.vrm = r; } };
    const move = (dx, dy) => { const q = cur(), a = (q.brg - off()) * RAD, u = range() / R, x = q.rng * Math.sin(a) + dx * u, y = q.rng * Math.cos(a) - dy * u; put(norm(Math.atan2(x, y) / RAD + off()), Math.hypot(x, y)); };
    /* joystick: hold it towards a direction and the cursor speeds up; the screen itself can also be clicked */
    const joy = $('.joy', root), aim = e => { const r = joy.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, l = Math.hypot(x, y); vec = l < .08 ? [0, 0] : [x / l, y / l]; joy.firstChild.style.transform = `translate(${vec[0] * 7}px,${vec[1] * 7}px)`; };
    const grab = (e, go, end) => { let d = false; e.addEventListener('pointerdown', v => { d = true; try { e.setPointerCapture(v.pointerId); } catch (x) { } v.preventDefault(); go(v); }); e.addEventListener('pointermove', v => d && go(v)); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { d = false; end?.(); }); };
    grab(joy, v => { if (!vec) { held = 0; joy.focus({ preventScroll: true }); } aim(v); if (!held) move(vec[0] * 2, vec[1] * 2); }, () => { vec = null; joy.firstChild.style.transform = ''; });
    joy.addEventListener('keydown', e => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); const n = e.repeat ? 7 : 2; move(d[0] * n, d[1] * n); } else if (e.key === 'Enter') press('ent'); });
    grab(cv, v => { if (s.mode !== 'tx') return; const r = cv.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * CW - CX, y = CY - (v.clientY - r.top) / r.height * CH; if (Math.hypot(x, y) <= R + 6) put(norm(Math.atan2(x, y) / RAD + off()), Math.hypot(x, y) / R * range()); });
    // distance to the coast along a bearing
    function land(b) {
      const dx = Math.sin(b * RAD), dy = Math.cos(b * RAD), ox = w.own.x, oy = w.own.y; let best = 1e9;
      for (let i = 0; i < COAST.length - 1; i++) { const [ax, ay] = COAST[i], [bx, by] = COAST[i + 1], ex = bx - ax, ey = by - ay, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) continue; const t = ((ax - ox) * ey - (ay - oy) * ex) / D, u = ((ax - ox) * dy - (ay - oy) * dx) / D; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t; }
      return best;
    }
    function spoke(i) {
      const b = i * 360 / N, rg = range(), cell = rg / CELLS, scrA = (b - off() - 90) * RAD, da = 360 / N * RAD * 1.2, M = S / 2;
      g.save(); g.translate(M, M); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 3, scrA - da / 2, scrA + da / 2); g.fill(); g.globalCompositeOperation = 'source-over';
      const L0 = land(b), jag = hash(i >> 2, 7), L = L0 + (jag - .5) * .03 * rg, th = rg * (.014 + .02 * hash(i >> 3, 3)) + .03, tune = Math.exp(-(((s.tune - .6) / .22) ** 2)), T = w.tg.map(t => ({ t, ...w.rel(t) })), sr = s.sart && w.rel(s.sart), ex = s.exp ? 1.9 : 1;
      let avg = 0;
      for (let k = 1; k < CELLS; k++) {
        const r = k * cell; let v = 0;
        if (r >= L && r < L + th) v = .98 - Math.random() * .22; else if (r >= L + th && r < L + .16 * rg + .4 && hash(i >> 2, k >> 1) > .93) v = .62 - (r - L) / rg * 1.6;
        if (r < L0 + .1) for (const q of T) { const bw = Math.max(1.6, 2.2 / Math.max(q.rng, .4)) * ex, dl = Math.max(.05, cell * 2.2) * ex; if (Math.abs(r - q.rng) < dl && Math.abs(diff(b, q.brg)) < bw) v = Math.max(v, q.t.rcs * (1 - q.rng / 60) + (Math.random() - .5) * .06); }
        if (sr) {                                             // 12 dots, 0.64 NM apart, outward from the SART; arcs when close
          const hw = arc(sr.rng), j = (r - sr.rng) / .64, n = Math.round(j);
          if (n >= 0 && n < 12 && Math.abs(j - n) * .64 < Math.max(.09, cell * .9) && Math.abs(diff(b, sr.brg)) < hw) v = Math.max(v, .8 - n * .012);
        }
        if (s.rainCell) { const q = s.rainCell, dx = r * Math.sin(b * RAD) - q.x, dy = r * Math.cos(b * RAD) - q.y, d = Math.hypot(dx, dy) / q.r; if (d < 1) v = Math.max(v - s.rain * .16, Math.random() * .85 * (1 - d * d * .5) - s.rain * .75 - s.ftc * .45); }
        const raw = v; v = v - s.ftc * .75 * avg; avg = avg * .75 + raw * .25;                // FTC keeps the leading edge of long echoes
        v = v * tune - s.rain * .08; if (s.jam && !s.ir && (k * 5 + i * 3) % 163 < 4) v = Math.max(v, .78);
        const clut = Math.random() * s.seaState * 1.75 * Math.exp(-r / 1.1); v = Math.max(v, clut) - s.sea * .95 * Math.exp(-r / 1.2);
        v = Math.max(v, Math.random() * .36) + (s.gain - .5) * 1.05;
        if (v > .45) { const q = clamp((v - .45) / .4, 0, 1); g.fillStyle = q > .55 ? '#35f552' : q > .25 ? '#22b93a' : '#127524'; const r0 = r / rg * R; g.beginPath(); g.arc(0, 0, r0 + R / CELLS * .65, scrA - da / 2, scrA + da / 2); g.arc(0, 0, Math.max(0, r0 - R / CELLS * .65), scrA + da / 2, scrA - da / 2, true); g.fill(); }
      }
      g.restore();
    }
    const P = (b, r) => { const a = (b - off() - 90) * RAD, q = r / range() * R; return [CX + q * Math.cos(a), CY + q * Math.sin(a)]; };
    const t1 = (t, x, y, al = 'left', px = 14) => { c.font = `700 ${px}px Verdana,"DejaVu Sans",Arial,sans-serif`; c.fillStyle = GR; c.textAlign = al; c.fillText(t, x, y); };
    const inZone = (rb, r) => { const z = s.gz; return z && z.a2 != null && norm(rb - z.a1) <= norm(z.a2 - z.a1) && r >= Math.min(z.r1, z.r2) && r <= Math.max(z.r1, z.r2); };
    function draw() {
      const lit = { tx: s.mode === 'tx', hu: s.up === 'H', nu: s.up === 'N', rings: s.rings, exp: s.exp, ir: s.ir, wk: s.trails, ev: s.adj === 'ebl', gz: s.adj?.[0] === 'g' };
      for (const k in lit) $(`[data-k=${k}]`, root).classList.toggle('lit', s.mode !== 'off' && lit[k]);
      $('#rs', root).textContent = s.mode === 'off' ? 'power off' : s.mode === 'tx' ? 'transmitting' : s.warm < 1 ? 'warming up' : 'standby'; $('#rt', root).textContent = w.speed === 1 ? 'real time scale' : `time scale ×${w.speed}`; hs.upd();
      c.fillStyle = '#000'; c.fillRect(0, 0, CW, CH); if (s.mode === 'off') return;
      t1(`HDG ${w.own.hdg.toFixed(1)}°T`, 16, 24); t1(`SPEED ${w.own.spd.toFixed(1)}kn`, 16, 46);
      t1('TUNING', CX + 45, 12, 'center', 10); const tq = Math.exp(-(((s.tune - .6) / .22) ** 2)) * 11; c.strokeStyle = GR; c.lineWidth = 1; c.strokeRect(CX, 17, 91, 11); for (let i = 0; i < 11; i++) if (i < tq) c.fillRect(CX + 2 + i * 8, 19, 7, 7);
      t1(`RNG ${range()}nm`, CW - 14, 24, 'right'); t1(s.rings ? `RINGS ${range() / 4}nm` : 'RINGS OFF', CW - 14, 46, 'right'); t1(s.up === 'H' ? 'HEAD UP' : 'NORTH UP', CW - 14, 68, 'right'); t1('REL MOTION', CW - 14, 90, 'right');
      if (s.mode === 'tx') {
        c.save(); c.beginPath(); c.arc(CX, CY, R, 0, 7); c.clip(); if (s.trails) { c.globalAlpha = .6; c.drawImage(tr, CX - S / 2, CY - S / 2); c.globalAlpha = 1; } c.drawImage(pic, CX - S / 2, CY - S / 2);
        if (c.createConicGradient) { const q = c.createConicGradient((sweep * 360 / N - off() - 90) * RAD, CX, CY); q.addColorStop(0, 'rgba(0,0,0,.42)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(CX - R, CY - R, 2 * R, 2 * R); } c.restore();
      }
      c.strokeStyle = GR; c.fillStyle = GR; c.lineWidth = 1;
      for (let a = 0; a < 360; a += 2) { const q = (a - 90) * RAD, l = a % 10 ? 2 : 6; c.beginPath(); c.moveTo(CX + R * Math.cos(q), CY + R * Math.sin(q)); c.lineTo(CX + (R - l) * Math.cos(q), CY + (R - l) * Math.sin(q)); c.stroke(); if (a % 10 === 0) t1(String(a), CX + (R - 17) * Math.cos(q), CY + (R - 17) * Math.sin(q) + 4, 'center', 11); }
      if (s.mode === 'stby') { t1(s.warm < 1 ? 'WARMING UP ' + Math.ceil((1 - s.warm) * 120) + ' s' : 'STANDBY', CX, CY - 8, 'center', 26); if (s.warm >= 1) t1('PRESS TRANSMIT', CX, CY + 24, 'center', 16); return shade(); }
      if (s.rings) for (let i = 1; i < 4; i++) { c.globalAlpha = .7; c.beginPath(); c.arc(CX, CY, R * i / 4, 0, 7); c.stroke(); c.globalAlpha = 1; }
      if (!(s.hm > 0)) { c.beginPath(); c.moveTo(CX, CY); c.lineTo(...P(w.own.hdg, range())); c.stroke(); }
      const dash = f => { c.setLineDash([6, 4]); c.beginPath(); f(); c.stroke(); c.setLineDash([]); };
      if (s.ev) { dash(() => { c.moveTo(CX, CY); c.lineTo(...P(s.ebl, range())); }); dash(() => c.arc(CX, CY, Math.min(s.vrm / range(), 1) * R, 0, 7)); }
      const q = cur(), [mx, my] = P(q.brg, q.rng); c.beginPath(); c.moveTo(mx - 9, my); c.lineTo(mx + 9, my); c.moveTo(mx, my - 9); c.lineTo(mx, my + 9); c.stroke();
      if (s.gz) { const z = s.gz, a2 = z.a2 ?? rel(q.brg), r2 = z.r2 ?? q.rng, f = R / range(), h = (w.own.hdg - off() - 90), A = (z.a1 + h) * RAD, Z = A + norm(a2 - z.a1) * RAD; dash(() => { c.arc(CX, CY, Math.min(z.r1 * f, R), A, Z); c.arc(CX, CY, Math.min(r2 * f, R), Z, A, true); c.closePath(); }); }
      const blink = performance.now() % 600 < 330;
      for (const k of s.trk) {
        const p = w.rel(k.t); if (p.rng > range()) continue; const [x, y] = P(p.brg, p.rng), on = k.age >= 5; c.lineWidth = 1.6;
        if (on && !(s.danger(k) && !blink)) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke(); } else if (!on) dash(() => c.rect(x - 9, y - 9, 18, 18)); if (k === s.sel) c.strokeRect(x - 13, y - 13, 26, 26); t1(String(k.id), x + 16, y - 9, 'left', 12);
        if (on) { const v = w.vel(), u = .1, dx = (k.t.sog * Math.sin(k.t.cog * RAD) - v.vx) * u, dy = (k.t.sog * Math.cos(k.t.cog * RAD) - v.vy) * u, X = p.dx + dx, Y = p.dy + dy; c.beginPath(); c.moveTo(x, y); c.lineTo(...P(norm(Math.atan2(X, Y) / RAD), Math.hypot(X, Y))); c.stroke(); } c.lineWidth = 1;
      }
      const y0 = CH - 9, st = { ebl: 'MOVE EBL/VRM', gz1: 'ZONE: CORNER 1', gz2: 'ZONE: CORNER 2' }[s.adj]; if (s.alarm) { if (blink) t1('GUARD ALARM', 16, 68); } else if (st) t1(st, 16, 68, 'left', st.length > 12 ? 11 : 12);
      if (s.ev) { t1(`EBL ${rel(s.ebl).toFixed(1)}° R`, 6, y0 - 60, 'left', 13); t1(`VRM ${s.vrm.toFixed(2)}nm`, 6, y0 - 40, 'left', 13); } t1(`CURSOR BRG ${rel(q.brg).toFixed(1)}° R`, 6, y0 - 20, 'left', 13); t1(`CURSOR RNG ${q.rng.toFixed(2)}nm`, 6, y0, 'left', 13);
      const k = s.sel, X = CW - 6; if (!k) t1('TARGET UNSELECTED', X, y0, 'right', 13); else { const p = w.rel(k.t), z = w.cpa(k.t), on = k.age >= 5; t1('TARGET ' + k.id, X, y0 - 60, 'right', 13); t1(`${rel(p.brg).toFixed(0)}° R ${p.rng.toFixed(2)}nm`, X, y0 - 40, 'right', 13); t1(on ? `CSE ${deg3(k.t.cog)}T SPD ${k.t.sog.toFixed(1)}` : 'ACQUIRING', X, y0 - 20, 'right', 13); if (on) t1(z.tcpa > 0 ? `CPA ${z.cpa.toFixed(2)} TCPA ${z.tcpa.toFixed(0)}min` : 'CPA PASSED', X, y0, 'right', 13); }
      shade();
    }
    const shade = () => { c.fillStyle = `rgba(0,0,0,${(1 - s.brill) * .9})`; c.fillRect(0, 0, CW, CH); };
    s.danger = k => { const z = w.cpa(k.t); return z.tcpa > 0 && z.tcpa < 30 && z.cpa < .5; };
    function press(k) {
      if (k === 'pwr') { s.mode = s.mode === 'off' ? 'stby' : 'off'; s.warm = 0; s.adj = null; s.trk = []; s.sel = null; clear(); }
      if (s.mode === 'off') return;
      if (k === 'tx') { if (s.mode === 'tx') s.mode = 'stby'; else if (s.warm >= 1) s.mode = 'tx'; else snd.beep(300, 150); clear(); }
      if (s.mode !== 'tx') return;
      const no = () => snd.beep(300, 150), q = cur();
      if (k === 'rp' || k === 'rm') { const n = clamp(s.ri + (k === 'rp' ? 1 : -1), 0, RNG.length - 1); if (n === s.ri) no(); else { s.ri = n; clear(); put(q.brg, q.rng); } }
      if (k === 'hu' || k === 'nu') { const u = k === 'hu' ? 'H' : 'N'; if (u !== s.up) { s.up = u; clear(); } }
      if (k === 'rings') s.rings = !s.rings; if (k === 'shm') s.hm = 3; if (k === 'exp') s.exp = !s.exp; if (k === 'ir') s.ir = !s.ir; if (k === 'wk') s.trails = !s.trails; if (k === 'cwk') tg.clearRect(0, 0, S, S);
      if (k === 'ev') { if (s.ev) put(s.ebl, s.vrm); s.ev = true; s.adj = 'ebl'; if (s.gz?.a2 == null) s.gz = null; const z = cur(); s.ebl = z.brg; s.vrm = z.rng; } if (k === 'evx') { s.ev = false; if (s.adj === 'ebl') s.adj = null; }
      if (k === 'gz') { s.gz = null; s.adj = 'gz1'; s.alarm = false; s.inz = new Set(); } if (k === 'gzx') { s.gz = null; s.alarm = false; if (s.adj !== 'ebl') s.adj = null; }
      if (k === 'ent') { if (s.adj === 'ebl') s.adj = null; else if (s.adj === 'gz1') { s.gz = { a1: rel(q.brg), r1: q.rng }; s.adj = 'gz2'; } else if (s.adj === 'gz2') { s.gz.a2 = rel(q.brg); s.gz.r2 = q.rng; s.adj = null; s.inz = new Set(); } }
      if (k === 'can') { if (s.alarm) s.alarm = false; else { if (s.adj?.[0] === 'g') s.gz = null; s.adj = null; } }
      const close = (list, f) => list.map(x => { const p = w.rel(f(x)); return [Math.hypot(p.dx - s.cx, p.dy - s.cy), x]; }).sort((a, b) => a[0] - b[0])[0];
      if (k === 'acq') { const n = close(w.tg, x => x); if (!n || n[0] > range() * .06) no(); else { let e = s.trk.find(x => x.t === n[1]); if (!e) { let id = 1; while (s.trk.some(x => x.id === id)) id++; s.trk.push(e = { t: n[1], id, age: 0 }); } s.sel = e; } }
      if (k === 'sel') { const n = s.trk.length && close(s.trk, x => x.t); if (!n) no(); else s.sel = n[0] < range() * .08 ? n[1] : s.trk[(s.trk.indexOf(s.sel) + 1) % s.trk.length]; }
      if (k === 'ctg') { if (s.sel) { s.trk = s.trk.filter(x => x !== s.sel); s.sel = null; } else no(); } if (k === 'call') { s.trk = []; s.sel = null; }
    }
    root.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { snd.click(); press(k); draw(); } });
    let tt = 0, bt = 0; draw();
    const api = {
      s, w, K, press, range, inZone, put,
      point(q) { if (s.adj !== 'ebl') press('ev'); put(q.brg, q.rng); press('ent'); },
      set(o) { for (const k in o) { s[k] = o[k]; K[k]?.set(o[k], true); } },
      ready() { s.mode = 'tx'; s.warm = 1; clear(); for (let i = 0; i < N; i++) spoke(i); draw(); },
      tick(dt) {
        w.step(dt); if (s.hm > 0) s.hm -= dt; if (s.mode === 'stby') s.warm = Math.min(1, s.warm + dt / 6);
        if (s.mode === 'tx') {
          if (vec) { held += dt; const v = held < .25 ? 0 : Math.min(30 + held * 90, 210); move(vec[0] * v * dt, vec[1] * v * dt); }
          for (const k of s.trk) k.age += dt;
          if (s.gz?.a2 != null) for (const t of w.tg) { const p = w.rel(t), i = inZone(rel(p.brg), p.rng); if (i && !s.inz.has(t)) { s.inz.add(t); s.alarm = true; } else if (!i) s.inz.delete(t); }
          if (s.alarm && (bt += dt) > .9) { bt = 0; snd.beep(1900, 250); }
          const n = Math.min(N, Math.round(N * dt / 2.5)); for (let i = 0; i < n; i++) { sweep = (sweep + 1) % N; spoke(sweep); }
          if ((tt += dt * w.speed) > 25) { tt = 0; tg.fillStyle = '#1d8f33'; for (const t of w.tg) { const q = w.rel(t), a = (q.brg - off() - 90) * RAD, r = q.rng / range() * R; if (r < R) { tg.beginPath(); tg.arc(S / 2 + r * Math.cos(a), S / 2 + r * Math.sin(a), 3, 0, 7); tg.fill(); } } }
        }
        draw();
      }
    };
    return api;
  }
  const T = (s, n) => s.w.rel(s.w.tg.find(t => t.n === n));
  const near = (s, q, b = 3, r = .2) => s.s.ev && Math.abs(diff(s.s.ebl, q.brg)) < b && Math.abs(s.s.vrm - q.rng) < r;

  const T0 = (s, n) => s.w.tg.find(t => t.n === n);
  DEV.push({
    id: 'radar', name: 'מכ"ם', short: 'גילוי ומדידה', title: 'מכ"ם: מגלה כיוון ומרחק',
    intro: 'שולח גלים אלקטרומגנטיים ומציג את מה שחוזר, סביב הספינה. כאן תכוונן תמונה עד שמצוף קטן יוצא מתוך הרעש, תמדוד כיוון ומרחק ותזהה סכנת התנגשות.',
    art: `<svg viewBox="0 0 130 100"><rect x="5" y="8" width="120" height="84" rx="4" fill="#5f7276"/><rect x="24" y="13" width="70" height="74" fill="#000"/><circle cx="59" cy="50" r="32" fill="none" stroke="#2fe04a" stroke-dasharray="1 2"/><circle cx="59" cy="50" r="16" fill="none" stroke="#2fe04a" stroke-dasharray="3 2"/><path d="M59 50 89 60" stroke="#2fe04a"/><path d="M43 24q14 10 24 12t20 12M34 58q12 0 18 8t26 8M47 60q4 8 2 18" fill="none" stroke="#35f552" stroke-width="3" stroke-dasharray="3 1"/>${[0,1,2,3,4].map(i=>`<circle cx="14.500" cy="${18+i*12}" r="4" fill="#1b1e1f"/>`).join('')}<circle cx="14.500" cy="82" r="5" fill="#ff4b2b"/>${[0,1,2,3,4,5].map(i=>`<path d="M98 ${14+i*9}h11v6h-11zM112 ${14+i*9}h11v6h-11z" fill="#2b2a27"/>`).join('')}<circle cx="110" cy="79" r="9" fill="#17191a"/></svg>`,
    create, demo(s) { s.ready(); },
    parts: {
      ppi: ['המסך', 'הספינה שלך במרכז. הקו הרציף מהמרכז הוא קו החרטום (<bdi>SHM</bdi>). למעלה: כיוון, מהירות, כוונון, טווח ומצב התצוגה. למטה: <bdi>EBL</bdi>, <bdi>VRM</bdi>, הסמן, ונתוני המטרה שנבחרה. האות <bdi>R</bdi> פירושה כיוון <b>יחסי</b> לחרטום, ו-<bdi>T</bdi> פירושה אמיתי. אפשר גם ללחוץ על המסך כדי להזיז את הסמן.'],
      pwr: ['POWER', 'מפעיל ומכבה. מכבוי לדולק המערכת מתחממת כמה דקות עד שהיא מוכנה. כאן זה מקוצר.'],
      tx: ['TRANSMIT / STANDBY', 'במצב <bdi>STANDBY</bdi> המכשיר מוכן לשידור אך אינו משדר. בלחיצה הוא מתחיל לעבוד מיד.'],
      brill: ['BRILLIANCE', 'בהירות הצג. בלילה מחלישים, כדי לא לפגוע בראיית הלילה.'],
      gain: ['GAIN', 'רגישות המקלט. מעלים עד שמופיע רקע עדין של נקודות, ומורידים מעט. נמוך מדי: מטרות חלשות נעלמות. גבוה מדי: הן טובעות ברעש.'],
      tune: ['TUNE', 'מתאים את תדר המקלט לתדר המדויק של המשדר. מכוונים עד שהפס <bdi>TUNING</bdi> שבראש המסך מלא ככל האפשר. אם כל התמונה חלשה, בודקים קודם כאן.'],
      sea: ['SEA: מנחת גלי ים (STC)', 'מפחית החזרות מגלים ליד הספינה. חזק מדי מוחק גם מטרות בעלות החזר חלש, כמו סירות ומצופים קרובים.'],
      rain: ['RAIN: מנחת גשם', 'מחליש את ההחזרות מאזור הגשם, כדי שמטרות בתוכו יבלטו. מחזירים לאפס כשהגשם חולף.'],
      ftc: ['FTC', 'משאיר רק את הקצה הקדמי של כל החזר, ולכן מפרק כתמים רחבים כמו גשם. בכיתה מלמדים אותו כמנחת הגשם. כאן הוא כפתור נפרד שעובד יחד עם <bdi>RAIN</bdi>. גם אותו מחזירים לאפס.'],
      range: ['RANGE', 'פלוס מגדיל את הטווח, מינוס מקטין. מ-0.25 עד 32 מייל. בכל טווח משתנים גם תדר השידור ופרמטרים נוספים.'],
      mode: ['HEADING MODE', '<bdi>HEAD UP</bdi>: למעלה תמיד החרטום, והכיוונים יחסיים אליו. <bdi>NORTH UP</bdi>: למעלה הצפון. לשם כך המכ"ם חייב להיות מחובר ל-<bdi>GPS</bdi> או לגירו.'],
      screen: ['SCREEN', '<bdi>RINGS ON/OFF</bdi>: טבעות טווח קבועות, רבע טווח בין אחת לשנייה. <bdi>HIDE SHM</bdi>: מעלים לרגע את קו החרטום (<bdi>HM</bdi>), כדי לראות מטרה קטנה שמסתתרת מתחתיו.'],
      targets: ['TARGETS', '<bdi>EXPANSION</bdi>: מגדיל את ההחזרים כדי שיהיה קל לראות אותם. <bdi>INT REJ</bdi>: מבטל הפרעות ממכ"מים אחרים (<bdi>IR</bdi>). <bdi>WAKES</bdi>: שובל של מיקומי המטרות יחסית אליך. שובל שמצביע אל המרכז הוא מסלול התנגשות. <bdi>CLEAR WAKES</bdi> מוחק אותו.'],
      ebl: ['VRM/EBL', '<bdi>EBL</bdi> הוא קו כיוון ו-<bdi>VRM</bdi> טבעת מרחק. לחץ <bdi>SHOW/CHANGE</bdi>, הזז את שניהם אל המטרה עם הידית, ולחץ <bdi>ENTER</bdi> כדי לקבע. ה-<bdi>EBL</bdi> מוצג יחסית לחרטום. כיוון אמיתי = <bdi>HDG + EBL</bdi>, ואם יצא מעל 360 מחסירים 360.'],
      guard: ['GUARD ZONE', 'אזור שמירה: התראה כשמטרה נכנסת אליו. <bdi>SHOW/CHANGE</bdi>, סמן לפינה השמאלית ו-<bdi>ENTER</bdi>, סמן לפינה הימנית ו-<bdi>ENTER</bdi>. האזור נמתח מהפינה הראשונה עם כיוון השעון. <bdi>CANCEL</bdi> משתיק את ההתראה.'],
      marpa: ['MARPA', 'מעקב מטרות. שים את הסמן על מטרה ולחץ <bdi>ACQUIRE TARGET</bdi>. אחרי חישוב קצר מוצגים קורס (<bdi>CSE</bdi>), מהירות, קרבה מרבית (<bdi>CPA</bdi>) והזמן אליה (<bdi>TCPA</bdi>). הקו מהמטרה הוא התנועה היחסית שלה ב-6 דקות. במכשיר אמיתי צריך להמתין עד שהחישוב מתייצב.'],
      enter: ['ENTER / CANCEL', '<bdi>ENTER</bdi> מקבע את מה שהזזת. <bdi>CANCEL</bdi> יוצא בלי לקבע, ומשתיק התראה.'],
      joy: ['ידית הסמן', 'לחץ והחזק לכיוון הרצוי. לחיצה קצרה מזיזה מעט, והחזקה מאיצה. עובדים גם מקשי החצים.'],
      helm: ['הגה וזמן', 'משנה הפלגה ומאיץ זמן, כדי לראות איך כיוון המטרה משתנה. הפס הזה שייך לסימולטור ולא למכ"ם.']
    },
    learn: [
      ['שימושים', '<ul><li><b>בטיחות השיט</b>: מניעת התנגשות ופינוי דרך בכל תנאי ראות.</li><li><b>חיפוש והצלה</b>: זיהוי כלי במצוקה, <bdi>SART</bdi>, משואות אישיות ומחזירי הד.</li><li><b>ניווט</b>: טווחים ותכווינים לעצמים שמזוהים גם בצג וגם במפה. החיתוך שלהם נותן מיקום.</li><li><b>ניתוב</b>: צורות חוף, איים ומצופים, במעברים צרים, במעגנות ובנמלים.</li><li><b>גרירה ושיט בשיירה</b>: השגחה רצופה על המרחק.</li></ul>'],
      ['מדידת הטווח', '<p>זמן הלוך ושוב של הגל, כפול מהירות האור, חלקי 2.</p><pre>R = V x (t1 + t2) / 2\nV = 3 x 10^8 m/s</pre><p>את הכיוון נותנת זווית האנטנה, שמסתובבת 360 מעלות.</p>'],
      ['תכונות הגלים: ענני"מ', '<ul><li><b>ע</b>מיד בתנאי מזג אוויר קשים</li><li><b>נ</b>ע בקו ישר</li><li><b>נ</b>ע במהירות קבועה וידועה</li><li><b>י</b>כולת ריכוז</li><li><b>מ</b>וחזר מעצמים, בעיקר מתכתיים</li></ul>'],
      ['מבנה המכ"ם', '<ul><li><b>משדר</b>: יוצר את הפולסים האלקטרומגנטיים. התדר משפיע על הטווח ועל הרזולוציה.</li><li><b>מקלט</b>: קולט את הגל החוזר, מחשב מיקום וטווח ומעביר לצג.</li><li><b>מפסק שידור/קליטה</b>: לא ניתן לשדר ולקלוט יחד, כי הקולטנים יישרפו.</li><li><b>אנטנה</b>: 24 סיבובים לדקה, אלומה של 15 עד 25 מעלות כלפי מעלה ומטה. ממקמים אותה גבוה ככל הניתן, בהתחשב במשקל.</li><li><b>גלבו</b> מוביל את הגלים, ו<b>גירו או GPS</b> נותנים את כיוון האנטנה, יחסי או אמיתי.</li></ul>'],
      ['תחומי תדרים', '<ul><li><b>L</b>, ‏<bdi>1-2 GHz</bdi>: זיהוי מטוסים וכלי שיט.</li><li><b>S</b>, ‏<bdi>2-4 GHz</bdi>: מכ"מי חיפוש, רוב כלי השיט.</li><li><b>C</b>, ‏<bdi>4-8 GHz</bdi>: ניווט ושימושים צבאיים.</li><li><b>X</b>, ‏<bdi>8-12 GHz</bdi>: חיפוש וניווט, יאכטות. בתחום הזה פועל ה-<bdi>SART</bdi>.</li><li><b>KU</b>, ‏<bdi>12-18 GHz</bdi>: טילים ולוויינים.</li></ul>'],
      ['שבירה ותופעת המנהרה', '<p>הגלים נשברים מעט באטמוספירה ומתעקמים עם כדור הארץ, ולכן אופק המכ"ם <b>גדול</b> יותר. ב<b>תופעת המנהרה</b> הגל נלכד בין שכבות אוויר ומתקדם בהחזרות, ואז מתגלות מטרות רחוקות מהרגיל.</p>'],
      ['סדר ההפעלה', '<ol><li><bdi>POWER</bdi>, והמתנה לחימום.</li><li><bdi>TRANSMIT</bdi>.</li><li><bdi>RANGE</bdi> מתאים. <bdi>BRILLIANCE</bdi> נוח.</li><li><bdi>GAIN</bdi> עד רקע עדין של נקודות.</li><li><bdi>TUNE</bdi> להחזר המרבי.</li><li><bdi>SEA</bdi> (<bdi>STC</bdi>), <bdi>RAIN</bdi> ו-<bdi>FTC</bdi> רק כמה שצריך.</li></ol>'],
      ['הפרעות על הצג', '<ul><li><b>הדי ים</b>: סביב מרכז הצג. מנחיתים ב-<bdi>STC</bdi>.</li><li><b>עננים וגשם</b>: כתם במקום שבו הגשם. מנחיתים ב-<bdi>FTC</bdi> וב-<bdi>RAIN</bdi>.</li><li><b>מכ"מים אחרים</b>: נקודות בספירלות. מבטלים ב-<bdi>INT REJ</bdi>.</li></ul><p><b>הסכנה בהנחתה מוגזמת</b>: ככל שמגבירים את המנחת, יורדת הרגישות למטרות בעלות החזר חלש, והן נעלמות.</p>'],
      ['מה משפיע על הטווח והאיכות', '<ul><li><b>המכ"ם</b>: גובה האנטנה, עוצמת השידור, רוחב הפולס. פולס <b>צר</b>: הפרדה טובה וטווח קטן. פולס <b>רחב</b>: להפך.</li><li><b>המטרה</b>: גודל, וחומר. ככל שהוא מוליך טוב יותר, ההחזר חזק יותר.</li><li><b>הסביבה</b>: גשם, מצב הים, עיקום הקרניים.</li></ul><p>אלומה רחבה "מורחת" מטרות לצדדים: שני גופים סמוכים מתמזגים והתכווין פחות מדויק. לכן הטווח מדויק מהתכווין.</p>'],
      ['סכנת התנגשות', '<p><b>תכווין קבוע וטווח קטן: סכנת התנגשות.</b> מסמנים את המטרה שלוש פעמים בהפרש של 6 דקות ומחשבים קרבה מרבית. את זה מתרגלים בתחנה "תנועה יחסית". מכ"ם עם <bdi>ARPA</bdi> או <bdi>MARPA</bdi> מחשב הכול לבד, אחרי שמסמנים לו את המטרה.</p>'],
      ['מחזיר הד פסיבי', '<p>גוף מתכת מקופל שמחזיר את הגלים לכיוון שממנו באו. משתמשים בו כלים קטנים מעץ או מפיברגלס, שההחזר שלהם חלש.</p>']
    ],
    missions: [
      { t: 'הפעלה וכוונון', brief: 'המכ"ם כבוי והכוונונים מקולקלים. הפעל אותו וכוונן עד שהמצוף מדרום יתגלה.', setup(s) { s.w.own.spd = 0; s.set({ gain: .2, sea: 0, tune: .15, seaState: .75 }); }, end: 'המצוף נמצא מדרום לך, כ-1.6 מייל. עם sea גבוה מדי הוא היה נעלם.',
        steps: [{ t: 'הדלק והמתן לסוף החימום', ok: s => s.s.warm >= 1, hint: 'הלחצן האדום, ואז להמתין ל-STANDBY.' }, { t: 'התחל לשדר', ok: s => s.s.mode === 'tx', hint: 'TRANSMIT/STANDBY.' }, { t: 'עבור לטווח 4 מייל', ok: s => s.range() === 4, hint: 'RANGE, מינוס.' }, { t: 'העלה GAIN עד שמופיע רקע עדין של נקודות', ok: s => s.s.gain > .52 && s.s.gain < .68, hint: 'מעט מעל האמצע. אם המסך מלא נקודות, עברת.' }, { t: 'כוונן TUNE להחזרה החזקה ביותר', ok: s => Math.abs(s.s.tune - .6) < .09, hint: 'סובב לאט עד שהפס TUNING בראש המסך מלא. מעט ימינה מהאמצע.' }, { t: 'הורד את החזרות הגלים בלי למחוק את המצוף', ok: s => s.s.sea > .55 && s.s.sea < 1.01 && s.s.gain > .5 && s.s.gain < .7, hint: 'SEA מעט מעל האמצע.' }, { t: 'הנח EBL ו-VRM על המצוף', ok: s => near(s, T(s, 'BUOY'), 4, .15), hint: 'VRM/EBL SHOW/CHANGE, הזז עם הידית או לחץ על המצוף במסך. הוא כמעט ישר למטה, כ-1.6 מייל.' }] },
      { t: 'מדידת כיוון ומרחק', brief: 'מדוד כיוון ומרחק אל הספינה שממערב, בעזרת EBL ו-VRM.', setup(s) { s.ready(); s.w.tg[1].sog = 0; s.w.own.spd = 0; }, end: 'המרחק מהמכ"ם אמין יותר מהכיוון. לקביעת מיקום עדיף להצליב שני מרחקים או שלושה.',
        steps: [{ t: 'הצג EBL ו-VRM', ok: s => s.s.ev, hint: 'בקבוצה VRM/EBL, הלחצן SHOW/CHANGE.' }, { t: 'הבא אותם אל המטרה שממערב וקבע ב-ENTER', ok: s => near(s, T(s, 'B'), 2.5, .2) && !s.s.adj, hint: 'הזז עם הידית, או לחץ על המטרה במסך. היא משמאל, מעט למעלה. בסוף ENTER.' }, { t: 'מה המרחק במיילים?', num: s => T(s, 'B').rng, tol: .2, hint: 'שורת VRM למטה משמאל.' }, { t: 'מה הכיוון האמיתי אליה, במעלות?', num: s => T(s, 'B').brg, tol: 4, wrap: true, hint: 'ה-EBL מוצג יחסית לחרטום (R). חבר אליו את ה-HDG, ואם יצא מעל 360 החסר 360.' }, { t: 'עבור לתצוגת HEAD UP', ok: s => s.s.up === 'H', hint: 'HEADING MODE.' }, { t: 'מה מופיע עכשיו בראש המסך?', ask: ['כיוון החרטום', 'צפון אמיתי', 'צפון מגנטי', 'כיוון ה-EBL'], hint: 'HEAD פירושו חרטום.' }] },
      { t: 'האם יש סכנת התנגשות?', brief: 'ספינה מתקרבת מצפון-מזרח. קבע אם יש סכנת התנגשות, ופעל.', setup(s) { s.w.tg = [{ n: 'A', x: 3.6, y: 3.6, cog: 225, sog: 10, rcs: .85 }, { n: 'B', x: -3.4, y: 1.2, cog: 60, sog: 9, rcs: .75 }]; s.w.own.hdg = s.w.own.ord = 45; s.ready(); }, end: 'פנייה ימינה, גדולה וברורה: כך מורה תקנה 14 כששתי ספינות מנוע נפגשות חרטום מול חרטום.',
        steps: [{ t: 'הנח EBL על הספינה שבצפון-מזרח', ok: s => s.s.ev && Math.abs(diff(s.s.ebl, T(s, 'A').brg)) < 3, hint: 'SHOW/CHANGE. היא בדיוק על קו החרטום, אז אפשר להעלים אותו עם HIDE SHM.' }, { t: 'הפעל WAKES והאץ זמן עד שהמטרה במרחק פחות מ-4 מייל', ok: s => s.s.trails && T(s, 'A').rng < 4, hint: 'WAKES ואז ×10 או ×60. שים לב: האם היא נשארת על קו ה-EBL?' }, { t: 'מה המסקנה?', on: s => { s.w.speed = 1; }, ask: ['הכיוון קבוע והמרחק קטן: סכנת התנגשות', 'הכיוון קבוע ולכן היא עומדת במקום', 'המרחק קטן אבל אין סכנה כי היא מולנו', 'אי אפשר לדעת בלי AIS'], hint: 'כיוון קבוע + מרחק קטן.' }, { t: 'פנה ימינה 30° לפחות', ok: s => diff(s.w.own.hdg, 45) >= 29 && diff(s.w.own.hdg, 45) < 120, hint: 'שלוש לחיצות על +10.' }] },
      { t: 'מטרה בתוך גשם', brief: 'תא גשם מסתיר ספינה מצפון. נקה את התמונה ומדוד את הספינה.', setup(s) { s.w.tg = [{ n: 'A', x: .6, y: 3.6, cog: 90, sog: 0, rcs: .95 }]; s.w.own.spd = 0; s.s.rainCell = { x: .5, y: 3.4, r: 1.7 }; s.ready(); }, end: 'מחזירים את FTC לאפס כשהגשם עובר, אחרת מטרות חלשות יישארו מוסתרות. אותו דבר נכון ל-RAIN.',
        steps: [{ t: 'הגבר FTC ו-RAIN עד שהגשם נעלם והספינה נשארת', ok: s => s.s.rain + s.s.ftc > .8 && s.s.ftc > .1, hint: 'כל אחד בערך לאמצע הסיבוב.' }, { t: 'הנח EBL ו-VRM על הספינה', ok: s => near(s, T(s, 'A'), 3, .2), hint: 'כמעט ישר צפונה, קצת פחות מ-4 מייל.' }, { t: 'הגשם עבר. החזר את FTC ו-RAIN לאפס', on: s => { s.s.rainCell = null; }, ok: s => s.s.rain < .05 && s.s.ftc < .05, hint: 'סובב את שניהם עד הסוף שמאלה.' }] },
      { t: 'שורת נקודות על המסך', brief: 'משדר SART פועל באזור. אתר אותו ומדוד כיוון ומרחק אליו.', setup(s) { const [x, y] = [-2.9, -2.3]; s.s.sart = { x, y }; s.w.own.spd = 0; s.set({ sea: .7 }); s.ready(); }, end: 'הנקודה הקרובה למרכז היא מיקום המשדר. כשמתקרבים הנקודות הופכות לקשתות ואז למעגלים.',
        steps: [{ t: 'עבור לטווח 16 מייל כדי לראות את כל 12 הנקודות', ok: s => s.range() === 16, hint: 'RANGE, פלוס.' }, { t: 'הורד את SEA כדי לא למחוק את האות', ok: s => s.s.sea < .3, hint: 'סובב שמאלה, מתחת לשליש.' }, { t: 'הנח EBL ו-VRM על מיקום האסדה', ok: s => near(s, s.w.rel(s.s.sart), 3.5, .45), hint: 'האסדה בנקודה הקרובה ביותר למרכז, בדרום-מערב.' }, { t: 'מה המרחק מהנקודה הראשונה לאחרונה, בערך?', ask: ['כ-8 מייל', 'כ-1 מייל', 'כ-24 מייל', 'חצי מייל'], hint: '12 נקודות, כ-0.64 מייל ביניהן.' }] },
      { t: 'מכ"ם אחר מפריע', brief: 'המסך מתמלא נקודות בספירלות, ומשהו מסתתר מתחת לקו החרטום.', setup(s) { s.w.tg = [{ n: 'A', x: 0, y: 4, cog: 0, sog: 0, rcs: .62 }]; s.w.own.spd = 0; s.w.own.hdg = s.w.own.ord = 0; s.s.jam = true; s.ready(); }, end: 'כל הסמנים ניתנים להעלמה, כדי שלא יסתירו מטרה קטנה.',
        steps: [{ t: 'סלק את הדי המכ"ם האחר', ok: s => s.s.ir, hint: 'INT REJ. המתן לסיבוב מלא.' }, { t: 'העלם לרגע את קו החרטום', ok: s => s.s.hm > 0, hint: 'HIDE SHM.' }, { t: 'הנח EBL ו-VRM על המטרה שמתחתיו', ok: s => near(s, T(s, 'A'), 3, .25), hint: 'ישר לפנים, כ-4 מייל. אפשר ללחוץ על המטרה במסך.' }, { t: 'הנמך את הבהירות לשיט לילה', ok: s => s.s.brill < .6 && s.s.brill > .15, hint: 'BRILLIANCE, שמאלה. לא עד הסוף.' }] },
      { t: 'מעקב מטרות ב-MARPA', brief: 'שתי ספינות בסביבה. תן למכ"ם לעקוב אחריהן ולחשב מי מסוכנת.', setup(s) { s.w.tg = [{ n: 'A', x: 3.5, y: 4, cog: 224, sog: 10, rcs: .85 }, { n: 'B', x: -3.4, y: 1.2, cog: 45, sog: 5, rcs: .75 }]; s.w.own.hdg = s.w.own.ord = 45; s.ready(); }, end: 'CPA קטן יחד עם TCPA שמתקצר הוא סכנת התנגשות. החישוב נכון רק כל עוד שתי הספינות שומרות על קורס ומהירות.',
        steps: [{ t: 'שים את הסמן על הספינה שמצפון-מזרח ותפוס אותה', ok: s => s.s.trk.some(k => k.t.n === 'A'), hint: 'לחץ עליה במסך או הגע אליה עם הידית, ואז ACQUIRE TARGET.' }, { t: 'תפוס גם את הספינה שממערב', ok: s => s.s.trk.some(k => k.t.n === 'B'), hint: 'סמן עליה, ACQUIRE TARGET.' }, { t: 'בחר שוב את הספינה הראשונה והמתן לנתונים', ok: s => s.s.sel?.t.n === 'A' && s.s.sel.age >= 5, hint: 'סמן עליה, SELECT TARGET. הנתונים למטה מימין.' }, { t: 'מה ה-CPA שלה, במיילים?', num: s => s.w.cpa(T0(s, 'A')).cpa, tol: .1, hint: 'השורה התחתונה מימין.' }, { t: 'מי מהשתיים מסוכנת?', ask: ['הראשונה: ה-CPA שלה קטן והיא מתקרבת', 'השנייה: היא קרובה יותר עכשיו', 'שתיהן באותה מידה', 'אף אחת, כי שתיהן במעקב'], hint: 'עבור בין המטרות עם SELECT TARGET והשווה CPA.' }, { t: 'הפסק את המעקב אחרי כולן', ok: s => !s.s.trk.length, hint: 'CANCEL ALL TARGETS.' }] },
      { t: 'אזור שמירה', brief: 'שיט לילה עם צוות קטן. הגדר אזור שמירה לפני החרטום, כדי לקבל התראה על ספינה מתקרבת.', setup(s) { s.w.tg = [{ n: 'A', x: .25, y: 5.6, cog: 180, sog: 10, rcs: .85 }]; s.w.own.hdg = s.w.own.ord = 0; s.ready(); }, end: 'אזור שמירה הוא עזר בלבד. מטרה בעלת החזר חלש יכולה לחצות אותו בלי התראה.',
        steps: [{ t: 'התחל להגדיר אזור', ok: s => s.s.adj === 'gz1', hint: 'GUARD ZONE, הלחצן SHOW/CHANGE.' }, { t: 'קבע פינה ראשונה: משמאל לחרטום, במרחק 2 עד 4 מייל', ok: s => s.s.adj === 'gz2' && s.s.gz.a1 > 180 && s.s.gz.r1 >= 1.9 && s.s.gz.r1 <= 4.1, hint: 'סמן למעלה ומעט שמאלה, ואז ENTER. קרא את המרחק ב-CURSOR RNG. טעית? לחץ SHOW/CHANGE שוב.' }, { t: 'קבע פינה שנייה: מימין לחרטום, במרחק אחר', ok: s => s.s.gz?.a2 != null && s.s.gz.a2 < 180 && Math.abs(s.s.gz.r1 - s.s.gz.r2) > .4 && Math.max(s.s.gz.r1, s.s.gz.r2) < 5.2, hint: 'למעלה ומעט ימינה, למשל במרחק 4.5 מייל, ו-ENTER.' }, { t: 'האץ זמן והמתן להתראה', ok: s => s.s.alarm, hint: '×10 או ×60. ההתראה תופיע למעלה משמאל.' }, { t: 'השתק את ההתראה', on: s => { s.w.speed = 1; }, ok: s => !s.s.alarm, hint: 'CANCEL.' }, { t: 'מה אזור השמירה לא מחליף?', ask: ['תצפית רציפה', 'את הדלקת המכ"ם', 'את כפתור ה-RANGE', 'את ה-GPS'], hint: 'תקנה 5.' }] }
    ],
    quiz: [
      ['החרטום 110°, וה-EBL מראה 197° R. מה הכיוון האמיתי למטרה?', ['307°', '087°', '197°', '110°'], 'R פירושו יחסי לחרטום: 110 ועוד 197 הם 307.'],
      ['מה מודיע צירוף של CPA קטן ו-TCPA שמתקצר?', ['סכנת התנגשות', 'המטרה מתרחקת', 'המטרה עוגנת', 'המעקב אבד'], 'CPA: המרחק הקטן ביותר שיהיה ביניכם. TCPA: כמה זמן עד אליו.'],
      ['מה צריך לעשות לפני ACQUIRE TARGET?', ['להביא את הסמן אל המטרה', 'להעביר ל-STANDBY', 'להעלים את ה-EBL', 'לכבות את INT REJ'], 'MARPA עוקב רק אחרי מטרות שסימנת לו.'],
      ['מטרה בכיוון קבוע ומרחקה קטן. מה המשמעות?', ['סכנת התנגשות', 'המטרה מתרחקת', 'המטרה עוגנת', 'החזרה כפולה'], 'כיוון קבוע ומרחק קטן הם הסימן הקלאסי לסכנת התנגשות.'],
      ['היכן על הצג מופיעות הפרעות מגלי הים, ומה מנחית אותן?', ['סביב המרכז, SEA (STC)', 'בשולי הצג, FTC', 'על קו החרטום, HIDE SHM', 'בכל הצג, BRILLIANCE'], 'STC = ANTI CLUTTER SEA. עודף ממנו מוחק סירות קטנות קרובות.'],
      ['איזה תדר מפעיל SART?', ['X-band, ‏9 GHz', 'S-band, ‏3 GHz', 'VHF', '406 MHz'], 'מכ"ם S-band לא יראה SART.'],
      ['מה מודדים ב-VRM?', ['מרחק', 'כיוון', 'מהירות', 'גובה גל'], 'VRM: טבעת מרחק משתנה. EBL: קו כיוון.'],
      ['כל התמונה חלשה אף שה-GAIN תקין. מה בודקים?', ['TUNE', 'EBL', 'NORTH UP', 'WAKES'], 'TUNE מתאים את תדר המקלט לתדר המדויק של המשדר.'],
      ['מה עושה המכ"ם במצב STANDBY?', ['מוכן לשידור אך אינו משדר', 'משדר בהספק נמוך', 'רק קולט', 'כבוי'], 'במעבר ל-TRANSMIT הוא עובד מיד, בלי להמתין לחימום.'],
      ['איזה פקד מסנן הפרעות גשם?', ['FTC', 'STC', 'TUNE', 'EBL'], 'FTC = ANTI CLUTTER RAIN. במכ"ם של הקורס יש לצידו גם כפתור RAIN.'],
      ['כמה סיבובים לדקה עושה אנטנת המכ"ם?', ['24', '6', '60', '100'], 'היא משדרת וקולטת לסירוגין תוך כדי הסיבוב.'],
      ['למה המכ"ם לא משדר וקולט בו זמנית?', ['הקולטנים יישרפו מעוצמת השידור', 'כדי לחסוך חשמל', 'כי האנטנה כבדה', 'כי התדרים שונים'], 'לכן יש מפסק שידור/קליטה.'],
      ['פולס צר נותן:', ['הפרדת עצמים טובה וטווח קטן', 'הפרדה גרועה וטווח גדול', 'הפרדה טובה וטווח גדול', 'אין השפעה'], 'ובפולס רחב ההפך.'],
      ['הגל חזר אחרי 100 מיקרו-שניות. מה הטווח?', ['15 ק"מ', '30 ק"מ', '3 ק"מ', '150 ק"מ'], '3x10^8 כפול 0.0001 הם 30 ק"מ הלוך ושוב. חלקי 2.'],
      ['מה הסכנה בהנחתה מוגזמת של הפרעות?', ['מטרות עם החזר חלש נעלמות', 'האנטנה נעצרת', 'הטווח גדל', 'המשדר נשרף'], 'הרגישות יורדת גם למטרות אמיתיות.'],
      ['מה מדויק יותר במכ"ם?', ['מדידת מרחק', 'מדידת כיוון', 'שתיהן שוות', 'זיהוי שם הספינה'], 'רוחב האלומה מורח את המטרה לצדדים ומקטין את דיוק הכיוון.'],
      ['מה מגביל בעיקר את טווח הגילוי של ספינה?', ['גובה האנטנה וגובה המטרה', 'גודל המסך', 'מהירות הספינה', 'השעה ביום'], 'גלי המכ"ם מוגבלים על ידי האופק.'],
      ['באיזה תחום פועלים מכ"מי יאכטות?', ['X, ‏8-12 GHz', 'L, ‏1-2 GHz', 'KU, ‏12-18 GHz', 'VHF'], 'S משמש רוב מכ"מי החיפוש של כלי השיט, C ניווט וצבא.'],
      ['מה עושה השבירה באטמוספירה לאופק המכ"ם?', ['מגדילה אותו', 'מקטינה אותו', 'לא משפיעה', 'מבטלת אותו'], 'הגלים מתעקמים מעט עם כדור הארץ.'],
      ['נקודות בספירלות על כל הצג. מה זה ומה עושים?', ['מכ"ם אחר באותו תדר, INT REJ', 'גשם, FTC', 'SART, מפליגים אליו', 'גלי ים, STC'], 'ההדים של המכ"ם האחר מופיעים בטווחים לא נכונים.'],
      ['מה היתרון של NORTH UP?', ['הכיוונים ביחס לצפון, וקל להשוות למפה', 'מה שימין במסך תמיד מימין לך', 'לא צריך חיבור לשום מכשיר', 'הטווח גדול יותר'], 'לשם כך המכ"ם חייב להיות מחובר ל-GPS.']
    ]
  });
}
