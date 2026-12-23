/* Wind instrument, clinometer, and the true / apparent wind triangle. */
{
  const vec = (d, k) => [k * Math.sin(d * RAD), k * Math.cos(d * RAD)], pol = (x, y) => [norm(Math.atan2(x, y) / RAD), Math.hypot(x, y)];
  function create(host) {
    const s = { wd: 0, ws: 14, h: 50, ord: 50, v: 6, tru: false, reef: false, sails: true, tri: false, gust: 0 };
    let g = ''; for (let i = 0; i <= 24; i++) { const a = i * 15 - 180, m = a % 30 === 0; g += `<path d="M130 32v${m ? 13 : 8}" stroke="#111" stroke-width="${m ? 3 : 1.5}" transform="rotate(${a} 130 130)"/>`; if (m && Math.abs(a) < 180 && a) g += `<text x="${130 + 72 * Math.sin(a * RAD)}" y="${136 - 72 * Math.cos(a * RAD)}" text-anchor="middle" font-size="18" font-weight="700" fill="#111">${Math.abs(a)}</text>`; }
    const arc = (a, b, col) => `<path d="M${130 + 101 * Math.sin(a * RAD)} ${130 - 101 * Math.cos(a * RAD)}A101 101 0 0 ${b > a ? 1 : 0} ${130 + 101 * Math.sin(b * RAD)} ${130 - 101 * Math.cos(b * RAD)}" fill="none" stroke="${col}" stroke-width="9"/>`;
    let k = ''; for (let a = -45; a <= 45; a += 5) k += `<path d="M130 ${a % 10 ? 187 : 180}v${a % 10 ? 7 : 14}" stroke="#111" stroke-width="2" transform="rotate(${-a} 130 60)"/>${a % 10 ? '' : `<text x="${130 + 107 * Math.sin(a * RAD)}" y="${66 + 107 * Math.cos(a * RAD)}" text-anchor="middle" font-size="15" font-weight="600" fill="#111">${Math.abs(a)}</text>`}`;
    const root = el(`<div class="unit"><div class="badge"><span>WIND</span><small>WIND &nbsp; CLINOMETER</small></div><div class="wnd">
      <figure><svg viewBox="0 0 260 300" font-family="Barlow Condensed,Arial" data-part="dial"><defs><linearGradient id="wg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#98a2a6"/><stop offset="1" stop-color="#4a5458"/></linearGradient></defs><rect width="260" height="300" rx="22" fill="url(#wg)"/><circle cx="130" cy="130" r="116" fill="#2a3033"/><circle cx="130" cy="130" r="109" fill="#eef0ea"/>${arc(-20, -60, '#d8341f')}${arc(20, 60, '#1f8f5a')}${g}<path d="M130 60c22 26 24 60 18 96h-36c-6-36-4-70 18-96z" fill="none" stroke="#8b969a" stroke-width="2"/><rect x="93" y="139" width="74" height="40" rx="5" fill="#b9c4ae" stroke="#22282b" stroke-width="3"/><text id="ws" x="130" y="170" text-anchor="middle" font-size="30" font-family="Share Tech Mono,monospace" fill="#111"></text><text id="wm" x="130" y="214" text-anchor="middle" font-size="17" font-weight="700" fill="#111"></text><g id="wn"><path d="M127 134 130 40 133 134Z" fill="#111"/><path d="M126 134h8v18h-8z" fill="#111"/></g><circle cx="130" cy="130" r="8" fill="#111"/></svg>
      <div class="ov g">${key('tru', 'TRUE / APP', '', 'tru')}${key('tri', 'VECTORS', '', 'tri')}</div></figure>
      <figure><svg viewBox="0 0 260 260" font-family="Barlow Condensed,Arial" data-part="clin"><circle cx="130" cy="130" r="128" fill="#8a5f17"/><circle cx="130" cy="130" r="122" fill="#e7c566"/><circle cx="130" cy="130" r="108" fill="#8a5f17"/><circle cx="130" cy="130" r="104" fill="#fbfbf6"/><text x="130" y="218" text-anchor="middle" font-size="15" font-weight="700" fill="#111">CLINOMETER</text>${k}<g id="cn"><path d="M127 60 130 178 133 60Z" fill="#111"/><path d="M130 180 122 156h16z" fill="#111"/></g><circle cx="130" cy="60" r="12" fill="#111"/></svg></figure>
      <canvas class="scene" data-part="view"></canvas></div>
      <div class="helm" dir="ltr" data-part="helm"><span class="wheel"></span><button data-h="-10">−10</button><button data-h="-1">−1</button><output></output><button data-h="1">+1</button><button data-h="10">+10</button></div>
      <div class="act"><label data-part="spd">מהירות <input type="range" min="0" max="12" step=".5" id="sp"></label><button data-a="reef" data-part="reef"></button></div><p class="note"></p></div>`);
    host.append(root); const q = i => $('#' + i, root), W = 480, H = 330, c = scr($('canvas', root), W, H); c.tz = host.clientWidth < 480 ? 1.35 : 1; let t = 0, heel = 0, an = 0;
    const app = () => { const [a, b] = vec(s.wd, s.ws + s.gust), [x, y] = vec(s.h, s.v), [d, k] = pol(a + x, b + y); return { ang: diff(d, s.h), kn: k, dir: d }; };
    const tHeel = () => { const a = app(); return s.sails ? clamp(a.kn * a.kn * .085 * Math.abs(Math.sin(a.ang * RAD)) * (s.reef ? .52 : 1), 0, 44) * (a.ang > 0 ? -1 : 1) : 0; };
    root.addEventListener('click', e => { const b = e.target.closest('[data-h],[data-a],[data-k]'); if (!b) return; snd.click(); const d = b.dataset; if (d.h) s.ord = norm(s.ord + +d.h); if (d.a) s.reef = !s.reef; if (d.k === 'tru') s.tru = !s.tru; if (d.k === 'tri') s.tri = !s.tri; });
    q('sp').oninput = e => s.v = +e.target.value;
    const arrow = (x, y, x2, y2, col, l) => { const a = Math.atan2(y2 - y, x2 - x); c.strokeStyle = c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 14 * Math.cos(a - .4), y2 - 14 * Math.sin(a - .4)); c.lineTo(x2 - 14 * Math.cos(a + .4), y2 - 14 * Math.sin(a + .4)); c.fill(); if (l) txt(c, l, (x + x2) / 2 + 8, (y + y2) / 2 - 6, 19, '#fff'); };
    function draw() {
      const a = app(), ta = diff(s.wd, s.h), sh = s.tru ? ta : a.ang; an += diff(sh, an) * .2; q('wn').setAttribute('transform', `rotate(${an} 130 130)`); q('ws').textContent = (s.tru ? s.ws + s.gust : a.kn).toFixed(1); q('wm').textContent = s.tru ? 'TRUE' : 'APP'; q('cn').setAttribute('transform', `rotate(${heel} 130 60)`);
      let k = c.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#2c8794'); k.addColorStop(1, '#0c4a56'); c.fillStyle = k; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#ffffff2e'; c.lineWidth = 2; const wr = s.wd * RAD; for (let i = 0; i < 40; i++) { const p = t * (s.ws + s.gust) * 4, x = (((i * 139) % 560 - p * Math.sin(wr)) % 560 + 560) % 560 - 40, y = (((i * 71) % 400 + p * Math.cos(wr)) % 400 + 400) % 400 - 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 * Math.sin(wr), y - 20 * Math.cos(wr)); c.stroke(); }
      c.save(); c.translate(150, 175); c.rotate(s.h * RAD); c.fillStyle = '#f7f7f2'; c.beginPath(); c.moveTo(0, -84); c.quadraticCurveTo(38, -10, 22, 74); c.lineTo(-22, 74); c.quadraticCurveTo(-38, -10, 0, -84); c.fill(); c.fillStyle = '#b5622d'; c.fillRect(-13, 24, 26, 40);
      if (s.sails) { const sd = a.ang > 0 ? -1 : 1, tr = clamp(Math.abs(a.ang) * .5 - 8, 4, 82) * RAD * sd; c.strokeStyle = '#fff6d8'; c.lineWidth = s.reef ? 6 : 9; c.lineCap = 'round'; const L = s.reef ? 60 : 86; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(L * .5 * Math.sin(tr) + sd * 12, -20 + L * .5 * Math.cos(tr), L * Math.sin(tr), -20 + L * Math.cos(tr)); c.moveTo(0, -80); c.quadraticCurveTo(sd * 20, -50, sd * (s.reef ? 10 : 18), -18); c.stroke(); c.lineCap = 'butt'; } c.fillStyle = '#59656a'; c.beginPath(); c.arc(0, -20, 5, 0, 7); c.fill(); c.restore();
      if (s.tri) {
        const S = 8, [tx, ty] = vec(s.wd + 180, s.ws + s.gust), [bx, by] = vec(s.h + 180, s.v), ox = 370, oy = 165, mx = (tx + bx) * S / 2, my = -(ty + by) * S / 2, x0 = ox - mx, y0 = oy - my, x1 = x0 + bx * S, y1 = y0 - by * S, x2 = x1 + tx * S, y2 = y1 - ty * S;
        c.fillStyle = '#081012b8'; c.fillRect(262, 0, 218, H); arrow(x0, y0, x1, y1, '#ff8a5a', 'BOAT'); arrow(x1, y1, x2, y2, '#9fe3b5', 'TRUE'); arrow(x0, y0, x2, y2, '#ffd978', 'APP');
      } else { c.save(); c.translate(400, 74); c.fillStyle = '#081012b0'; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.fill(); c.rotate(wr + Math.PI); c.fillStyle = '#9fe3b5'; c.beginPath(); c.moveTo(0, -36); c.lineTo(13, -10); c.lineTo(4, -10); c.lineTo(4, 34); c.lineTo(-4, 34); c.lineTo(-4, -10); c.lineTo(-13, -10); c.fill(); c.restore(); if (!s.quiz) txt(c, 'TRUE ' + deg3(s.wd), 400, 148, 20, '#fff', 'center'); else { c.fillStyle = '#0f515d'; c.fillRect(340, 14, 120, 124); txt(c, '?', 400, 96, 60, '#fff', 'center'); } }
      $('output', root).textContent = 'HDG ' + deg3(s.ord); $('.wheel', root).style.transform = `rotate(${diff(s.ord, s.h) * 3}deg)`; q('sp').value = s.v; const r = $('[data-a=reef]', root); r.textContent = s.reef ? 'פתח צמצום' : 'צמצם מפרשים'; r.classList.toggle('on', s.reef);
      $('[data-k=tru]', root).classList.toggle('lit', s.tru); $('[data-k=tri]', root).classList.toggle('lit', s.tri);
      $('.note', root).textContent = Math.abs(heel) > 28 ? 'הטיה חזקה: הסיפון נכנס למים.' : `הרוח על דופן ${a.ang > 0 ? 'ימין' : 'שמאל'}.`;
    }
    draw();
    return { s, app, heel: () => Math.abs(heel), tick(dt) { t += dt; const d = diff(s.ord, s.h); s.h = norm(Math.abs(d) < 12 * dt ? s.ord : s.h + Math.sign(d) * 12 * dt); heel += (tHeel() + Math.sin(t * 1.4) * .8 - heel) * Math.min(1, dt * 2); draw(); }, go(o) { Object.assign(s, o); s.ord = s.h; } };
  }
  DEV.push({
    id: 'wind', name: 'רוח והטיה', short: 'מד רוח וכלינומטר', title: 'מד רוח וכלינומטר',
    intro: 'המחוג מראה את הרוח שמרגישים על הסיפון, לא את הרוח שנושבת באמת. כאן תקרא זווית ועוצמה, תחשב רוח אמיתית ותשמור על הטיה בטוחה.',
    art: `<svg viewBox="0 0 130 100"><rect x="4" y="3" width="80" height="94" rx="9" fill="#7b878b"/><circle cx="44" cy="43" r="37" fill="#2a3033"/><circle cx="44" cy="43" r="34" fill="#eef0ea"/><path d="M33 13a32 32 0 0 0-17 14" stroke="#d8341f" stroke-width="5" fill="none"/><path d="M55 13a32 32 0 0 1 17 14" stroke="#1f8f5a" stroke-width="5" fill="none"/><path d="M43 47 68 22 47 50Z" fill="#111"/><rect x="31" y="51" width="26" height="15" rx="2" fill="#aebfa2"/><text x="44" y="63" text-anchor="middle" font-size="12" font-family="Arial" font-weight="700">24.3</text><g fill="#22282b"><circle cx="16" cy="88" r="4"/><circle cx="34" cy="88" r="4"/><circle cx="54" cy="88" r="4"/><circle cx="72" cy="88" r="4"/></g><circle cx="103" cy="66" r="25" fill="#c99a3a"/><circle cx="103" cy="66" r="20" fill="#fbfbf6"/><path d="M88 78a20 20 0 0 0 30 0" stroke="#111" stroke-width="3" fill="none" stroke-dasharray="2 2"/><path d="M102 54 94 80 105 55Z" fill="#111"/></svg>`,
    create, parts: {
      dial: ['מד רוח', 'הזווית נמדדת מהחרטום: <b>ירוק</b> לימין, <b>אדום</b> לשמאל, עד 180. המספר במרכז: עוצמה בקשרים.'], tru: ['TRUE / APP', '<bdi>APP</bdi>: רוח מדומה, כמו שנמדדת על הסיפון. <bdi>TRUE</bdi>: הרוח האמיתית, אחרי הפחתת תנועת הספינה.'],
      tri: ['VECTORS', 'משולש הרוחות: הרוח המדומה היא סכום הרוח האמיתית ורוח התנועה.'], clin: ['כלינומטר', 'מד הטיה. מטוטלת עם שיכוך שמן, 0 במרכז ועד 45 לכל צד.'], view: ['מבט מלמעלה', 'קווי הרוח על הים הם הרוח האמיתית.'],
      helm: ['הגה', 'שנה קורס וראה איך הזווית לרוח משתנה.'], spd: ['מהירות הספינה', 'הגבר והסתכל על הרוח המדומה: היא נחלשת או מתחזקת ונעה לכיוון החרטום.'], reef: ['צמצום מפרשים', 'פחות שטח מפרש, פחות הטיה.']
    },
    learn: [
      ['רוח מדומה ואמיתית', '<ul><li><b>רוח מדומה</b> (<bdi>apparent</bdi>): מה שמראה המד בזמן תנועה.</li><li><b>רוח אמיתית</b> (<bdi>true</bdi>): מה שהיה נמדד בעגינה.</li></ul><p>בקדמית המדומה חזקה מהאמיתית. בגבית היא חלשה ממנה.</p>'],
      ['חישוב הרוח האמיתית', '<ol><li>כיוון הרוח המדומה: קורס ועוד זווית המד. ירוק מוסיפים, אדום מחסירים.</li><li>משרטטים את וקטור המדומה.</li><li>מפחיתים את וקטור הספינה, לפי הקורס והמהירות.</li><li>מה שנשאר הוא הרוח האמיתית.</li></ol><pre>COURSE 060  9 kn\nAPP    GREEN 40  17 kn  -> from 100\nTRUE   from 128  11.5 kn</pre>'],
      ['ואיך נפליג?', '<p>בתרגיל הרוח האמיתית נושבת כ-70 מעלות על דופן ימין: בין קדמית קהה לצד. אפשר להרים מפרשים, במפנה ימני.</p>'],
      ['כלינומטר', '<p>מראה את זווית ההטיה של הספינה. הטיה גדולה מאטה את הספינה, מעמיסה על ההגה ומסכנת את הצוות. מצמצמים מפרשים או נופלים מהרוח.</p>'],
      ['עוד ציוד מהשיעור', '<ul><li><b>כננת</b> (<bdi>winch</bdi>): שני כיווני סיבוב, שני יחסי הילוך. משחררים ומותחים חבלי מפרש.</li><li><b>מגינים</b> (<bdi>fenders</bdi>): מונעים פגיעה בין הדופן לרציף או לכלי שיט אחר.</li></ul>'],
      ['פינת הניווט', '<p>בפינת הניווט של יאכטה נמצאים יחד: מכ"ם, <bdi>DSC, SSB</bdi>, נווטקס, טלפון לווייני ושעוני בקרה.</p>']
    ],
    missions: [
      { t: 'לקרוא את המד', brief: 'המד מראה רוח מדומה. קרא זווית, צד ועוצמה.', setup(s) { s.go({ wd: 330, ws: 12, h: 20, v: 5, quiz: true }); }, end: 'אדום 40 פירושו 40 מעלות משמאל לחרטום.',
        steps: [{ t: 'מאיזה צד הרוח?', ask: ['שמאל (אדום)', 'ימין (ירוק)', 'מהחרטום', 'מהירכתיים'], hint: 'לאן נוטה המחוג?' }, { t: 'מה הזווית מהחרטום? (דיוק של 5)', num: s => Math.abs(s.app().ang), tol: 5, hint: 'כל שנתה עבה היא 30, דקה 15.' }, { t: 'מה העוצמה המדומה?', num: s => s.app().kn, tol: .6, hint: 'המספר במרכז.' }, { t: 'הצג את הרוח האמיתית', ok: s => s.s.tru, hint: 'TRUE / APP.' }] },
      { t: 'חישוב רוח אמיתית', brief: 'קורס 060, מהירות 9 קשר. המד: ירוק 40, ‏17 קשר. חשב את הרוח האמיתית.', setup(s) { s.go({ wd: 129.8, ws: 11.65, h: 60, v: 9, quiz: true }); }, end: 'התשובה מהשיעור: כ-128 מעלות וכ-11.5 קשר.',
        steps: [{ t: 'מאיזה כיוון, במעלות מצפון, מגיעה הרוח המדומה?', num: () => 100, tol: 1, hint: '60 + 40.' }, { t: 'הצג את משולש הרוחות', ok: s => s.s.tri, hint: 'VECTORS.' }, { t: 'מאיזה כיוון נושבת הרוח האמיתית?', num: () => 129, tol: 6, wrap: true, hint: 'שרטט על דף: 17 קשר מ-100, פחות 9 קשר מ-060.' }, { t: 'מה העוצמה שלה?', num: () => 11.5, tol: 1, hint: 'אורך הצלע השלישית. אפשר לבדוק ב-TRUE.' }, { t: 'באיזו הפלגה ובאיזה מפנה?', ask: ['בין קדמית קהה לצד, מפנה ימני', 'גבית, מפנה שמאלי', 'קדמית חדה, מפנה שמאלי', 'אי אפשר להפליג'], hint: 'כ-70 מעלות על דופן ימין.' }] },
      { t: 'קדמית', brief: 'הפלג כך שהרוח המדומה תהיה ירוק 45.', setup(s) { s.go({ wd: 90, ws: 13, h: 330, v: 6 }); }, end: 'פנייה לעבר הרוח מקטינה את הזווית, נפילה ממנה מגדילה.',
        steps: [{ t: 'כוון לירוק 45, עד 4 מעלות', ok: s => Math.abs(s.app().ang - 45) < 4 && Math.abs(diff(s.s.ord, s.s.h)) < 1, hint: 'המחוג בין 30 ל-60 בצד הירוק. פנה ימינה, אל הרוח.' }, { t: 'הרוח המדומה כאן חזקה או חלשה מהאמיתית?', ask: ['חזקה', 'חלשה', 'שווה', 'תלוי בעומק'], hint: 'השווה עם TRUE / APP.' }] },
      { t: 'גבית מטעה', brief: 'אתה מפליג בגבית, והרוח מרגישה נעימה.', setup(s) { s.go({ wd: 180, ws: 20, h: 10, v: 9 }); }, end: 'לפני פנייה אל הרוח בודקים תמיד את האמיתית ומצמצמים.',
        steps: [{ t: 'מה עוצמת הרוח המדומה?', num: s => s.app().kn, tol: .8, hint: 'APP.' }, { t: 'מה עוצמת הרוח האמיתית?', num: () => 20, tol: .6, hint: 'TRUE.' }, { t: 'מה יקרה אם תפנה עכשיו אל הרוח?', ask: ['הרוח המדומה תתחזק מאוד', 'הרוח תיחלש', 'לא ישתנה דבר', 'הרוח האמיתית תסתובב'], hint: 'תנועת הספינה תתווסף אליה במקום להיגרע.' }] },
      { t: 'הטיה מסוכנת', brief: 'משב מגיע. קרא את הכלינומטר והחזר את הספינה להטיה בטוחה.', setup(s) { s.go({ wd: 60, ws: 13, h: 5, v: 6 }); s.s.gust = 5; }, end: 'מצמצמים מוקדם. כשכבר קשה, זה מאוחר.',
        steps: [{ t: 'המתן, וקרא את ההטיה (דיוק של 4 מעלות)', num: s => s.heel(), tol: 4, hint: 'כל שנתה ארוכה היא 10 מעלות.' }, { t: 'הורד את ההטיה מתחת ל-20 מעלות', ok: s => s.heel() < 20, hint: 'צמצם מפרשים.' }] }
    ],
    quiz: [
      ['מה מראה מד הרוח במצב APP בזמן הפלגה?', ['רוח מדומה', 'רוח אמיתית', 'כיוון הזרם', 'מהירות הספינה'], 'סכום הרוח האמיתית ורוח התנועה.'],
      ['קורס 060, המד מראה ירוק 40. מאיזה כיוון הרוח המדומה?', ['100', '020', '040', '160'], 'ירוק הוא ימין, ולכן מוסיפים.'],
      ['קורס 060 במהירות 9, מדומה ירוק 40 ו-17 קשר. מה הרוח האמיתית?', ['כ-128°, כ-11.5 קשר', '100°, ‏17 קשר', '040°, ‏8 קשר', '060°, ‏26 קשר'], 'מחסירים את וקטור הספינה.'],
      ['אדום 60 במד הרוח:', ['60 מעלות משמאל לחרטום', '60 מעלות מימין', 'כיוון 060 מצפון', '60 קשר'], 'אדום שמאל, ירוק ימין.'],
      ['מה מודד כלינומטר?', ['זווית הטיה', 'עוצמת רוח', 'זווית הגה', 'עומק'], 'מטוטלת עם שיכוך שמן.'],
      ['בגבית הרוח המדומה לעומת האמיתית:', ['חלשה יותר', 'חזקה יותר', 'שווה', 'הפוכה תמיד'], 'הספינה בורחת מהרוח.'],
      ['איך מקטינים הטיה?', ['מצמצמים מפרשים או נופלים מהרוח', 'מגבירים מהירות אל הרוח', 'פותחים את כל המפרשים', 'מכבים את המד'], 'פחות כוח צידי.'],
      ['לשם מה משמשים fenders?', ['הגנה על הדופן מפני הרציף', 'מתיחת חבלים', 'מדידת רוח', 'עגינה בלב ים'], 'מגינים.'],
      ['לשם מה משמשת winch?', ['מתיחת חבלים בכוח מוגבר', 'מדידת מהירות', 'ניקוי הממיר', 'היגוי'], 'שני כיווני סיבוב.']
    ]
  });
}
