/* Shared helpers: DOM, sound, knobs, the simulated sea, and schematic chart drawing. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const norm = a => ((a % 360) + 360) % 360;
const diff = (a, b) => ((a - b + 540) % 360) - 180;      // signed a-b, -180..180
const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0');
const deg3 = a => pad(Math.round(norm(a)) % 360, 3) + '°';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const DEV = [];                 // every device file pushes its definition here

/* ---------- sound ---------- */
const snd = {
  mute: false, ctx: null, noiseGain: null,
  init() {
    if (this.ctx) return;
    try {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = b; n.loop = true;
      f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .6;
      this.noiseGain = c.createGain(); this.noiseGain.gain.value = 0;
      n.connect(f).connect(this.noiseGain).connect(c.destination); n.start();
    } catch (e) { this.ctx = null; }
  },
  beep(freq = 1800, ms = 60, vol = .06, when = 0) {
    if (this.mute || !this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = 'square'; o.frequency.value = freq; g.gain.setValueAtTime(vol * .5, t); g.gain.setTargetAtTime(0, t + ms / 1000, .008);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + ms / 1000 + .06);
  },
  click() { this.beep(2400, 18, .04); },
  alarm() { for (let i = 0; i < 6; i++) this.beep(i % 2 ? 1300 : 2200, 220, .07, i * .24); },   // two-tone, as on a DSC distress alert
  noise(v) { if (this.noiseGain) this.noiseGain.gain.setTargetAtTime(this.mute ? 0 : v * .12, this.ctx.currentTime, .03); },
  speak(text, vol = 1) {
    if (this.mute || !window.speechSynthesis) return;
    try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1.02; u.volume = clamp(vol, 0, 1); speechSynthesis.speak(u); } catch (e) { }
  },
  hush() { this.noise(0); try { speechSynthesis.cancel(); } catch (e) { } }
};
addEventListener('pointerdown', () => snd.init(), { capture: true });
addEventListener('keydown', () => snd.init(), { capture: true });

/* ---------- controls ---------- */
/* Rotary knob: drag, wheel, arrow keys, or tap its right/left half. val is 0..1 unless min/max are given. */
function knob(host, { label, min = 0, max = 1, val = 0, step = (max - min) / 20, wrap = false, on, fmt, drag }) {
  host.classList.add('knob'); host.tabIndex = 0;
  host.setAttribute('role', 'slider'); host.setAttribute('aria-label', label);
  host.innerHTML = '<i></i>';
  const k = {
    val,
    set(v, quiet) {
      v = wrap ? ((v - min) % (max - min) + (max - min)) % (max - min) + min : clamp(v, min, max);
      k.val = v;
      host.style.setProperty('--a', (wrap ? v / (max - min) * 360 : (v - min) / (max - min) * 270 - 135) + 'deg');
      host.setAttribute('aria-valuemin', min); host.setAttribute('aria-valuemax', max);
      host.setAttribute('aria-valuenow', +v.toFixed(2)); if (fmt) host.setAttribute('aria-valuetext', fmt(v));
      if (!quiet) on?.(v);
    }
  };
  let last = null, moved = 0;
  host.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; moved = 0; try { host.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); host.focus({ preventScroll: true }); });
  host.addEventListener('pointermove', e => {
    if (!last) return;
    const d = (e.clientX - last[0]) - (e.clientY - last[1]); last = [e.clientX, e.clientY]; moved += Math.abs(d);
    if (moved > 3) k.set(k.val + d * (drag ? drag() : (max - min) / (wrap ? 720 : 220)));
  });
  const up = e => {
    if (last && moved <= 3 && e.type === 'pointerup') { const r = host.getBoundingClientRect(); k.set(k.val + (e.clientX > r.left + r.width / 2 ? step : -step)); snd.click(); }
    last = null;
  };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('wheel', e => { e.preventDefault(); k.set(k.val + (e.deltaY < 0 ? step : -step)); }, { passive: false });
  host.addEventListener('keydown', e => {
    const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (s) { e.preventDefault(); k.set(k.val + s * step); }
  });
  k.set(val, true);
  return k;
}
/* Press-and-hold button. */
function hold(btn, ms, done, prog) {
  let t0 = 0, id = 0;
  const stop = () => { if (id) { clearInterval(id); id = 0; btn.style.setProperty('--p', 0); prog?.(0); } };
  const start = () => {
    if (id) return; t0 = performance.now();
    id = setInterval(() => {
      const p = (performance.now() - t0) / ms; btn.style.setProperty('--p', clamp(p, 0, 1)); prog?.(p);
      if (p >= 1) { stop(); done(); }
    }, 60);
  };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { } start(); });
  for (const n of ['pointerup', 'pointercancel', 'blur']) btn.addEventListener(n, stop);
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  btn.addEventListener('keyup', stop);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  return stop;
}
const key = (k, label, cls = '', part = '', aria = '') => `<button class="key ${cls}" data-k="${k}"${part ? ` data-part="${part}"` : ''}${aria ? ` aria-label="${aria}"` : ''}>${label}</button>`;
const ARROWS = part => `<div class="pad" data-part="${part}">${key('up', '▲', 'pu', '', 'למעלה')}${key('left', '◀', 'pl', '', 'שמאלה')}${key('ent', 'ENT', 'pe')}${key('right', '▶', 'pr', '', 'ימינה')}${key('down', '▼', 'pd', '', 'למטה')}</div>`;
const SCREWS = '<i class="screw s1"></i><i class="screw s2"></i><i class="screw s3"></i><i class="screw s4"></i>';

function scr(cv, w, h) {          // logical-size canvas, drawn at 2x
  cv.width = w * 2; cv.height = h * 2; cv.style.aspectRatio = w + '/' + h;
  const c = cv.getContext('2d'); c.scale(2, 2); return c;
}
const F = (px, mono) => `600 ${px}px ${mono ? '"Share Tech Mono",monospace' : '"Barlow Condensed","Arial Narrow",sans-serif'}`;
function txt(c, s, x, y, px, col, al = 'left', mono) { c.font = F(px * (c.tz || 1), mono); c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); }

/* ---------- the sea off Haifa (schematic) ---------- */
const LAT0 = 32.87, LON0 = 34.90, KX = 60 * Math.cos(LAT0 * RAD);
const toXY = (lat, lon) => [(lon - LON0) * KX, (lat - LAT0) * 60];
const toLL = (x, y) => [LAT0 + y / 60, LON0 + x / KX];
const COAST = [[32.55, 34.90], [32.62, 34.917], [32.70, 34.933], [32.76, 34.948], [32.81, 34.955], [32.835, 34.967], [32.838, 34.98], [32.830, 34.995], [32.832, 35.015], [32.820, 35.022], [32.823, 35.045], [32.85, 35.065], [32.89, 35.078], [32.915, 35.073], [32.92, 35.064], [32.94, 35.072], [33.01, 35.083], [33.09, 35.103], [33.2, 35.17], [33.2, 35.6], [32.55, 35.6]].map(p => toXY(...p));
const fmtLat = v => `${pad(v)}°${((v % 1) * 60).toFixed(3).padStart(6, '0')}'N`;
const fmtLon = v => `${pad(v, 3)}°${((v % 1) * 60).toFixed(3).padStart(6, '0')}'E`;

class World {
  constructor(o = {}) {
    this.own = { x: 0, y: 0, hdg: 45, ord: 45, spd: 6, ...o.own }; this.own.ord = this.own.hdg;
    this.cur = { set: 0, kn: 0, ...o.cur }; this.tg = (o.tg || []).map(t => ({ ...t })); this.speed = o.speed || 1; this.t = 0;
  }
  vel() {
    const o = this.own, vx = o.spd * Math.sin(o.hdg * RAD) + this.cur.kn * Math.sin(this.cur.set * RAD), vy = o.spd * Math.cos(o.hdg * RAD) + this.cur.kn * Math.cos(this.cur.set * RAD);
    return { vx, vy, sog: Math.hypot(vx, vy), cog: norm(Math.atan2(vx, vy) / RAD) };
  }
  step(dt) {
    const o = this.own, d = diff(o.ord, o.hdg), r = 9 * dt * Math.min(this.speed, 4); o.hdg = norm(Math.abs(d) <= r ? o.ord : o.hdg + Math.sign(d) * r);
    const hr = dt * this.speed / 3600, v = this.vel(); this.t += dt * this.speed;
    o.x += v.vx * hr; o.y += v.vy * hr;
    for (const t of this.tg) { t.x += (t.sog || 0) * Math.sin(t.cog * RAD) * hr; t.y += (t.sog || 0) * Math.cos(t.cog * RAD) * hr; }
  }
  rel(p) { const dx = p.x - this.own.x, dy = p.y - this.own.y; return { rng: Math.hypot(dx, dy), brg: norm(Math.atan2(dx, dy) / RAD), dx, dy }; }
  cpa(t) {
    const v = this.vel(), r = this.rel(t), wx = (t.sog || 0) * Math.sin(t.cog * RAD) - v.vx, wy = (t.sog || 0) * Math.cos(t.cog * RAD) - v.vy, w2 = wx * wx + wy * wy;
    if (w2 < .01) return { cpa: r.rng, tcpa: 0 };
    const h = -(r.dx * wx + r.dy * wy) / w2;
    return { cpa: Math.hypot(r.dx + wx * h, r.dy + wy * h), tcpa: h * 60 };      // NM, minutes
  }
}
/* Steering strip shown under any unit that has a moving ship. */
function helm(w, speeds = [1, 10, 60]) {
  const e = el(`<div class="helm" dir="ltr" data-part="helm"><span class="wheel" aria-hidden="true"></span>
    <button data-h="-10">−10</button><button data-h="-1">−1</button><output></output><button data-h="1">+1</button><button data-h="10">+10</button>
    <span class="tm">${speeds.map(s => `<button data-s="${s}">×${s}</button>`).join('')}</span></div>`);
  const upd = () => { $('output', e).textContent = 'HDG ' + deg3(w.own.ord); $$('[data-s]', e).forEach(b => b.classList.toggle('on', +b.dataset.s === w.speed)); $('.wheel', e).style.transform = `rotate(${diff(w.own.ord, w.own.hdg) * 2}deg)`; };
  e.addEventListener('click', v => { const d = v.target.dataset; if (d.h) w.own.ord = norm(Math.round(w.own.ord) + +d.h); if (d.s) w.speed = +d.s; if (d.h || d.s) snd.click(); upd(); });
  e.upd = upd; e.bind = n => { w = n; upd(); }; upd(); return e;
}
/* North-up chart. */
function chart(c, W, H, w, ppn, pal, cx = W / 2, cy = H / 2) {
  const X = x => cx + (x - w.own.x) * ppn, Y = y => cy - (y - w.own.y) * ppn;
  c.fillStyle = pal.sea; c.fillRect(0, 0, W, H);
  c.strokeStyle = pal.grid; c.lineWidth = 1; const g = ppn > 60 ? 1 : ppn > 25 ? 2 : 5;
  const x0 = w.own.x - cx / ppn, y0 = w.own.y - (H - cy) / ppn;
  c.beginPath();
  for (let x = Math.ceil(x0 / g) * g; X(x) < W; x += g) { c.moveTo(X(x), 0); c.lineTo(X(x), H); }
  for (let y = Math.ceil(y0 / g) * g; Y(y) > 0; y += g) { c.moveTo(0, Y(y)); c.lineTo(W, Y(y)); }
  c.stroke();
  const path = () => { c.beginPath(); COAST.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); c.closePath(); };
  path(); c.lineJoin = 'round'; c.strokeStyle = pal.shoal; c.lineWidth = Math.max(6, ppn * .5); c.stroke();
  path(); c.fillStyle = pal.land; c.fill(); c.strokeStyle = pal.edge; c.lineWidth = 1.5; c.stroke();
  return { X, Y };
}
function shipMark(c, x, y, hdg, col, r = 9, fill) {
  c.save(); c.translate(x, y); c.rotate(hdg * RAD); c.beginPath(); c.moveTo(0, -r * 1.4); c.lineTo(r * .7, r * .8); c.lineTo(-r * .7, r * .8); c.closePath();
  if (fill) { c.fillStyle = col; c.fill(); } c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.restore();
}
