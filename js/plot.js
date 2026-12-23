/* Relative-motion plotting sheet: three marks, line of approach, CPA, vector triangle. */
{
  const xy = (b, r) => [r * Math.sin(b * RAD), r * Math.cos(b * RAD)], bd = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1]; return { b: norm(Math.atan2(x, y) / RAD), d: Math.hypot(x, y) }; };
  const solve = (m, c, v) => {                 // marks [[brg,rng]x3] 6 min apart; own course and speed
    const P = m.map(p => xy(...p)), h = .2, rx = P[2][0] - P[0][0], ry = P[2][1] - P[0][1], o = xy(c, v * h), W = [P[0][0] - o[0], P[0][1] - o[1]], T = bd(W, P[2]);
    const k = -(P[2][0] * rx + P[2][1] * ry) / (rx * rx + ry * ry), C = [P[2][0] + rx * k, P[2][1] + ry * k]; return { P, W, C, cpa: Math.hypot(...C), min: k * 12, tc: T.b, ts: T.d / h, rel: bd(P[0], P[2]) };
  };
  const after = (m, c, v, nc, nv) => { const r = solve(m, c, v), t = xy(r.tc, r.ts), o = xy(nc, nv), x = t[0] - o[0], y = t[1] - o[1], p = r.P[2], k = -(p[0] * x + p[1] * y) / (x * x + y * y || 1e-9), C = [p[0] + x * k, p[1] + y * k]; return { C, cpa: Math.hypot(...C), side: diff(bd([0, 0], C).b, nc), dir: [x, y] }; };
  const EX = {
    e1a: { c: 60, v: 6, t: 480, m: [[10, 9], [10, 8], [10, 7]] }, e1b: { c: 60, v: 6, t: 480, m: [[180, 9], [190, 8], [200, 7]] }, e2: { c: 320, v: 12, t: 480, m: [[30, 9], [20, 8], [10, 7.5]] }, e3: { c: 340, v: 6, t: 720, m: [[320, 6], [324, 5], [330, 4]] },
    e4: { c: 0, v: 6, t: 480, m: [[180, 9], [180, 8], [180, 7]] }, e5: { c: 0, v: 9, t: 480, m: [[30, 9], [30, 8], [30, 7]] }, e7: { c: 270, v: 8, t: 360, m: [[90, 8], [90, 7.5], [90, 7]] }, b: { c: 340, v: 12, t: 480, m: [[300, 10], [300, 9], [300, 8]] }
  };
  const hm = m => { m = Math.round(m); return pad(m / 60) + pad(m % 60); };
  function create(host) {
    const s = { ex: EX.e5, marks: [], b: 30, r: 9, line: false, perp: false, own: false, tri: false, tool: 'mark', zoom: false, rule: null, nc: 0, nv: 9, nw: false };
    const B = (a, t, p = a) => `<button data-a="${a}" data-part="${p}">${t}</button>`;
    const root = el(`<div class="unit plot"><div class="badge"><span>PLOTTING SHEET</span><small>12 NM &nbsp; NORTH UP</small></div><div class="face pl"><div class="sheet"><canvas data-part="sheet"></canvas></div><div>
      <div class="lcd" id="info" data-part="info"></div>
      <div class="pmb" data-part="cur"><span>BRG</span><button data-b="-10">−10</button><button data-b="-1">−1</button><output id="ob"></output><button data-b="1">+1</button><button data-b="10">+10</button><span>RNG</span><button data-r="-1">−1</button><button data-r="-.5">−½</button><output id="or"></output><button data-r=".5">+½</button><button data-r="1">+1</button></div>
      <div class="act pa">${B('mark', 'סמן מטרה')}${B('line', 'קו תנועה יחסית')}${B('perp', 'אנך מהמרכז')}${B('own', 'וקטור עצמי')}${B('tri', 'סגור משולש')}${B('ruler', 'סרגל')}${B('zoom', 'הגדל')}${B('clr', 'נקה')}</div>
      <div class="pmb" id="nw" data-part="nw"><span>NEW CSE</span><button data-c="-10">−10</button><button data-c="-1">−1</button><output id="oc"></output><button data-c="1">+1</button><button data-c="10">+10</button><span>SPD</span><button data-v="-1">−1</button><i></i><output id="ov"></output><i></i><button data-v="1">+1</button></div></div></div><p class="note"></p></div>`);
    host.append(root); const q = i => $('#' + i, root), cv = $('canvas', root), W = 520, c = scr(cv, W, W), Z = 19.5, mid = () => { if (!s.zoom || !s.marks.length) return [0, 0, 1]; const P = pts().slice(1); const x = P.map(p => p[0]), y = P.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y); return [(x0 + x1) / 2, (y0 + y1) / 2, clamp(16 / Math.max(x1 - x0, y1 - y0, 4), 1, 4)]; }; let V = [0, 0, 1]; const X = p => W / 2 + (p[0] - V[0]) * Z * V[2], Y = p => W / 2 - (p[1] - V[1]) * Z * V[2]; c.tz = host.clientWidth < 480 ? 1.45 : 1; let msg = '', dirty = true;
    const S = () => solve(s.ex.m, s.ex.c, s.ex.v), full = () => s.marks.length === 3;
    const pts = () => { const r = S(), a = [[0, 0]]; if (s.marks.length) a.push(...s.marks.map(m => xy(...m))); if (s.perp) a.push(r.C); if (s.own) a.push(r.W); return a; };
    function act(a) {
      msg = ''; const e = s.ex.m[s.marks.length];
      if (a === 'mark') { s.tool = 'mark'; if (full()) msg = 'כבר סומנו שלוש נקודות.'; else if (Math.abs(diff(s.b, e[0])) <= 1.5 && Math.abs(s.r - e[1]) <= .3) s.marks.push(e); else msg = `הסמן לא במקום. צריך תכווין ${pad(e[0], 3)} וטווח ${e[1]}.`; }
      if (a === 'line') full() ? s.line = true : msg = 'קודם מסמנים שלוש נקודות.'; if (a === 'perp') s.line ? s.perp = true : msg = 'קודם מותחים את קו התנועה היחסית.';
      if (a === 'own') full() ? s.own = true : msg = 'קודם מסמנים שלוש נקודות.'; if (a === 'tri') s.own ? s.tri = true : msg = 'קודם משרטטים את הווקטור העצמי.';
      if (a === 'ruler') { s.tool = s.tool === 'ruler' ? 'mark' : 'ruler'; } if (a === 'zoom') s.zoom = !s.zoom; if (a === 'clr') Object.assign(s, { marks: [], line: false, perp: false, own: false, tri: false, zoom: false, rule: null });
      if (msg) snd.beep(300, 120); dirty = true;
    }
    root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; snd.click(); if (d.a) act(d.a); if (d.b) s.b = norm(Math.round(s.b) + +d.b); if (d.r) s.r = clamp(Math.round(s.r * 2) / 2 + +d.r, 0, 12); if (d.c) s.nc = norm(s.nc + +d.c); if (d.v) s.nv = clamp(s.nv + +d.v, 0, 20); dirty = true; });
    let dn = false; const pos = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * W - W / 2) / Z / V[2] + V[0], (W / 2 - (e.clientY - r.top) / r.height * W) / Z / V[2] + V[1]]; }, snap = p => { let b = p, d = .6 / V[2]; for (const k of pts()) { const z = Math.hypot(k[0] - p[0], k[1] - p[1]); if (z < d) { d = z; b = k; } } return b; };
    const mv = e => { const p = pos(e); if (s.tool === 'ruler') s.rule = [s.rule[0], snap(p)]; else { const z = bd([0, 0], p); s.b = Math.round(z.b) % 360; s.r = Math.min(12, Math.round(z.d * 4) / 4); } dirty = true; };
    cv.onpointerdown = e => { dn = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } if (s.tool === 'ruler') { const p = snap(pos(e)); s.rule = [p, p]; } mv(e); e.preventDefault(); }; cv.onpointermove = e => dn && mv(e); cv.onpointerup = cv.onpointercancel = () => dn = false;
    const ln = (a, b, col, w = 3, dash = []) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.moveTo(X(a), Y(a)); c.lineTo(X(b), Y(b)); c.stroke(); c.setLineDash([]); };
    const arw = (a, b, col, n) => { ln(a, b, col, 3.5); const mx = (X(a) + X(b)) / 2, my = (Y(a) + Y(b)) / 2, t = Math.atan2(Y(b) - Y(a), X(b) - X(a)); c.fillStyle = col; for (let i = 0; i < n; i++) { c.save(); c.translate(mx + Math.cos(t) * i * 9, my + Math.sin(t) * i * 9); c.rotate(t); c.beginPath(); c.moveTo(9, 0); c.lineTo(-4, -7); c.lineTo(-4, 7); c.fill(); c.restore(); } };
    function draw() {
      dirty = false; V = mid(); c.fillStyle = '#f6f3e4'; c.fillRect(0, 0, W, W); c.strokeStyle = '#7fa8b8'; c.lineWidth = 1; for (let i = 2; i <= 12; i += 2) { c.beginPath(); c.arc(X([0, 0]), Y([0, 0]), i * Z * V[2], 0, 7); c.stroke(); }
      for (let a = 0; a < 360; a += 5) { const p = xy(a, 12), o = xy(a, a % 10 ? 11.8 : 11.6); ln(o, p, '#4f7d8e', 1); if (a % 30 === 0) { const z = xy(a, 12.6); txt(c, pad(a, 3), X(z), Y(z) + 6, 16, '#2b5564', 'center'); ln([0, 0], p, '#b9d0d6', 1); } }
      for (let i = 2; i <= 10; i += 2) txt(c, i, X([0, i]) + 4, Y([0, i]) + 16, 15, '#2b5564');
      const r = S(), P = s.marks.map(m => xy(...m)); arw([0, 0], xy(s.ex.c, s.ex.v * .2), '#1b3f9a', 1); txt(c, 'OWN', X(xy(s.ex.c, s.ex.v * .2)) + 6, Y(xy(s.ex.c, s.ex.v * .2)), 16, '#1b3f9a');
      if (s.line) { const k = bd(P[0], P[2]), far = xy(k.b, 20); ln(P[0], [P[0][0] + far[0], P[0][1] + far[1]], '#111', 2); arw(P[0], P[2], '#111', 1); } if (s.perp) { ln([0, 0], r.C, '#c4380a', 3); c.fillStyle = '#c4380a'; c.beginPath(); c.arc(X(r.C), Y(r.C), 6, 0, 7); c.fill(); txt(c, 'CPA', X(r.C) + 9, Y(r.C) + 18, 19, '#c4380a'); }
      if (s.own) { arw(r.W, P[0], '#1b3f9a', 1); txt(c, 'W', X(r.W) - 8, Y(r.W) + 18, 18, '#1b3f9a', 'right'); } if (s.tri) arw(r.W, P[2], '#0b7a4f', 2);
      if (s.nw && s.tri) { const a = after(s.ex.m, s.ex.c, s.ex.v, s.nc, s.nv), n = Math.hypot(...a.dir) || 1; ln(P[2], [P[2][0] + a.dir[0] / n * 20, P[2][1] + a.dir[1] / n * 20], '#8a2bb0', 3, [9, 6]); ln([0, 0], a.C, '#8a2bb0', 2); ln([0, 0], xy(s.nc, s.nv * .2), '#8a2bb0', 3); }
      P.forEach((p, i) => { c.strokeStyle = '#c4380a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(p) - 7, Y(p) - 7); c.lineTo(X(p) + 7, Y(p) + 7); c.moveTo(X(p) + 7, Y(p) - 7); c.lineTo(X(p) - 7, Y(p) + 7); c.stroke(); if (i === 1 && !s.zoom) return; const e = P.length > 1 ? bd(P[0], P[P.length - 1]).b * RAD : 0, k = i === 0 ? -1 : 1, o = i === 1 ? [Math.cos(e) * 34, Math.sin(e) * 34] : [Math.sin(e) * k * 32, -Math.cos(e) * k * 26]; txt(c, hm(s.ex.t + i * 6), X(p) + o[0], Y(p) + o[1] + 6, 17, '#7a2408', 'center'); });
      if (s.tool === 'mark' && !full()) { const p = xy(s.b, s.r); ln([0, 0], p, '#e8892a', 1.5, [5, 5]); c.strokeStyle = '#e8892a'; c.lineWidth = 2.5; c.beginPath(); c.arc(X(p), Y(p), 9, 0, 7); c.stroke(); }
      if (s.rule) { ln(...s.rule, '#8a2bb0', 5); }
      const u = s.rule && bd(...s.rule); q('info').innerHTML = `OWN ${pad(s.ex.c, 3)}° ${s.ex.v} kn<br>${s.ex.m.map((m, i) => `${i < s.marks.length ? '×' : '·'} ${hm(s.ex.t + i * 6)} ${pad(m[0], 3)}° ${m[1]} NM`).join('<br>')}<br>${s.tool === 'ruler' ? u ? `RULER ${pad(Math.round(u.b) % 360, 3)}° ${u.d.toFixed(1)} NM` : 'RULER: גרור בין שתי נקודות' : ''}${s.nw && s.tri ? `<br>NEW CPA ${after(s.ex.m, s.ex.c, s.ex.v, s.nc, s.nv).cpa.toFixed(1)} NM` : ''}`;
      q('ob').textContent = pad(Math.round(s.b) % 360, 3); q('or').textContent = s.r; q('oc').textContent = pad(s.nc, 3); q('ov').textContent = s.nv; q('nw').style.display = s.nw ? '' : 'none';
      for (const [k, v] of [['zoom', s.zoom], ['ruler', s.tool === 'ruler'], ['line', s.line], ['perp', s.perp], ['own', s.own], ['tri', s.tri]]) $(`[data-a=${k}]`, root).classList.toggle('on', v); $('.note', root).textContent = msg;
    }
    draw();
    return { s, act, res: S, cur(b, r) { s.b = b; s.r = r; dirty = true; }, load(k, nw) { act('clr'); s.ex = EX[k]; s.nc = s.ex.c; s.nv = s.ex.v; s.nw = !!nw; [s.b, s.r] = [0, 6]; msg = ''; dirty = true; }, now: () => after(s.ex.m, s.ex.c, s.ex.v, s.nc, s.nv), all() { s.marks = s.ex.m.slice(); s.line = s.perp = s.own = s.tri = true; dirty = true; }, tick() { if (dirty) draw(); } };
  }
  const hhmm = (h, m) => h * 100 + m;
  const base = (k, cpaH) => { const x = EX[k], r = solve(x.m, x.c, x.v), e = x.t + 12 + r.min; return [
    ...x.m.map((m, i) => ({ t: `סמן את המטרה בשעה <bdi>${hm(x.t + i * 6)}</bdi>: תכווין <bdi>${pad(m[0], 3)}</bdi>, טווח ${m[1]}`, ok: s => s.s.marks.length > i, hint: 'גרור את הסמן הכתום על הדף או השתמש בלחצנים, ואז "סמן מטרה".' })),
    { t: 'מתח את קו התנועה היחסית והורד אליו אנך מהמרכז', ok: s => s.s.perp, hint: '"קו תנועה יחסית", ואחריו "אנך מהמרכז".' }, { t: 'מה הקרבה המרבית, במיילים?', num: () => r.cpa, tol: .4, hint: cpaH || 'אורך הקו האדום. מדוד בסרגל או לפי הטבעות.' },
    { t: 'באיזו שעה? (ארבע ספרות)', num: () => +hm(e), tol: 4, hint: `ב-12 דקות עברה המטרה ${r.rel.d.toFixed(1)} מייל יחסית. מדוד מהסימון השלישי עד ה-CPA וחשב.` }]; };
  const tri = k => { const x = EX[k], r = solve(x.m, x.c, x.v); return [{ t: 'שרטט את הווקטור העצמי וסגור את המשולש', ok: s => s.s.tri, hint: '"וקטור עצמי" ואז "סגור משולש".' }, { t: 'מה קורס המטרה?', num: () => r.tc, tol: 5, wrap: true, hint: 'כיוון החץ הירוק, מ-W אל הסימון השלישי. מדוד בסרגל.' }, { t: 'מה מהירות המטרה, בקשרים?', num: () => r.ts, tol: 1.2, hint: 'אורך החץ הירוק כפול 5, כי הוא מכסה 12 דקות.' }]; };
  DEV.push({
    id: 'plot', name: 'תנועה יחסית', short: 'חישוב CPA וקורס מטרה', title: 'תנועה יחסית: האם נתנגש?',
    intro: 'שלושה סימונים בהפרש של 6 דקות, סרגל ומשולש. כאן תפתור את תרגילי הכיתה ותמצא קרבה מרבית, שעה, קורס ומהירות של המטרה.',
    art: `<svg viewBox="0 0 130 100"><path d="M6 6H124V94H6Z" fill="#f6f3e4"/><g fill="none" stroke="#7fa8b8"><circle cx="62" cy="54" r="12"/><circle cx="62" cy="54" r="24"/><circle cx="62" cy="54" r="36"/><path d="M62 14V94M22 54H102"/></g><path d="M96 16 40 76" stroke="#111" stroke-width="2.500"/><path d="M62 54 52 63" stroke="#c4380a" stroke-width="3"/><g stroke="#c4380a" stroke-width="3"><path d="M92 14l8 8M100 14l-8 8M82 25l8 8M90 25l-8 8M72 36l8 8M80 36l-8 8"/></g><path d="M112 34 96 18" stroke="#1b3f9a" stroke-width="3"/><path d="M112 34 76 40" stroke="#0b7a4f" stroke-width="3"/><path d="M108 60 122 88 100 92Z" fill="#8fd0cf99" stroke="#2b5564"/></svg>`,
    create, demo(s) { s.load('e2'); s.all(); },
    parts: {
      sheet: ['דף הפלוטינג', 'הספינה שלך במרכז, צפון למעלה, טבעת כל 2 מייל. גרור עליו כדי להזיז את הסמן או למדוד בסרגל.'], info: ['נתוני התרגיל', 'קורס ומהירות עצמיים, ושלושת הסימונים מהמכ"ם. מתחתם קריאת הסרגל.'], cur: ['מיקום הסמן', 'תכווין וטווח לסימון הבא.'],
      mark: ['סמן מטרה', 'שלושה סימונים בהפרש של 6 דקות: שעה, תכווין וטווח.'], line: ['קו תנועה יחסית', 'קו דרך הסימונים, מוארך אל מעבר למרכז. כך נעה המטרה ביחס אלינו.'], perp: ['אנך', 'המרחק הקצר ביותר מהמרכז לקו הוא ה-<bdi>CPA</bdi>. נקודת המפגש נותנת גם את השעה.'],
      own: ['וקטור עצמי', 'קטע שמסתיים בסימון הראשון, בכיוון הקורס שלנו. אורכו: המרחק שעברנו ב-12 דקות, חמישית מהמהירות.'], tri: ['משולש', 'מתחילת הווקטור העצמי אל הסימון השלישי: קורס המטרה. האורך כפול 5: מהירותה.'], zoom: ['הגדל', 'מגדיל את אזור הסימונים, כדי למדוד את המשולש בנוחות.'], clr: ['נקה', 'מתחיל את השרטוט מחדש.'], ruler: ['סרגל', 'גרור בין שתי נקודות. הוא נצמד לסימונים ומראה כיוון ומרחק.']
    },
    learn: [
      ['שלבי הפתרון', '<ol><li>מסמנים את המטרה 3 פעמים בהפרש של 6 דקות.</li><li>מותחים את קו התנועה היחסית.</li><li>מורידים אנך מהמרכז: קרבה מרבית וזמן.</li><li>משרטטים וקטור עצמי אל הסימון הראשון.</li><li>סוגרים משולש: קורס ומהירות המטרה.</li></ol>'],
      ['זמן ה-CPA', '<p>המרחק היחסי ב-12 דקות נותן מהירות יחסית.</p><pre>9 -> 8 -> 7 NM : 1 NM / 6 min\n7 NM left = 42 min\n0812 + 42 = 0854</pre>'],
      ['12 דקות הן חמישית שעה', '<p>וקטור עצמי: מהירות חלקי 5. מהירות המטרה: אורך כפול 5. ב-6 דקות: עשירית שעה.</p>'],
      ['תכווין קבוע וטווח קטן', '<p>הקו עובר במרכז, <bdi>CPA = 0</bdi>: מסלול התנגשות. אם התכווין משתנה יפה, אין סכנה.</p>'],
      ['איזה דופן נראה?', '<p>משווים את קורס המטרה לכיוון ממנה אלינו (תכווין הפוך). אם אנחנו מימין לחרטומה, נראה את דופן ימין שלה ובלילה אור ירוק. אם משמאל: דופן שמאל ואור אדום.</p>'],
      ['מי מפנה?', '<ul><li>שני כלים ממוכנים בקורסים חוצים: מי שרואה את השני <b>בימינו</b> מפנה דרך.</li><li>הכלי העוקף מפנה תמיד: תקנה 13.</li><li>ממוכן מפנה למפרשית שמפליגה במפרשים, אלא אם היא העוקפת. ליאכטה כזו יכולים להיות אורות צד ואור אדום מעל ירוק בתורן.</li><li>לבן מעל אדום בתורן: ספינת נתב.</li></ul>'],
      ['שינוי קורס', '<p>המטרה ממשיכה באותו וקטור. מחליפים רק את הווקטור העצמי, ומקבלים קו תנועה יחסית חדש מהסימון השלישי. בוחרים קורס שבו הקו החדש משיק למעגל המרחק הרצוי.</p>']
    ],
    missions: [
      { t: 'תרגיל 1: מטרה א׳', brief: 'קורס 060, ‏6 קשר. המטרה בתכווין 010, והטווח קטן. מצא קרבה מרבית ושעה.', setup(s) { s.load('e1a'); }, end: 'התשובה מהשיעור: קרבה 0, שעה 0854.', steps: [...base('e1a', 'הקו עובר דרך המרכז.'), { t: 'מה המסקנה?', ask: ['סכנת התנגשות: תכווין קבוע וטווח קטן', 'אין סכנה', 'המטרה עומדת', 'המטרה מתרחקת'], hint: 'CPA = 0.' }] },
      { t: 'תרגיל 1: מטרה ב׳', brief: 'אותה ספינה. מטרה שנייה: 180, ‏190, ‏200.', setup(s) { s.load('e1b'); }, end: 'התשובה מהשיעור: קרבה של כ-6 מייל.', steps: base('e1b') },
      { t: 'תרגיל 2', brief: 'קורס 320, ‏12 קשר. חשב קרבה מרבית, שעה, קורס ומהירות המטרה.', setup(s) { s.load('e2'); }, end: 'התשובה מהשיעור: 7 מייל, 0821, קורס 287, ‏24 קשר.', steps: [...base('e2'), ...tri('e2')] },
      { t: 'תרגיל 3', brief: 'קורס 340, ‏6 קשר. התכווין יחסי: אדום 20, ‏16, ‏10. בדף כבר המרנו לאמיתי.', setup(s) { s.load('e3'); }, end: 'התשובה מהשיעור: 2 מייל, 1231, קורס 089, ‏7 קשר, דופן ימין, אין סכנת התנגשות.', steps: [...base('e3'), ...tri('e3'), { t: 'איזה דופן של המטרה נראה?', ask: ['ימין', 'שמאל', 'חרטום', 'ירכתיים'], hint: 'המטרה בצפון-מערב ונעה מזרחה. אנחנו מימינה.' }] },
      { t: 'תרגיל 4', brief: 'קורס 000, ‏6 קשר. מטרה מאחור, 180, מתקרבת.', setup(s) { s.load('e4'); }, end: 'התשובה מהשיעור: קרבה 0, שעה 0854, קורס 000, ‏16 קשר.', steps: [...base('e4', 'הקו עובר דרך המרכז.'), ...tri('e4'), { t: 'מי מפנה דרך?', ask: ['היא, כי היא עוקפת', 'אנחנו, כי היא מימין', 'אנחנו, כי היא מהירה', 'אף אחד'], hint: 'כלי עוקף מפנה תמיד.' }] },
      { t: 'תרגיל 5', brief: 'קורס 360, ‏9 קשר. מטרה בתכווין קבוע 030.', setup(s) { s.load('e5'); }, end: 'התשובה מהשיעור: קרבה 0, שעה 0854, קורס 272, ‏5 קשר, דופן שמאל, אני מפנה.', steps: [...base('e5', 'הקו עובר דרך המרכז.'), ...tri('e5'), { t: 'איזה דופן של המטרה נראה?', ask: ['שמאל', 'ימין', 'ירכתיים', 'חרטום'], hint: 'היא נעה מערבה ואנחנו מדרום לה.' }, { t: 'שני הכלים ממוכנים. מי מפנה?', ask: ['אני', 'היא', 'שנינו', 'אף אחד'], hint: 'היא בצד ימין שלי.' }] },
      { t: 'תרגיל 6: שינוי קורס', brief: 'המשך תרגיל 5, בשעה 0812. בחר קורס או מהירות חדשים, כך שהמטרה תעבור במרחק מייל אחד על דופן שמאל.', setup(s) { s.load('e5', true); s.all(); }, end: 'פנייה ימינה, ברורה ומוקדמת, והמטרה עוברת משמאל.',
        steps: [{ t: 'לאיזה צד נפנה?', ask: ['ימינה', 'שמאלה', 'נמשיך ישר ונגביר', 'לא משנה'], hint: 'רוצים שהיא תישאר משמאל.' }, { t: 'שנה קורס או מהירות עד CPA חדש של מייל אחד על דופן שמאל', ok: s => { const a = s.now(); return Math.abs(a.cpa - 1) < .12 && a.side < 0; }, hint: 'שורת NEW CSE. הקו הסגול הוא התנועה היחסית החדשה.' }] },
      { t: 'תרגיל 7', brief: 'קורס 270, ‏8 קשר. מטרה מאחור, 090, מתקרבת לאט.', setup(s) { s.load('e7'); }, end: 'התשובה מהשיעור: קרבה 0, שעה 0736, קורס 270, ‏13 קשר, רואים את החרטום, תקנה 13.', steps: [...base('e7', 'הקו עובר דרך המרכז.'), ...tri('e7'), { t: 'שתיכן מפרשיות. לפי איזו תקנה נוהגים?', ask: ['תקנה 13: העוקף מפנה', 'תקנה 12: מפנה ימני ושמאלי', 'תקנה 15: חוצים', 'תקנה 14: חרטום לחרטום'], hint: 'היא מגיעה מאחור.' }] },
      { t: 'תרגיל בונוס: מטרה א׳', brief: 'קורס 340, ‏12 קשר. מטרה בתכווין קבוע 300. שים לב למי היא מפנה את הדופן.', setup(s) { s.load('b'); }, end: 'התשובה מהשיעור: קורס 039, ‏7.5 קשר.', steps: [...base('b', 'הקו עובר דרך המרכז.'), ...tri('b')] }
    ],
    quiz: [
      ['כמה סימונים עושים, ובאיזה הפרש?', ['3, בהפרש של 6 דקות', '2, בהפרש של דקה', '3, בהפרש של שעה', '6, בהפרש של 3 דקות'], 'סך הכול 12 דקות.'],
      ['תכווין קבוע והטווח קטן. מה המצב?', ['סכנת התנגשות', 'המטרה מתרחקת', 'המטרה עומדת', 'אין סכנה'], 'קו התנועה היחסית עובר במרכז.'],
      ['טווחים 9, 8, 7 בתכווין קבוע, הסימון האחרון ב-0812. מתי ה-CPA?', ['0854', '0842', '0900', '0819'], '7 מייל, 6 דקות למייל: 42 דקות.'],
      ['איך מוצאים קרבה מרבית?', ['אנך מהמרכז לקו התנועה היחסית', 'המרחק לסימון האחרון', 'אורך הווקטור העצמי', 'הטווח הממוצע'], 'המרחק הקצר ביותר לקו.'],
      ['הווקטור העצמי ל-12 דקות במהירות 10 קשר:', ['2 מייל', '10 מייל', '1 מייל', '5 מייל'], 'חמישית שעה.'],
      ['וקטור המטרה באורך 3 מייל ל-12 דקות. מה המהירות?', ['15 קשר', '3 קשר', '30 קשר', '6 קשר'], 'כפול 5.'],
      ['שני כלים ממוכנים חוצים, והשני מימינך. מי מפנה?', ['אתה', 'הוא', 'שניכם', 'המהיר יותר'], 'הכלי שרואה את השני בימינו מפנה.'],
      ['כלי מגיע מאחור ועוקף. מי מפנה?', ['העוקף', 'הנעקף', 'המפרשית תמיד', 'הקטן'], 'תקנה 13.'],
      ['המטרה מצפון-מזרח לך ונעה מערבה. איזה דופן תראה?', ['שמאל', 'ימין', 'ירכתיים בלבד', 'אי אפשר לדעת'], 'אתה מדרום לה, כלומר משמאלה.'],
      ['אדום 20 כשהקורס 340. מה התכווין האמיתי?', ['320', '000', '020', '340'], 'אדום הוא שמאל: מחסירים.'],
      ['שינית קורס. איזה וקטור לא משתנה?', ['של המטרה', 'העצמי', 'היחסי', 'כולם משתנים'], 'רק אתה פנית.'],
      ['איך בוחרים קורס להתחמקות במרחק מייל?', ['קו התנועה היחסית החדש משיק למעגל של מייל', 'מפנים תמיד 10 מעלות', 'מפליגים לכיוון המטרה', 'עוצרים'], 'והקו יוצא מהסימון השלישי.']
    ]
  });
}
