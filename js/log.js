/* Speed logs: paddle wheel, mechanical, venturi, doppler, GPS, and the two rule-of-thumb methods. */
{
  const TY = { paddle: ['חשמלי', 'גלגל כפות מסתובב בזרימה. חיישן סופר סיבובים.', v => `${Math.round(v * 5)} PULSES/s`], mech: ['מכני', 'מדחף נגרר מאחור ומסובב את החבל. המונה הופך סיבובים לקשרים.', v => `${Math.round(v * 60)} REV/min`], vent: ['ונטורי', 'הצינור צר, המים מואצים והלחץ יורד. מודדים את הפרש הלחצים.', v => `dP ${(v * v * 1.3).toFixed(0)} hPa`], dop: ['דופלר', 'גל קול נשלח קדימה וחוזר מחלקיקים ומבועות בתדר גבוה יותר. מודדים את שינוי התדר.', v => `dF +${Math.round(v * 137)} Hz`] };
  function create(host) {
    const s = { v: 5, cur: 0, type: 'paddle', foul: 0, out: false, chip: null, chipT: 0, rope: null, ropeN: 0, hide: false };
    const root = el(`<div class="unit"><div class="badge"><span>SPEED LOG</span><small>KNOTS</small></div><div class="face lg"><div>
      <canvas class="scene" data-part="hull"></canvas></div><div>
      <svg viewBox="0 0 200 200" data-part="dial"><circle cx="100" cy="100" r="98" fill="#8d989c"/><circle cx="100" cy="100" r="90" fill="#0b0d0e"/><g id="tk"></g><text x="100" y="130" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Barlow Condensed,Arial">KNOTS</text><g id="nd"><path d="M96 112 100 26 104 112Z" fill="#ff6a2a"/></g><circle cx="100" cy="100" r="9" fill="#444d50"/><text id="dv" x="100" y="156" text-anchor="middle" font-size="24" fill="#ffd978" font-family="Share Tech Mono,monospace"></text></svg>
      <div class="lcd sg" data-part="gps"><div class="sm"><span>GPS</span><span>SOG</span></div><div class="big" id="sog"></div></div></div></div>
      <div class="seg" data-part="types">${Object.entries(TY).map(([k, v]) => `<button data-t="${k}">${v[0]}</button>`).join('')}</div>
      <div class="act"><label data-part="thr">מהירות הספינה <input type="range" min="0" max="10" step=".5" id="th"></label></div>
      <div class="act"><button data-a="chip" data-part="chip">זרוק חפץ מהחרטום</button><button data-a="rope" data-part="rope">חבל קשרים, 10 שניות</button><button data-a="out" data-part="pad"></button><button data-a="clean">נקה את הגלגל</button></div><p class="note"></p></div>`);
    host.append(root); const q = i => $('#' + i, root), W = 480, H = 330, c = scr($('canvas', root), W, H); c.tz = host.clientWidth < 480 ? 1.35 : 1; let g = '', t = 0, pv = 0, ang = 0;
    for (let i = 0; i <= 10; i++) { const a = -135 + i * 27; g += `<path d="M100 14v12" stroke="#fff" stroke-width="3" transform="rotate(${a} 100 100)"/><text x="${100 + 64 * Math.sin(a * RAD)}" y="${106 - 64 * Math.cos(a * RAD)}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Barlow Condensed,Arial">${i}</text>`; } q('tk').innerHTML = g;
    const read = () => s.type === 'paddle' ? s.out ? 0 : s.v * (1 - s.foul) : s.v;
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-t],[data-a]'); if (!b) return; snd.click(); if (b.dataset.t) s.type = b.dataset.t;
      const a = b.dataset.a; if (a === 'chip') { s.chip = 0; s.chipT = 0; s.rope = null; } if (a === 'rope') { s.rope = 0; s.ropeN = 0; s.chip = null; } if (a === 'out') { s.out = !s.out; s.type = 'paddle'; } if (a === 'clean' && s.out) { s.foul = 0; s.cleaned = true; }
    });
    q('th').oninput = e => s.v = +e.target.value;
    function draw() {
      const L = 330, x0 = 70, wy = 150; let k = c.createLinearGradient(0, 0, 0, wy); k.addColorStop(0, '#a9d3dc'); k.addColorStop(1, '#f3dcc0'); c.fillStyle = k; c.fillRect(0, 0, W, wy);
      k = c.createLinearGradient(0, wy, 0, H); k.addColorStop(0, '#2f8a96'); k.addColorStop(1, '#06303a'); c.fillStyle = k; c.fillRect(0, wy, W, H);
      c.strokeStyle = '#ffffff40'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = W - ((i * 97 + t * s.v * 14) % (W + 60)), y = wy + 14 + (i * 53) % 160; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + s.v * 4, y); c.stroke(); }
      c.fillStyle = '#f7f7f2'; c.beginPath(); c.moveTo(x0, 108); c.lineTo(x0 + L + 6, 100); c.quadraticCurveTo(x0 + L - 30, 176, x0 + L - 110, 184); c.lineTo(x0 + 60, 184); c.quadraticCurveTo(x0 + 6, 176, x0, 108); c.fill(); c.fillStyle = '#b3202c'; c.beginPath(); c.moveTo(x0 + 6, 152); c.lineTo(x0 + L - 14, 152); c.quadraticCurveTo(x0 + L - 50, 180, x0 + L - 110, 184); c.lineTo(x0 + 60, 184); c.quadraticCurveTo(x0 + 16, 178, x0 + 6, 152); c.fill();
      c.fillStyle = '#5a2a10'; c.fillRect(x0 + 150, 184, 70, 46); c.fillStyle = '#dfe6e6'; c.fillRect(x0 + 90, 84, 130, 24); c.fillStyle = '#234'; for (let i = 0; i < 4; i++) c.fillRect(x0 + 100 + i * 30, 90, 20, 9); c.strokeStyle = '#8b969a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + 190, 104); c.lineTo(x0 + 190, 0); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, 60); c.lineTo(x0 + L, 60); c.moveTo(x0, 54); c.lineTo(x0, 66); c.moveTo(x0 + L, 54); c.lineTo(x0 + L, 66); c.stroke(); txt(c, 'LOA 12 m', x0 + 60, 52, 20, '#0b2c33');
      const sx = x0 + 250;
      if (s.type === 'paddle') { c.save(); c.translate(sx, s.out ? 120 : 190); c.rotate(ang); c.fillStyle = '#23282b'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillRect(-4, 0, 8, 17); } c.fillStyle = '#ffd978'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); if (s.foul) { c.strokeStyle = '#3f8f3a'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(4 * Math.cos(i), 4 * Math.sin(i), 9 + i * 2, i, i + 2); c.stroke(); } } c.restore(); }
      if (s.type === 'mech') { c.strokeStyle = '#d9c48c'; c.lineWidth = 3; c.setLineDash([8, 4]); c.lineDashOffset = -ang * 6; c.beginPath(); c.moveTo(x0 + 2, 112); c.quadraticCurveTo(40, 210, 20, 220); c.stroke(); c.setLineDash([]); c.save(); c.translate(20, 222); c.scale(1, Math.cos(ang)); c.fillStyle = '#c99a3a'; c.fillRect(-4, -14, 9, 28); c.restore(); }
      if (s.type === 'vent') { c.fillStyle = '#e7ebeb'; c.beginPath(); c.moveTo(300, 250); c.lineTo(350, 250); c.quadraticCurveTo(385, 268, 420, 250); c.lineTo(470, 250); c.lineTo(470, 310); c.lineTo(420, 310); c.quadraticCurveTo(385, 292, 350, 310); c.lineTo(300, 310); c.fill(); c.strokeStyle = '#1c7f9a'; c.lineWidth = 3; for (const y of [265, 280, 295]) { c.beginPath(); c.moveTo(304, y); c.quadraticCurveTo(385, 280 + (y - 280) * .3, 466, y); c.stroke(); } txt(c, 'P1', 314, 244, 18, '#fff'); txt(c, 'P2 < P1', 362, 244, 18, '#ffd978'); }
      if (s.type === 'dop') { c.strokeStyle = '#ffd978'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const r = (t * 60 + i * 30) % 120; c.globalAlpha = 1 - r / 120; c.beginPath(); c.arc(sx, 190, r, -.3, .6); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#23282b'; c.fillRect(sx - 10, 182, 20, 12); c.fillStyle = '#ffffffb0'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(sx + 50 + i * 16, 200 + (i * 37) % 40, 2.5, 0, 7); c.fill(); } }
      if (s.chip != null) { const x = x0 + L - s.chip / 12 * L; c.fillStyle = '#ff7a2a'; c.beginPath(); c.arc(x, wy + 2 + Math.sin(t * 3) * 2, 8, 0, 7); c.fill(); }
      if (s.rope != null) { c.strokeStyle = '#e8d8a8'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 112); c.lineTo(0, 156); c.stroke(); for (let i = 0; i < 5; i++) { const f = ((i + s.ropeN % 1) / 5), x = x0 - f * x0; c.fillStyle = '#b3202c'; c.beginPath(); c.arc(x, 112 + f * 44, 6, 0, 7); c.fill(); } }
      if (s.chip != null || s.rope != null) { c.fillStyle = '#081012d8'; c.fillRect(W - 122, 8, 114, 40); txt(c, `${(s.chip != null ? s.chipT : s.rope).toFixed(1)} s`, W - 16, 38, 30, '#d9f3ee', 'right', 1); }
      const v = read(); pv += (v - pv) * .15; q('nd').setAttribute('transform', `rotate(${-135 + pv * 27} 100 100)`); q('dv').textContent = s.hide ? '?' : v.toFixed(1); q('nd').setAttribute('visibility', s.hide ? 'hidden' : 'visible'); q('sog').textContent = s.hide ? '--' : Math.max(0, s.v + s.cur).toFixed(1); q('th').value = s.v; q('th').disabled = s.hide;
      $$('[data-t]', root).forEach(b => b.classList.toggle('on', b.dataset.t === s.type)); const o = $('[data-a=out]', root); o.textContent = s.out ? 'החזר את החיישן' : 'שלוף את החיישן'; o.classList.toggle('on', s.out);
      $('.note', root).innerHTML = s.chip >= 12 ? `החפץ עבר 12 מטר ב-<bdi>${s.chipT.toFixed(1)}</bdi> שניות.` : s.rope >= 10 ? `ב-10 שניות עברו <bdi>${Math.round(s.ropeN)}</bdi> קשרים, קשר בכל מטר.` : s.out ? 'החיישן בחוץ, והפקק סוגר את הפתח.' : `${TY[s.type][1]} <bdi>${s.hide ? '' : TY[s.type][2](read())}</bdi>`;
    }
    draw();
    return { s, read, sog: () => s.v + s.cur, tick(dt) { t += dt; ang += dt * read() * 2.4; if (s.chip != null && s.chip < 12) { s.chipT += dt; s.chip = Math.min(12, s.chip + s.v / 2 * dt); if (s.chip >= 12) s.chipT = 24 / s.v; } if (s.rope != null && s.rope < 10) { s.rope = Math.min(10, s.rope + dt); s.ropeN = s.v / 2 * s.rope; } draw(); } };
  }
  DEV.push({
    id: 'log', name: 'מד מהירות', short: 'מכני, חשמלי, ונטורי, דופלר', title: 'מד מהירות: ביחס למים או לקרקע?',
    intro: 'חמישה מדי מהירות, שני סוגים של מהירות. כאן תראה איך כל אחד פועל, תחשב מהירות עם חפץ צף ושעון, ותמצא את הזרם.',
    art: `<svg viewBox="0 0 130 100"><circle cx="48" cy="50" r="45" fill="#8d989c"/><circle cx="48" cy="50" r="40" fill="#0b0d0e"/><g stroke="#fff" stroke-width="3">${[...Array(11)].map((_, i) => `<path d="M48 13v7" transform="rotate(${-135 + i * 27} 48 50)"/>`).join('')}</g><path d="M45 54 48 20 51 54Z" fill="#ff6a2a" transform="rotate(35 48 50)"/><circle cx="48" cy="50" r="5" fill="#59656a"/><g transform="translate(104 66)"><path d="M-9-40H9V-6H-9Z" fill="#59656a"/><g fill="#22282b" stroke="#7b878b"><path d="M-5-26H5V0H-5ZM-5 0H5V26H-5ZM-26-5V5H0V-5ZM0-5V5H24V-5Z"/></g><circle r="6" fill="#ffd978"/></g></svg>`,
    create, demo(s) { s.s.cur = 1; },
    parts: {
      dial: ['מד מהירות', 'מהירות <b>ביחס למים</b> (<bdi>STW</bdi>), בקשרים.'], gps: ['GPS SOG', 'מחשב תמיד את המהירות <b>ביחס לקרקע</b>. ההפרש בינו לבין מד המהירות הוא הזרם.'],
      types: ['ארבעה עקרונות מדידה', 'עבור ביניהם וראה מה נמדד בפועל: סיבובים, הפרש לחצים או שינוי תדר.'], hull: ['גוף הספינה', 'כאן רואים את החיישן ואת הזרימה סביבו. אורך הספינה 12 מטר.'],
      pad: ['החיישן החשמלי', 'צומח ימי עוצר את גלגל הכפות. שולפים את החיישן מבפנים, סוגרים את הפתח בפקק, מנקים ומחזירים.'], thr: ['מנוע', 'קובע את מהירות הספינה במים.'],
      chip: ['חפץ צף', 'זורקים מהחרטום ומודדים זמן עד הירכתיים. מהירות היא דרך חלקי זמן.'], rope: ['חבל קשרים', 'מכאן המונח "קשר". זורקים חבל עם קשרים במרחקים קבועים וסופרים.']
    },
    learn: [
      ['מכני', '<p>מדחף נזרק לים מאחורי כלי השיט ומסתובב. החבל מסתובב איתו ומחובר לתצוגה, שהופכת את הסיבובים למהירות בקשרים.</p>'],
      ['חשמלי', '<p>גלגל כפות (<bdi>paddle wheel</bdi>) בתחתית הספינה. הזרימה מסובבת אותו והחיישן סופר סיבובים.</p><p><b>ניקוי:</b> שולפים את החיישן מתוך הספינה, סוגרים את הפתח בפקק, מסירים את הצומח ומחזירים. הקריאה חוזרת להיות אמינה.</p>'],
      ['ונטורי', '<p>המים עוברים בצינור רחב ונדחקים לחלק צר. המהירות עולה והלחץ יורד. הפרש הלחצים נמדד ומומר למהירות.</p>'],
      ['דופלר', '<p>המשדר שולח גל קול קדימה, וחלקו חוזר מבועות אוויר ומחלקיקים במים. אנחנו נעים קדימה, ולכן התדר החוזר <b>גבוה</b> יותר. שינוי התדר נותן את המהירות.</p>'],
      ['GPS', '<p>המכשיר היחיד כאן שמחשב תמיד מהירות ביחס <b>לקרקע</b>.</p>'],
      ['למה "קשר"?', '<p>זרקו מאחור חבל עם קשרים במרחקים קבועים וספרו.</p><pre>5 knots of rope, 1 m apart, in 10 s\n5 m / 10 s = 0.5 m/s\n0.5 x 2 = 1 kn</pre><p>כלל אצבע: <b>מטר לשנייה הוא כ-2 קשר</b>.</p>'],
      ['חפץ צף', '<pre>LOA 12 m, 6 s\n12 / 6 = 2 m/s\n2 x 2 = 4 kn</pre>'],
      ['מציאת הזרם', '<p>לפי <bdi>GPS</bdi> עברנו 20 מייל ב-4 שעות: 5 קשר ביחס לקרקע. לפי המנועים 4 קשר במים. הזרם: קשר אחד, <b>עם</b> כיוון ההפלגה.</p>']
    ],
    missions: [
      { t: 'חפץ צף', brief: 'כל מדי המהירות מקולקלים. מצא את המהירות בעזרת חפץ צף. אורך הספינה 12 מטר.', setup(s) { s.s.v = 4; s.s.hide = true; }, end: '12 חלקי 6 הם 2 מטר לשנייה, כלומר 4 קשר.',
        steps: [{ t: 'זרוק חפץ מהחרטום והמתן שיעבור את הירכתיים', ok: s => s.s.chip >= 12, hint: 'הלחצן הראשון.' }, { t: 'כמה שניות עברו?', num: s => s.s.chipT, tol: .5, hint: 'השעון בפינת המסך.' }, { t: 'מה המהירות במטרים לשנייה?', num: () => 2, tol: .1, hint: '12 חלקי הזמן.' }, { t: 'ובקשרים?', num: () => 4, tol: .2, hint: 'כפול 2.' }] },
      { t: 'חבל קשרים', brief: 'השיטה העתיקה: חבל עם קשר בכל מטר.', setup(s) { s.s.v = 3; s.s.hide = true; }, end: '15 מטר ב-10 שניות הם 1.5 מטר לשנייה, כלומר 3 קשר.',
        steps: [{ t: 'שחרר את החבל ל-10 שניות', ok: s => s.s.rope >= 10, hint: 'הלחצן השני.' }, { t: 'כמה קשרים עברו?', num: () => 15, tol: 1, hint: 'קרא את השורה שמתחת.' }, { t: 'מה המהירות בקשרים?', num: () => 3, tol: .2, hint: '15 / 10 x 2.' }] },
      { t: 'קריאה חשודה', brief: 'מד המהירות החשמלי מראה הרבה פחות מה-GPS, ואין כאן זרם.', setup(s) { s.s.v = 6; s.s.foul = .8; }, end: 'השוואה קבועה ל-GPS מגלה תקלה כזאת מוקדם.',
        steps: [{ t: 'מה הסיבה הסבירה?', ask: ['צומח ימי על גלגל הכפות', 'ה-GPS מודד ביחס למים', 'המצפן לא מכויל', 'הרוח התחזקה'], hint: 'הסתכל על הגלגל מתחת לספינה.' }, { t: 'שלוף את החיישן', ok: s => s.s.out, hint: 'סוגרים את הפתח בפקק.' }, { t: 'נקה אותו', ok: s => s.s.foul === 0, hint: 'נקה את הגלגל.' }, { t: 'החזר וודא שהקריאות שוות', ok: s => !s.s.out && Math.abs(s.read() - s.sog()) < .3, hint: 'החזר את החיישן.' }] },
      { t: 'מצא את הזרם', brief: 'הפלגת לפי ה-GPS ‏20 מייל ב-4 שעות. לפי המנועים המהירות 4 קשר.', setup(s) { s.s.v = 4; s.s.cur = 1; }, end: 'אם ה-SOG קטן ממהירות המים, הזרם נגדנו.',
        steps: [{ t: 'מה המהירות ביחס לקרקע?', num: () => 5, tol: 0, hint: '20 / 4.' }, { t: 'מה עוצמת הזרם?', num: () => 1, tol: 0, hint: '5 - 4.' }, { t: 'מה הכיוון הכללי שלו?', ask: ['עם כיוון ההפלגה', 'נגד כיוון ההפלגה', 'ניצב לה', 'אי אפשר לדעת אם יש זרם'], hint: 'הקרקע חולפת מהר יותר מהמים.' }, { t: 'עכשיו הזרם התהפך. האט או האץ עד שה-SOG יהיה 5', on: s => { s.s.cur = -1; }, ok: s => Math.abs(s.sog() - 5) < .1, hint: 'צריך 6 קשר במים.' }] },
      { t: 'ארבעה עקרונות', brief: 'עבור בין סוגי המדידה וזהה מה כל אחד מודד.', noExam: true, end: 'כל הארבעה מודדים ביחס למים. רק GPS מודד ביחס לקרקע.',
        steps: [{ t: 'הצג את מד הוונטורי', ok: s => s.s.type === 'vent', hint: 'השורה שמתחת לצג.' }, { t: 'מה קורה ללחץ בחלק הצר?', ask: ['יורד', 'עולה', 'לא משתנה', 'מתאפס'], hint: 'המהירות עולה.' }, { t: 'הצג את מד הדופלר', ok: s => s.s.type === 'dop', hint: 'דופלר.' }, { t: 'אנחנו מפליגים קדימה. התדר החוזר:', ask: ['גבוה מהתדר ששודר', 'נמוך ממנו', 'זהה לו', 'לא חוזר'], hint: 'מתקרבים לחלקיקים.' }, { t: 'הצג את המד המכני', ok: s => s.s.type === 'mech', hint: 'מדחף נגרר.' }] }
    ],
    quiz: [
      ['איזה מכשיר יחשב תמיד מהירות ביחס לקרקע?', ['GPS', 'מד חשמלי', 'ונטורי', 'מד מכני'], 'כל השאר מודדים את תנועת המים ליד הספינה.'],
      ['אורך הספינה 12 מטר, ומצוף חלף מחרטום לירכתיים ב-6 שניות. מה המהירות?', ['4 קשר', '2 קשר', '6 קשר', '12 קשר'], '2 מטר לשנייה, כפול 2.'],
      ['איך מנקים את האימפלור של מד מהירות חשמלי?', ['שולפים את החיישן, סוגרים בפקק, מנקים ומחזירים', 'מגבירים מהירות', 'מכבים ומדליקים', 'צובעים אותו'], 'הצומח הימי הוא שעוצר אותו.'],
      ['20 מייל ב-4 שעות לפי GPS, ו-4 קשר לפי המנועים. מה הזרם?', ['קשר אחד עם כיוון ההפלגה', 'קשר אחד נגד', '5 קשר', 'אין זרם'], '5 פחות 4.'],
      ['מה נמדד במד ונטורי?', ['הפרש לחצים', 'שינוי תדר', 'סיבובי מדחף', 'זמן הד'], 'בחלק הצר המהירות עולה והלחץ יורד.'],
      ['מה נמדד במד דופלר?', ['שינוי התדר החוזר', 'הפרש לחצים', 'עומק', 'סיבובים'], 'התדר חוזר גבוה יותר כשנעים קדימה.'],
      ['ממה חוזר גל הקול במד דופלר?', ['בועות אוויר וחלקיקים במים', 'לוויין', 'ספינות אחרות', 'גוף הספינה'], 'חלק קטן מהגל חוזר.'],
      ['10 קשרים במרחק מטר עברו ב-10 שניות. מה המהירות?', ['2 קשר', '10 קשר', '1 קשר', '5 קשר'], 'מטר לשנייה הוא כ-2 קשר.'],
      ['מד המהירות מראה 6 וה-GPS מראה 4. מה קורה?', ['זרם נגדי של 2 קשר', 'זרם עוזר של 2 קשר', 'אין זרם', 'זרם של 10 קשר'], 'הקרקע חולפת לאט יותר מהמים.'],
      ['איך פועל מד מהירות מכני?', ['מדחף נגרר מסובב חבל שמחובר למונה', 'גל קול נשלח קדימה', 'לוויינים מודדים מרחק', 'הפרש לחצים בצינור'], 'המונה הופך סיבובים לקשרים.']
    ]
  });
}
