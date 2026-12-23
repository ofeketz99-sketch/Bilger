/* Radar: spoke-by-spoke echo model with gain, sea, rain and tune; EBL/VRM; SART response. */
{
  const S = 600, R = 268, N = 720, CELLS = 150, RNG = [.125, .25, .5, .75, 1.5, 3, 6, 12, 24], arc = d => d >= 5 ? 2.4 : d >= 1 ? 2.4 + (5 - d) * 6 : Math.min(180, 27 + (1 - d) * 200);
  function create(host) {
    const s = { mode: 'off', warm: 0, ri: 6, gain: .56, sea: .5, rain: 0, tune: .6, ebl: 0, vrm: 2, up: 'N', seaState: .5, rainCell: null, sart: null, trails: false, hm: 0, ir: false, jam: false, brill: 2 };
    const w = new World({ own: { hdg: 30, spd: 8 }, tg: [{ n: 'A', x: 3, y: 3.4, cog: 215, sog: 11, rcs: .82 }, { n: 'B', x: -3.4, y: 1.2, cog: 100, sog: 5, rcs: .75 }, { n: 'BUOY', x: .5, y: -1.5, cog: 0, sog: 0, rcs: .62 }] });
    const KN = [['sea', 'STC (SEA)'], ['gain', 'GAIN'], ['rain', 'FTC (RAIN)'], ['tune', 'TUNE']], KH = (k, l) => `<div class="kl" data-part="${k}"><div data-n="${k}"></div><span>${l}</span></div>`;
    const root = el(`<div><div class="unit radar">${SCREWS}<div class="badge"><span>HORIZON 1500</span><small>MARINE RADAR &nbsp; X-BAND</small></div>
      <div class="face"><div class="glass ppi" data-part="ppi"><canvas role="img" aria-label="מסך המכ&quot;ם"></canvas></div><div>
      <div class="rd" data-part="readout"><span>RANGE</span><span id="r1"></span><span>EBL</span><span id="r2"></span><span>VRM</span><span id="r3"></span><span>HDG</span><span id="r4"></span></div>
      <div class="knobs kt">${KN.map(k => KH(...k)).join('')}</div>
      <div class="keys">${key('pwr', 'PWR', 'amb', 'pwr')}${key('tx', 'TX/STBY', 'w2', 'tx')}${key('rin', '▼ RANGE', '', 'range')}${key('rout', 'RANGE ▲', '', 'range')}${key('hm', 'HM', '', 'hm')}${key('ir', 'IR', '', 'ir')}${key('brill', 'BRILL', '', 'brill')}${key('up', 'N-UP', '', 'mode')}${key('tr', 'TRAILS', 'w3', 'trails')}</div>
      <div class="knobs ev">${KH('ebl', 'EBL')}<div class="kl" data-part="pd"><div class="ball" aria-hidden="true"></div><span>CURSOR</span></div>${KH('vrm', 'VRM')}</div></div></div></div></div></div>`);
    const hs = helm(w); root.append(hs); host.append(root);
    const c = scr($('canvas', root), S, S), pic = document.createElement('canvas'); pic.width = pic.height = S; const g = pic.getContext('2d');
    const tr = document.createElement('canvas'); tr.width = tr.height = S; const tg = tr.getContext('2d');
    const K = {}; for (const [k, l] of KN) K[k] = knob($(`[data-n=${k}]`, root), { label: l, val: s[k], step: .04, on: v => s[k] = v });
    K.ebl = knob($('[data-n=ebl]', root), { label: 'EBL', min: 0, max: 360, val: 0, step: 1, wrap: true, on: v => s.ebl = v });
    K.vrm = knob($('[data-n=vrm]', root), { label: 'VRM', min: 0, max: 24, val: 2, step: .05, drag: () => range() / 400, on: v => s.vrm = clamp(v, 0, RNG[s.ri]) });
    { const b = $('.ball', root); let p = null; b.onpointerdown = e => { p = [e.clientX, e.clientY]; try { b.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); }; b.onpointerup = b.onpointercancel = () => p = null;
      b.onpointermove = e => { if (!p) return; const u = range() / 260, o = s.up === 'H' ? w.own.hdg : 0, a = (s.ebl - o) * RAD, x = s.vrm * Math.sin(a) + (e.clientX - p[0]) * u, y = s.vrm * Math.cos(a) - (e.clientY - p[1]) * u; b.style.backgroundPosition = `${e.clientX}px ${e.clientY}px`; p = [e.clientX, e.clientY]; K.ebl.set(norm(Math.atan2(x, y) / RAD + o)); K.vrm.set(Math.min(Math.hypot(x, y), range())); }; }
    const range = () => RNG[s.ri], clear = () => { g.clearRect(0, 0, S, S); tg.clearRect(0, 0, S, S); }; let sweep = 0;
    // distance to the coast along a bearing
    function land(b) {
      const dx = Math.sin(b * RAD), dy = Math.cos(b * RAD), ox = w.own.x, oy = w.own.y; let best = 1e9;
      for (let i = 0; i < COAST.length - 1; i++) { const [ax, ay] = COAST[i], [bx, by] = COAST[i + 1], ex = bx - ax, ey = by - ay, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) continue; const t = ((ax - ox) * ey - (ay - oy) * ex) / D, u = ((ax - ox) * dy - (ay - oy) * dx) / D; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t; }
      return best;
    }
    function spoke(i) {
      const b = i * 360 / N, rg = range(), cell = rg / CELLS, scrA = (b - (s.up === 'H' ? w.own.hdg : 0) - 90) * RAD, da = 360 / N * RAD * 1.15;
      g.save(); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 2, scrA - da / 2, scrA + da / 2); g.fill(); g.globalCompositeOperation = 'source-over';
      const L = land(b), tune = Math.exp(-(((s.tune - .6) / .22) ** 2)), T = w.tg.map(t => ({ t, ...w.rel(t) })), sr = s.sart && w.rel(s.sart);
      let shade = 0;
      for (let k = 1; k < CELLS; k++) {
        const r = k * cell; let v = 0;
        if (r >= L && r < L + 1.1) v = Math.max(v, .95 - (r - L) * .5 + (Math.random() - .5) * .3); else if (r >= L + 1.1) shade = .5;
        for (const q of T) { const bw = Math.max(1.9, 2.4 / Math.max(q.rng, .4)), dl = Math.max(.06, cell * 2.1); if (Math.abs(r - q.rng) < dl && Math.abs(diff(b, q.brg)) < bw) v = Math.max(v, q.t.rcs * (1 - q.rng / 60) + (Math.random() - .5) * .06); }
        if (sr) {                                             // 12 dots, 0.64 NM apart, outward from the SART; arcs when close
          const hw = arc(sr.rng); const j = (r - sr.rng) / .64, n = Math.round(j);
          if (n >= 0 && n < 12 && Math.abs(j - n) * .64 < Math.max(.09, cell * .9) && Math.abs(diff(b, sr.brg)) < hw) v = Math.max(v, .8 - n * .012);
        }
        if (s.rainCell) { const q = s.rainCell, dx = r * Math.sin(b * RAD) - q.x, dy = r * Math.cos(b * RAD) - q.y, d = Math.hypot(dx, dy) / q.r; if (d < 1) v = Math.max(v - s.rain * .16, Math.random() * .85 * (1 - d * d * .5) - s.rain * .75); }
        v = v * tune - s.rain * .08; if (s.jam && !s.ir && (k * 5 + i * 3) % 163 < 4) v = Math.max(v, .78);
        const clut = Math.random() * s.seaState * 1.75 * Math.exp(-r / 1.1); v = Math.max(v, clut) - s.sea * .95 * Math.exp(-r / 1.2);
        v = Math.max(v, Math.random() * .36) + (s.gain - .5) * 1.05;
        if (v > .45 && !shade) { const q = clamp((v - .45) / .4, 0, 1); g.fillStyle = q > .55 ? '#ffee52' : q > .25 ? '#c9b92c' : '#7d7a1c'; const r0 = r / rg * R; g.beginPath(); g.arc(0, 0, r0 + R / CELLS * .6, scrA - da / 2, scrA + da / 2); g.arc(0, 0, Math.max(0, r0 - R / CELLS * .6), scrA + da / 2, scrA - da / 2, true); g.fill(); }
      }
      g.restore();
    }
    function draw() {
      c.fillStyle = '#02070c'; c.fillRect(0, 0, S, S); const M = S / 2, off = s.up === 'H' ? w.own.hdg : 0;
      $('#r1', root).textContent = range() + ' NM'; $('#r2', root).textContent = s.ebl.toFixed(0).padStart(3, '0') + '°T'; $('#r3', root).textContent = s.vrm.toFixed(2) + ' NM'; $('#r4', root).textContent = deg3(w.own.hdg);
      $('[data-k=up]', root).textContent = s.up + '-UP'; $('[data-k=tx]', root).classList.toggle('lit', s.mode === 'tx'); $('[data-k=tr]', root).classList.toggle('lit', s.trails); $('[data-k=ir]', root).classList.toggle('lit', s.ir); hs.upd();
      if (s.mode === 'off') return;
      c.beginPath(); c.arc(M, M, R, 0, 7); c.fillStyle = '#010a04'; c.fill();
      if (s.mode === 'tx') { if (s.trails) { c.globalAlpha = .55; c.drawImage(tr, 0, 0, S, S); c.globalAlpha = 1; } c.globalAlpha = [.45, .72, 1][s.brill]; c.drawImage(pic, 0, 0, S, S); c.globalAlpha = 1; }
      c.strokeStyle = ['#0f4a22', '#167a36', '#1fa84a'][s.brill]; c.lineWidth = 1.2; for (let i = 1; i <= 4; i++) { c.beginPath(); c.arc(M, M, R * i / 4, 0, 7); c.stroke(); }
      for (let a = 0; a < 360; a += 10) { const q = (a - off - 90) * RAD, l = a % 30 ? 6 : 12; c.beginPath(); c.moveTo(M + R * Math.cos(q), M + R * Math.sin(q)); c.lineTo(M + (R - l) * Math.cos(q), M + (R - l) * Math.sin(q)); c.stroke(); if (a % 30 === 0) txt(c, pad(a, 3), M + (R + 16) * Math.cos(q), M + (R + 16) * Math.sin(q) + 6, 19, '#4fe07c', 'center'); }
      const line = (a, col, d) => { const q = (a - off - 90) * RAD; c.setLineDash(d); c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(M, M); c.lineTo(M + R * Math.cos(q), M + R * Math.sin(q)); c.stroke(); c.setLineDash([]); };
      if (!(s.hm > 0)) line(w.own.hdg, '#fff', []);
      if (s.mode === 'stby') { txt(c, s.warm < 1 ? 'WARM UP' : 'STANDBY', M, M - 24, 44, '#ffd24a', 'center'); txt(c, s.warm < 1 ? Math.ceil((1 - s.warm) * 120) + ' s' : 'READY: PRESS TX', M, M + 22, 30, '#fff', 'center'); return; }
      line(s.ebl, '#7ff0ff', [9, 6]); c.setLineDash([9, 6]); c.strokeStyle = '#7ff0ff'; c.beginPath(); c.arc(M, M, s.vrm / range() * R, 0, 7); c.stroke(); c.setLineDash([]);
      line(sweep * 360 / N, '#5dff8f', []);
    }
    function press(k) {
      if (k === 'pwr') { s.mode = s.mode === 'off' ? 'stby' : 'off'; s.warm = 0; clear(); }
      if (s.mode === 'off') return;
      if (k === 'tx') { if (s.mode === 'tx') s.mode = 'stby'; else if (s.warm >= 1) s.mode = 'tx'; else snd.beep(300, 150); clear(); }
      if (k === 'rin' && s.ri > 0) { s.ri--; clear(); } if (k === 'rout' && s.ri < 8) { s.ri++; clear(); } K.vrm.set(Math.min(s.vrm, range()), true); s.vrm = K.vrm.val;
      if (k === 'hm') s.hm = 2; if (k === 'ir') s.ir = !s.ir; if (k === 'brill') s.brill = (s.brill + 1) % 3;
      if (k === 'up') { s.up = s.up === 'N' ? 'H' : 'N'; clear(); } if (k === 'tr') { s.trails = !s.trails; tg.clearRect(0, 0, S, S); }
    }
    root.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { snd.click(); press(k); draw(); } });
    let tt = 0; draw();
    const api = {
      s, w, K, press, range, set(o) { for (const k in o) { s[k] = o[k]; K[k]?.set(o[k], true); } },
      ready() { s.mode = 'tx'; s.warm = 1; clear(); for (let i = 0; i < N; i++) spoke(i); draw(); },
      tick(dt) {
        w.step(dt); if (s.hm > 0) s.hm -= dt; if (s.mode === 'stby') s.warm = Math.min(1, s.warm + dt / 6);
        if (s.mode === 'tx') {
          const n = Math.min(N, Math.round(N * dt / 2.5)); for (let i = 0; i < n; i++) { sweep = (sweep + 1) % N; spoke(sweep); }
          if ((tt += dt * w.speed) > 25) { tt = 0; tg.save(); tg.globalCompositeOperation = 'source-over'; tg.translate(S / 2, S / 2); tg.fillStyle = '#4aa3c0'; for (const t of w.tg) { const q = w.rel(t), a = (q.brg - (s.up === 'H' ? w.own.hdg : 0) - 90) * RAD, r = q.rng / range() * R; if (r < R) { tg.beginPath(); tg.arc(r * Math.cos(a), r * Math.sin(a), 3.5, 0, 7); tg.fill(); } } tg.restore(); }
        }
        draw();
      }
    };
    return api;
  }
  const T = (s, n) => s.w.rel(s.w.tg.find(t => t.n === n));
  const near = (s, q, b = 3, r = .2) => Math.abs(diff(s.s.ebl, q.brg)) < b && Math.abs(s.s.vrm - q.rng) < r;

  DEV.push({
    id: 'radar', name: 'מכ"ם', short: 'גילוי ומדידה', title: 'מכ"ם: מגלה כיוון ומרחק',
    intro: 'שולח גלים אלקטרומגנטיים ומציג את מה שחוזר, סביב הספינה. כאן תכוונן תמונה עד שמצוף קטן יוצא מתוך הרעש, תמדוד כיוון ומרחק ותזהה סכנת התנגשות.',
    art: `<svg viewBox="0 0 130 100"><rect x="6" y="6" width="118" height="88" rx="9" fill="#2b3236"/><path d="M8 16a9 9 0 0 1 7-9H115a9 9 0 0 1 7 9" fill="none" stroke="#aab6ba" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="#010a04" stroke="#0a0c0d" stroke-width="4"/><circle cx="50" cy="50" r="24" fill="none" stroke="#1fa84a"/><circle cx="50" cy="50" r="12" fill="none" stroke="#1fa84a"/><path d="M50 50 72 24" stroke="#5dff8f" stroke-width="2"/><path d="M68 40c8 4 10 16 6 28l8-6c4-10 2-18-4-26z" fill="#ffd24a"/><path d="M34 34l6 2-3 5zM40 66l5-1-2 5z" fill="#e8932a"/><circle cx="107" cy="28" r="9" fill="#6b777c"/><circle cx="107" cy="50" r="9" fill="#6b777c"/><circle cx="107" cy="72" r="9" fill="#6b777c"/><path d="M107 28v-8M107 50l6-6M107 72l-6-6" stroke="#fff" stroke-width="2"/></svg>`,
    create, demo(s) { s.ready(); },
    parts: {
      ppi: ['מסך PPI', 'הספינה שלך במרכז. הקו הלבן הוא קו החרטום. צהוב בהיר הוא החזרה חזקה. החוף במזרח מוצג לפי מה שהגלים פוגעים בו ראשון, לכן אזורים מאחורי רכס נשארים ריקים.'],
      readout: ['חלון נתונים', 'טווח נוכחי, כיוון ה-<bdi>EBL</bdi>, מרחק ה-<bdi>VRM</bdi> וכיוון החרטום.'],
      pwr: ['PWR', 'מפעיל ומכבה. מכבוי לדולק המערכת מתחממת כמה דקות עד שהיא מוכנה. כאן זה מקוצר.'],
      tx: ['TX / STBY', 'במצב <bdi>STBY</bdi> המכשיר מוכן לשידור אך אינו משדר. בלחיצה הוא מתחיל לעבוד מיד.'],
      range: ['RANGE', 'קובע את טווח העבודה, מ-1/8 מייל ועד 24 מייל. בכל טווח משתנים גם תדר השידור ופרמטרים נוספים.'],
      hm: ['HM', 'מעלים לרגע את קו החרטום, כדי לראות מטרה קטנה שמסתתרת בדיוק מתחתיו.'],
      ir: ['IR: INTERFERENCE REJECTION', 'מבטל הדים של מכ"מים אחרים שמשדרים באותו תדר ומופיעים בטווחים לא נכונים.'],
      brill: ['BRILL', 'בהירות תמונת הצג. בלילה מחלישים, כדי לא לפגוע בראיית הלילה.'],
      mode: ['N-UP / H-UP', '<bdi>Head up</bdi>: הכיוונים ביחס לחרטום, ולמעלה תמיד החרטום. <bdi>North up</bdi>: הכיוונים ביחס לצפון. לשם כך המכ"ם חייב להיות מחובר ל-<bdi>GPS</bdi>.'],
      trails: ['TRAILS', 'שובל של מיקומי המטרות יחסית אליך. שובל שמצביע אל המרכז הוא מסלול התנגשות.'],
      gain: ['GAIN', 'רגישות המקלט. מעלים עד שמופיע רקע עדין של נקודות, ומורידים מעט. נמוך מדי: מטרות חלשות נעלמות. גבוה מדי: הן טובעות ברעש.'],
      sea: ['STC: מנחת גלי ים', 'מפחית החזרות מגלים ליד הספינה (<bdi>STC</bdi>). חזק מדי מוחק גם מטרות בעלות החזר חלש, כמו סירות ומצופים קרובים.'],
      rain: ['FTC: מנחת גשם', 'מפחית החזרות מגשם (<bdi>FTC</bdi>) ומשאיר את הקצה הקדמי של כל מטרה. מחזירים לאפס כשהגשם חולף.'],
      pd: ['כדור הסמן', 'גרור אותו כדי להזיז יחד את <bdi>EBL</bdi> ו-<bdi>VRM</bdi> אל המטרה.'],
      tune: ['TUNE', 'כיוון עדין של תדר המקלט, כדי להתאים אותו לתדר המדויק של המשדר. מכוונים לעוצמת ההחזרות המרבית. אם כל התמונה חלשה, בודקים קודם כאן.'],
      ebl: ['EBL', 'קו כיוון אלקטרוני. מסובבים אותו על המטרה וקוראים את הכיוון. לחיצה בצד הכפתור מזיזה מעלה אחת.'],
      vrm: ['VRM', 'טבעת מרחק משתנה. מניחים אותה על הקצה הקרוב של המטרה וקוראים מרחק במיילים.'],
      helm: ['הגה וזמן', 'משנה הפלגה ומאיץ זמן, כדי לראות איך כיוון המטרה משתנה.']
    },
    learn: [
      ['שימושים', '<ul><li><b>בטיחות השיט</b>: מניעת התנגשות ופינוי דרך בכל תנאי ראות.</li><li><b>חיפוש והצלה</b>: זיהוי כלי במצוקה, <bdi>SART</bdi>, משואות אישיות ומחזירי הד.</li><li><b>ניווט</b>: טווחים ותכווינים לעצמים שמזוהים גם בצג וגם במפה. החיתוך שלהם נותן מיקום.</li><li><b>ניתוב</b>: צורות חוף, איים ומצופים, במעברים צרים, במעגנות ובנמלים.</li><li><b>גרירה ושיט בשיירה</b>: השגחה רצופה על המרחק.</li></ul>'],
      ['מדידת הטווח', '<p>זמן הלוך ושוב של הגל, כפול מהירות האור, חלקי 2.</p><pre>R = V x (t1 + t2) / 2\nV = 3 x 10^8 m/s</pre><p>את הכיוון נותנת זווית האנטנה, שמסתובבת 360 מעלות.</p>'],
      ['תכונות הגלים: ענני"מ', '<ul><li><b>ע</b>מיד בתנאי מזג אוויר קשים</li><li><b>נ</b>ע בקו ישר</li><li><b>נ</b>ע במהירות קבועה וידועה</li><li><b>י</b>כולת ריכוז</li><li><b>מ</b>וחזר מעצמים, בעיקר מתכתיים</li></ul>'],
      ['מבנה המכ"ם', '<ul><li><b>משדר</b>: יוצר את הפולסים האלקטרומגנטיים. התדר משפיע על הטווח ועל הרזולוציה.</li><li><b>מקלט</b>: קולט את הגל החוזר, מחשב מיקום וטווח ומעביר לצג.</li><li><b>מפסק שידור/קליטה</b>: לא ניתן לשדר ולקלוט יחד, כי הקולטנים יישרפו.</li><li><b>אנטנה</b>: 24 סיבובים לדקה, אלומה של 15 עד 25 מעלות כלפי מעלה ומטה. ממקמים אותה גבוה ככל הניתן, בהתחשב במשקל.</li><li><b>גלבו</b> מוביל את הגלים, ו<b>גירו או GPS</b> נותנים את כיוון האנטנה, יחסי או אמיתי.</li></ul>'],
      ['תחומי תדרים', '<ul><li><b>L</b>, ‏<bdi>1-2 GHz</bdi>: זיהוי מטוסים וכלי שיט.</li><li><b>S</b>, ‏<bdi>2-4 GHz</bdi>: מכ"מי חיפוש, רוב כלי השיט.</li><li><b>C</b>, ‏<bdi>4-8 GHz</bdi>: ניווט ושימושים צבאיים.</li><li><b>X</b>, ‏<bdi>8-12 GHz</bdi>: חיפוש וניווט, יאכטות. בתחום הזה פועל ה-<bdi>SART</bdi>.</li><li><b>KU</b>, ‏<bdi>12-18 GHz</bdi>: טילים ולוויינים.</li></ul>'],
      ['שבירה ותופעת המנהרה', '<p>הגלים נשברים מעט באטמוספירה ומתעקמים עם כדור הארץ, ולכן אופק המכ"ם <b>גדול</b> יותר. ב<b>תופעת המנהרה</b> הגל נלכד בין שכבות אוויר ומתקדם בהחזרות, ואז מתגלות מטרות רחוקות מהרגיל.</p>'],
      ['סדר ההפעלה', '<ol><li><bdi>PWR</bdi>, והמתנה לחימום.</li><li><bdi>TX</bdi>.</li><li><bdi>RANGE</bdi> מתאים. <bdi>BRILL</bdi> נוח.</li><li><bdi>GAIN</bdi> עד רקע עדין של נקודות.</li><li><bdi>TUNE</bdi> להחזר המרבי.</li><li><bdi>STC</bdi> ו-<bdi>FTC</bdi> רק כמה שצריך.</li></ol>'],
      ['הפרעות על הצג', '<ul><li><b>הדי ים</b>: סביב מרכז הצג. מנחיתים ב-<bdi>STC</bdi>.</li><li><b>עננים וגשם</b>: כתם במקום שבו הגשם. מנחיתים ב-<bdi>FTC</bdi>.</li><li><b>מכ"מים אחרים</b>: נקודות בספירלות. מבטלים ב-<bdi>IR</bdi>.</li></ul><p><b>הסכנה בהנחתה מוגזמת</b>: ככל שמגבירים את המנחת, יורדת הרגישות למטרות בעלות החזר חלש, והן נעלמות.</p>'],
      ['מה משפיע על הטווח והאיכות', '<ul><li><b>המכ"ם</b>: גובה האנטנה, עוצמת השידור, רוחב הפולס. פולס <b>צר</b>: הפרדה טובה וטווח קטן. פולס <b>רחב</b>: להפך.</li><li><b>המטרה</b>: גודל, וחומר. ככל שהוא מוליך טוב יותר, ההחזר חזק יותר.</li><li><b>הסביבה</b>: גשם, מצב הים, עיקום הקרניים.</li></ul><p>אלומה רחבה "מורחת" מטרות לצדדים: שני גופים סמוכים מתמזגים והתכווין פחות מדויק. לכן הטווח מדויק מהתכווין.</p>'],
      ['סכנת התנגשות', '<p><b>תכווין קבוע וטווח קטן: סכנת התנגשות.</b> מסמנים את המטרה שלוש פעמים בהפרש של 6 דקות ומחשבים קרבה מרבית. את זה מתרגלים בתחנה "תנועה יחסית". מכ"ם <bdi>ARPA</bdi> מחשב הכול לבד.</p>'],
      ['מחזיר הד פסיבי', '<p>גוף מתכת מקופל שמחזיר את הגלים לכיוון שממנו באו. משתמשים בו כלים קטנים מעץ או מפיברגלס, שההחזר שלהם חלש.</p>']
    ],
    missions: [
      { t: 'הפעלה וכוונון', brief: 'המכ"ם כבוי והכוונונים מקולקלים. הפעל אותו וכוונן עד שהמצוף מדרום יתגלה.', setup(s) { s.w.own.spd = 0; s.set({ gain: .2, sea: 0, tune: .15, seaState: .75 }); }, end: 'המצוף נמצא מדרום לך, כ-1.6 מייל. עם sea גבוה מדי הוא היה נעלם.',
        steps: [{ t: 'הדלק והמתן לסוף החימום', ok: s => s.s.warm >= 1, hint: 'POWER, ואז להמתין ל-READY.' }, { t: 'התחל לשדר', ok: s => s.s.mode === 'tx', hint: 'TX / STBY.' }, { t: 'עבור לטווח 3 מייל', ok: s => s.range() === 3, hint: '▼ RANGE.' }, { t: 'העלה GAIN עד שמופיע רקע עדין של נקודות', ok: s => s.s.gain > .52 && s.s.gain < .68, hint: 'מעט מעל האמצע. אם המסך מלא נקודות, עברת.' }, { t: 'כוונן TUNE להחזרה החזקה ביותר', ok: s => Math.abs(s.s.tune - .6) < .09, hint: 'סובב לאט ועקוב אחרי החוף והספינות. מעט ימינה מהאמצע.' }, { t: 'הורד את החזרות הגלים בלי למחוק את המצוף', ok: s => s.s.sea > .55 && s.s.sea < 1.01 && s.s.gain > .5 && s.s.gain < .7, hint: 'STC מעט מעל האמצע.' }, { t: 'הנח EBL ו-VRM על המצוף', ok: s => near(s, T(s, 'BUOY'), 4, .15), hint: 'כיוון של בערך 160°, מרחק כ-1.6 מייל.' }] },
      { t: 'מדידת כיוון ומרחק', brief: 'מדוד כיוון ומרחק אל הספינה שממערב, בעזרת EBL ו-VRM.', setup(s) { s.ready(); s.w.tg[1].sog = 0; s.w.own.spd = 0; }, end: 'המרחק מהמכ"ם אמין יותר מהכיוון. לקביעת מיקום עדיף להצליב שני מרחקים או שלושה.',
        steps: [{ t: 'הנח את ה-EBL על המטרה שממערב', ok: s => Math.abs(diff(s.s.ebl, T(s, 'B').brg)) < 2.5, hint: 'המטרה נמצאת בין 270° ל-300°.' }, { t: 'הנח את ה-VRM עליה', ok: s => Math.abs(s.s.vrm - T(s, 'B').rng) < .15, hint: 'סובב VRM עד שהטבעת נוגעת במטרה.' }, { t: 'מה המרחק במיילים?', num: s => T(s, 'B').rng, tol: .2, hint: 'שורת VRM בחלון הנתונים.' }, { t: 'עבור לתצוגת HEAD-UP', ok: s => s.s.up === 'H', hint: 'הלחצן N-UP.' }, { t: 'מה מופיע עכשיו בראש המסך?', ask: ['כיוון החרטום', 'צפון אמיתי', 'צפון מגנטי', 'כיוון ה-EBL'], hint: 'HEAD פירושו חרטום.' }] },
      { t: 'האם יש סכנת התנגשות?', brief: 'ספינה מתקרבת מצפון-מזרח. קבע אם יש סכנת התנגשות, ופעל.', setup(s) { s.w.tg = [{ n: 'A', x: 3.6, y: 3.6, cog: 225, sog: 10, rcs: .85 }, { n: 'B', x: -3.4, y: 1.2, cog: 60, sog: 9, rcs: .75 }]; s.w.own.hdg = s.w.own.ord = 45; s.set({ ri: 6 }); s.ready(); }, end: 'פנייה ימינה, גדולה וברורה: כך מורה תקנה 14 כששתי ספינות מנוע נפגשות חרטום מול חרטום.',
        steps: [{ t: 'הנח EBL על הספינה שבצפון-מזרח', ok: s => Math.abs(diff(s.s.ebl, T(s, 'A').brg)) < 3, hint: 'כיוון 045°.' }, { t: 'הפעל TRAILS והאץ זמן עד שהמטרה במרחק פחות מ-4 מייל', ok: s => s.s.trails && T(s, 'A').rng < 4, hint: 'TRAILS ואז ×10 או ×60. שים לב: האם היא נשארת על קו ה-EBL?', on: s => { } }, { t: 'מה המסקנה?', on: s => { s.w.speed = 1; }, ask: ['הכיוון קבוע והמרחק קטן: סכנת התנגשות', 'הכיוון קבוע ולכן היא עומדת במקום', 'המרחק קטן אבל אין סכנה כי היא מולנו', 'אי אפשר לדעת בלי AIS'], hint: 'כיוון קבוע + מרחק קטן.' }, { t: 'פנה ימינה 30° לפחות', ok: s => diff(s.w.own.hdg, 45) >= 29 && diff(s.w.own.hdg, 45) < 120, hint: 'שלוש לחיצות על +10.' }] },
      { t: 'מטרה בתוך גשם', brief: 'תא גשם מסתיר ספינה מצפון. נקה את התמונה ומדוד את הספינה.', setup(s) { s.w.tg = [{ n: 'A', x: .6, y: 3.6, cog: 90, sog: 0, rcs: .95 }]; s.w.own.spd = 0; s.s.rainCell = { x: .5, y: 3.4, r: 1.7 }; s.ready(); }, end: 'מחזירים את FTC לאפס כשהגשם עובר, אחרת מטרות חלשות יישארו מוסתרות.',
        steps: [{ t: 'הגבר FTC עד שהגשם נעלם והספינה נשארת', ok: s => s.s.rain > .4, hint: 'לפחות לאמצע הסיבוב.' }, { t: 'הנח EBL ו-VRM על הספינה', ok: s => near(s, T(s, 'A'), 3, .2), hint: 'כמעט ישר צפונה, קצת פחות מ-4 מייל.' }, { t: 'הגשם עבר. החזר את FTC לאפס', on: s => { s.s.rainCell = null; }, ok: s => s.s.rain < .05, hint: 'סובב עד הסוף שמאלה.' }] },
      { t: 'שורת נקודות על המסך', brief: 'משדר SART פועל באזור. אתר אותו ומדוד כיוון ומרחק אליו.', setup(s) { const [x, y] = [-2.9, -2.3]; s.s.sart = { x, y }; s.w.own.spd = 0; s.set({ ri: 5, sea: .7 }); s.ready(); }, end: 'הנקודה הקרובה למרכז היא מיקום המשדר. כשמתקרבים הנקודות הופכות לקשתות ואז למעגלים.',
        steps: [{ t: 'עבור לטווח 12 מייל כדי לראות את כל 12 הנקודות', ok: s => s.range() === 12, hint: 'RANGE ▲.' }, { t: 'הורד את STC כדי לא למחוק את האות', ok: s => s.s.sea < .3, hint: 'סובב שמאלה, מתחת לשליש.' }, { t: 'הנח EBL ו-VRM על מיקום האסדה', ok: s => near(s, s.w.rel(s.s.sart), 3, .35), hint: 'האסדה בנקודה הקרובה ביותר למרכז, בדרום-מערב.' }, { t: 'מה המרחק מהנקודה הראשונה לאחרונה, בערך?', ask: ['כ-8 מייל', 'כ-1 מייל', 'כ-24 מייל', 'חצי מייל'], hint: '12 נקודות, כ-0.64 מייל ביניהן.' }] },
      { t: 'מכ"ם אחר מפריע', brief: 'המסך מתמלא נקודות בספירלות, ומשהו מסתתר מתחת לקו החרטום.', setup(s) { s.w.tg = [{ n: 'A', x: 0, y: 4, cog: 0, sog: 0, rcs: .62 }]; s.w.own.spd = 0; s.w.own.hdg = s.w.own.ord = 0; s.s.jam = true; s.ready(); }, end: 'כל הסמנים ניתנים להעלמה, כדי שלא יסתירו מטרה קטנה.',
        steps: [{ t: 'סלק את הדי המכ"ם האחר', ok: s => s.s.ir, hint: 'IR, ‏INTERFERENCE REJECTION. המתן לסיבוב מלא.' }, { t: 'העלם לרגע את קו החרטום', ok: s => s.s.hm > 0, hint: 'HM.' }, { t: 'הנח EBL ו-VRM על המטרה שמתחתיו', ok: s => near(s, T(s, 'A'), 3, .25), hint: 'ישר לפנים, כ-4 מייל. אפשר גם לגרור את כדור הסמן.' }, { t: 'הנמך את הבהירות לשיט לילה', ok: s => s.s.brill < 2, hint: 'BRILL.' }] }
    ],
    quiz: [
      ['מטרה בכיוון קבוע ומרחקה קטן. מה המשמעות?', ['סכנת התנגשות', 'המטרה מתרחקת', 'המטרה עוגנת', 'החזרה כפולה'], 'כיוון קבוע ומרחק קטן הם הסימן הקלאסי לסכנת התנגשות.'],
      ['היכן על הצג מופיעות הפרעות מגלי הים, ומה מנחית אותן?', ['סביב המרכז, STC', 'בשולי הצג, FTC', 'על קו החרטום, HM', 'בכל הצג, BRILL'], 'STC = ANTI CLUTTER SEA. עודף ממנו מוחק סירות קטנות קרובות.'],
      ['איזה תדר מפעיל SART?', ['X-band, ‏9 GHz', 'S-band, ‏3 GHz', 'VHF', '406 MHz'], 'מכ"ם S-band לא יראה SART.'],
      ['מה מודדים ב-VRM?', ['מרחק', 'כיוון', 'מהירות', 'גובה גל'], 'VRM: טבעת מרחק משתנה. EBL: קו כיוון.'],
      ['כל התמונה חלשה אף שה-GAIN תקין. מה בודקים?', ['TUNE', 'EBL', 'N-UP', 'TRAILS'], 'TUNE מתאים את תדר המקלט לתדר המדויק של המשדר.'],
      ['מה עושה המכ"ם במצב STBY?', ['מוכן לשידור אך אינו משדר', 'משדר בהספק נמוך', 'רק קולט', 'כבוי'], 'במעבר ל-TX הוא עובד מיד, בלי להמתין לחימום.'],
      ['איזה פקד מסנן הפרעות גשם?', ['FTC', 'STC', 'TUNE', 'EBL'], 'FTC = ANTI CLUTTER RAIN.'],
      ['כמה סיבובים לדקה עושה אנטנת המכ"ם?', ['24', '6', '60', '100'], 'היא משדרת וקולטת לסירוגין תוך כדי הסיבוב.'],
      ['למה המכ"ם לא משדר וקולט בו זמנית?', ['הקולטנים יישרפו מעוצמת השידור', 'כדי לחסוך חשמל', 'כי האנטנה כבדה', 'כי התדרים שונים'], 'לכן יש מפסק שידור/קליטה.'],
      ['פולס צר נותן:', ['הפרדת עצמים טובה וטווח קטן', 'הפרדה גרועה וטווח גדול', 'הפרדה טובה וטווח גדול', 'אין השפעה'], 'ובפולס רחב ההפך.'],
      ['הגל חזר אחרי 100 מיקרו-שניות. מה הטווח?', ['15 ק"מ', '30 ק"מ', '3 ק"מ', '150 ק"מ'], '3x10^8 כפול 0.0001 הם 30 ק"מ הלוך ושוב. חלקי 2.'],
      ['מה הסכנה בהנחתה מוגזמת של הפרעות?', ['מטרות עם החזר חלש נעלמות', 'האנטנה נעצרת', 'הטווח גדל', 'המשדר נשרף'], 'הרגישות יורדת גם למטרות אמיתיות.'],
      ['מה מדויק יותר במכ"ם?', ['מדידת מרחק', 'מדידת כיוון', 'שתיהן שוות', 'זיהוי שם הספינה'], 'רוחב האלומה מורח את המטרה לצדדים ומקטין את דיוק הכיוון.'],
      ['מה מגביל בעיקר את טווח הגילוי של ספינה?', ['גובה האנטנה וגובה המטרה', 'גודל המסך', 'מהירות הספינה', 'השעה ביום'], 'גלי המכ"ם מוגבלים על ידי האופק.'],
      ['באיזה תחום פועלים מכ"מי יאכטות?', ['X, ‏8-12 GHz', 'L, ‏1-2 GHz', 'KU, ‏12-18 GHz', 'VHF'], 'S משמש רוב מכ"מי החיפוש של כלי השיט, C ניווט וצבא.'],
      ['מה עושה השבירה באטמוספירה לאופק המכ"ם?', ['מגדילה אותו', 'מקטינה אותו', 'לא משפיעה', 'מבטלת אותו'], 'הגלים מתעקמים מעט עם כדור הארץ.'],
      ['נקודות בספירלות על כל הצג. מה זה ומה עושים?', ['מכ"ם אחר באותו תדר, INTERFERENCE REJECTION', 'גשם, FTC', 'SART, מפליגים אליו', 'גלי ים, STC'], 'ההדים של המכ"ם האחר מופיעים בטווחים לא נכונים.'],
      ['מה היתרון של North-up?', ['הכיוונים ביחס לצפון, וקל להשוות למפה', 'מה שימין במסך תמיד מימין לך', 'לא צריך חיבור לשום מכשיר', 'הטווח גדול יותר'], 'לשם כך המכ"ם חייב להיות מחובר ל-GPS.']
    ]
  });
}
