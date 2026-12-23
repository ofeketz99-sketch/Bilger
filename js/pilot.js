/* Autopilot head, rudder angle indicator, and the wind vane. */
{
  function create(host) {
    const s = { mode: 'STBY', h: 60, r: 0, rud: 0, man: 0, set: 60, gain: 4, sea: 0, wd: 0, vane: 0, boat: null, hit: false, fault: false, menu: false, swing: 0 };
    const root = el(`<div class="unit"><div class="badge"><span>AUTOPILOT</span><small>CONTROL &nbsp; COMPASS &nbsp; DRIVE</small></div><div class="face lg"><canvas class="scene" data-part="sea"></canvas><div>
      <div data-part="lcd">${pod('G-PILOT 3100', '<div class="fb" id="rb"></div><div class="sm"><span id="md"></span><span id="gn"></span></div><div class="big" id="hd"></div><div class="sm"><span id="st"></span><span>°M</span></div>', key('auto', 'AUTO', 'red', 'auto') + key('dn', '&lt;', '', 'arr', 'שמאלה') + key('up', '&gt;', '', 'arr', 'ימינה') + key('menu', 'MENU', '', 'menu'), 'MARINER')}</div>
      <svg viewBox="0 0 220 104" data-part="rai" style="margin-top:14px"><rect width="220" height="104" rx="8" fill="#0b0d0e" stroke="#59656a" stroke-width="3"/><text x="110" y="22" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="Barlow Condensed,Arial">RUDDER POSITION</text><g id="rt"></g><path id="rn" d="M108 96 110 40 112 96Z" fill="#ffd978"/></svg></div></div>
      <div class="helm" dir="ltr" data-part="wheel"><span class="wheel"></span><button data-m="-5">◀ הגה</button><button data-m="0">אמצע</button><button data-m="5">הגה ▶</button></div>
      <div class="act"><button data-a="vane" data-part="vane">הגה רוח</button><button data-a="sea" data-part="seas"></button><button data-a="fault" data-part="fault">הנח רמקול ליד חיישן המצפן</button></div><p class="note"></p></div>`);
    host.append(root); const q = i => $('#' + i, root), W = 480, H = 540, c = scr($('canvas', root), W, H); c.tz = host.clientWidth < 480 ? 1.35 : 1; let g = '', t = 0, bp = 0;
    for (let a = -40; a <= 40; a += 10) g += `<path d="M110 38v9" stroke="${a < 0 ? '#ff6a5a' : a > 0 ? '#5fd3a5' : '#fff'}" stroke-width="3" transform="rotate(${a * 1.4} 110 104)"/>`; q('rt').innerHTML = g;
    const comp = () => norm(s.h + (s.fault ? 35 : 0)), stand = () => { s.mode = 'STBY'; s.man = 0; };
    function press(k) {
      snd.click(); if (k === 'auto') { if (s.mode === 'AUTO') stand(); else { s.mode = 'AUTO'; s.set = Math.round(comp()); } }
      if (k === 'menu') s.menu = !s.menu; const d = k === 'up' ? 1 : k === 'dn' ? -1 : 0; if (d) { if (s.menu) s.gain = clamp(s.gain + d, 1, 9); else if (s.mode === 'AUTO') s.set = norm(s.set + d * 10); }
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-k],[data-a],[data-m]'); if (!b) return; if (b.dataset.k) return press(b.dataset.k); snd.click(); const a = b.dataset.a;
      if (b.dataset.m) { if (s.mode !== 'STBY') { s.tried = true; return; } s.man = +b.dataset.m ? clamp(s.man + +b.dataset.m, -30, 30) : 0; }
      if (a === 'vane') { if (s.mode === 'VANE') stand(); else { s.mode = 'VANE'; s.vane = diff(s.h, s.wd); } } if (a === 'sea') s.sea = (s.sea + 1) % 3; if (a === 'fault') s.fault = !s.fault;
    });
    function draw() {
      const cx = 240, cy = 290, a = s.h * RAD, k = c.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#2c8794'); k.addColorStop(1, '#0c4a56'); c.fillStyle = k; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#ffffff3a'; c.lineWidth = 2 + s.sea; for (let i = 0; i < 58; i++) { const x0 = (i * 137.7) % 560, y0 = (i * 83.3) % 620, p = t * 26, x = ((x0 - p * Math.sin(a)) % 560 + 560) % 560 - 40, y = ((y0 + p * Math.cos(a)) % 620 + 620) % 620 - 40; c.beginPath(); c.arc(x, y, 7 + s.sea * 4, 3.5, 5.9); c.stroke(); }
      if (s.mode === 'AUTO') { c.strokeStyle = '#ffd978'; c.setLineDash([10, 8]); c.lineWidth = 3; const b = (s.set - (s.fault ? 35 : 0)) * RAD; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 320 * Math.sin(b), cy - 320 * Math.cos(b)); c.stroke(); c.setLineDash([]); }
      if (s.boat) { const x = cx + s.boat.x * 90, y = cy - s.boat.y * 90; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 8, 17, .6, 0, 7); c.fill(); c.fillStyle = '#d8341f'; c.fillRect(x - 4, y - 4, 8, 8); txt(c, 'סירת דיג', x, y - 24, 19, '#fff', 'center'); }
      c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#ffffff50'; c.beginPath(); c.moveTo(-10, 50); c.lineTo(-26, 150); c.lineTo(26, 150); c.lineTo(10, 50); c.fill();
      c.save(); c.translate(0, 56); c.rotate(-s.rud * RAD); c.fillStyle = '#ff7a2a'; c.fillRect(-4, 0, 8, 26); c.restore(); if (s.mode === 'VANE') { c.save(); c.translate(0, 44); c.rotate((s.wd - s.h) * RAD); c.fillStyle = '#d8341f'; c.fillRect(-3, -6, 6, 34); c.restore(); }
      c.fillStyle = '#f7f7f2'; c.strokeStyle = '#22414a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(30, -10, 18, 56); c.lineTo(-18, 56); c.quadraticCurveTo(-30, -10, 0, -66); c.fill(); c.stroke(); c.fillStyle = '#b5622d'; c.fillRect(-11, 8, 22, 36); c.fillStyle = '#c3cccc'; c.fillRect(-9, -26, 18, 28); c.restore();
      const wa = s.wd * RAD; c.save(); c.translate(56, 58); c.fillStyle = '#081012b0'; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill(); c.rotate(wa + Math.PI); c.fillStyle = '#ffd978'; c.beginPath(); c.moveTo(0, -30); c.lineTo(11, -8); c.lineTo(3, -8); c.lineTo(3, 28); c.lineTo(-3, 28); c.lineTo(-3, -8); c.lineTo(-11, -8); c.fill(); c.restore(); txt(c, 'WIND ' + deg3(s.wd), 56, 120, 18, '#fff', 'center');
      txt(c, 'TRACK HDG ' + deg3(s.h), W - 12, 28, 20, '#fff', 'right');
      q('hd').textContent = pad(Math.round(comp()) % 360, 3); q('md').textContent = s.mode; q('gn').textContent = (s.menu ? 'SET ' : '') + 'RESP ' + s.gain; q('st').textContent = s.mode === 'AUTO' ? 'CTS ' + deg3(s.set) : s.mode === 'VANE' ? 'WIND ' + Math.abs(Math.round(s.vane)) + '°' : 'HAND';
      q('rb').style.setProperty('--w', clamp(s.rud / 30, -1, 1)); q('rn').setAttribute('transform', `rotate(${s.rud * 1.4} 110 104)`); $('.wheel', root).style.transform = `rotate(${s.rud * 5}deg)`;
      $('[data-k=auto]', root).classList.toggle('lit', s.mode === 'AUTO'); $('[data-a=vane]', root).classList.toggle('on', s.mode === 'VANE'); $('[data-a=fault]', root).classList.toggle('on', s.fault); $('[data-k=menu]', root).classList.toggle('lit', s.menu);
      $('[data-a=sea]', root).textContent = 'ים: ' + ['שקט', 'גלי', 'סוער'][s.sea];
      $('.note', root).textContent = s.hit ? 'ההגה האוטומטי המשיך ישר אל סירת הדיג. הוא לא רואה דבר.' : s.mode === 'VANE' && Math.abs(s.vane) > 140 ? 'בגבית הרוח המדומה חלשה, וההגה מתנדנד.' : s.mode === 'AUTO' && s.sea === 2 ? 'הים מסיט את החרטום מהר יותר משההגה מתקן.' : s.tried && s.mode !== 'STBY' ? 'מנוע הסרבו מחזיק את ההגה. AUTO מנתק אותו.' : '';
    }
    draw();
    return {
      s, press, comp, tick(dt) {
        dt = Math.min(dt, .1); t += dt; let w = s.man; const e = s.mode === 'AUTO' ? diff(s.set, comp()) : s.mode === 'VANE' ? diff(s.wd + s.vane, s.h) : 0, down = Math.abs(s.vane) > 140;
        if (s.mode === 'AUTO') w = clamp(e * s.gain * .32 - s.r * (s.gain > 6 ? .2 : 2.2), -30, 30); if (s.mode === 'VANE') w = clamp(e * (down ? .25 : 1.2) - s.r * (down ? 0 : 2), -25, 25);
        const m = (s.gain > 6 && s.mode === 'AUTO' ? 70 : 32) * dt; s.rud += clamp(w - s.rud, -m, m); const dist = (Math.sin(t * .9) * 1.2 + Math.sin(t * 1.7 + 1) * .8) * [.05, 1.1, 5][s.sea] + (s.mode === 'VANE' && down ? Math.sin(t * .8) * 5 : 0);
        s.r += (s.rud * .55 + dist - s.r) * dt * 1.1; s.h = norm(s.h + s.r * dt); s.swing = Math.max(Math.abs(s.rud), s.swing * (1 - dt * .4));
        if (s.boat && !s.hit) { s.boat.x -= Math.sin(s.h * RAD) * dt * .11; s.boat.y -= Math.cos(s.h * RAD) * dt * .11; const d = Math.hypot(s.boat.x, s.boat.y); if (d < .35) { s.hit = true; snd.beep(280, 500); } }
        bp += dt; if (s.mode === 'AUTO' && Math.abs(e) > 25 && bp > 1) { bp = 0; snd.beep(2100, 120); } draw();
      }, face(h) { s.h = s.set = norm(h); s.r = s.rud = s.man = 0; }
    };
  }
  const on = (s, h, t = 3) => Math.abs(diff(s.comp(), h)) < t && Math.abs(s.s.r) < .6;
  const boat = s => { const a = s.s.h * RAD; s.s.boat = { x: Math.sin(a) * 2.4, y: Math.cos(a) * 2.4 }; s.s.hit = false; };
  DEV.push({
    id: 'pilot', name: 'הגה אוטומטי', short: 'וגם הגה רוח', title: 'הגה אוטומטי: מחזיק קורס, לא מסתכל',
    intro: 'יחידת בקרה, מצפן ומנוע סרבו. כאן תנעל קורס, תכוון את רגישות התגובה, תתחמק מסירה, ותעבור להגה רוח.',
    art: `<svg viewBox="0 0 130 100"><rect x="6" y="6" width="80" height="88" rx="12" fill="#232b57"/><rect x="6" y="6" width="80" height="44" rx="12" fill="#3c477e"/><rect x="14" y="16" width="64" height="52" rx="4" fill="#c6cfc6"/><path d="M20 24h52" stroke="#111" stroke-width="2"/><path d="M46 20h14v8H46z" fill="#c4380a"/><text x="46" y="56" text-anchor="middle" font-size="28" font-weight="700" fill="#111" font-family="Arial">126</text><g fill="#5f8df0"><ellipse cx="39" cy="80" rx="7" ry="5"/><ellipse cx="55" cy="80" rx="7" ry="5"/><ellipse cx="71" cy="80" rx="7" ry="5"/></g><ellipse cx="22" cy="80" rx="8" ry="6" fill="#d8341f"/><circle cx="104" cy="52" r="23" fill="none" stroke="#c3cccc" stroke-width="5"/><path d="M104 29V75M81 52H127M88 36 120 68M120 36 88 68" stroke="#c3cccc" stroke-width="3"/><circle cx="104" cy="52" r="6" fill="#59656a"/></svg>`,
    create, demo(s) { s.press('auto'); },
    parts: {
      lcd: ['יחידת בקרה', 'אליה מכניסים את הקורס הרצוי ואת רגישות התגובה. היא משווה בין הקורס הרצוי לבין המצפן.'], auto: ['AUTO', 'נועל את הקורס הנוכחי. לחיצה נוספת מנתקת ומחזירה הגה ידני. זה הלחצן שצריך למצוא בעיניים עצומות.'],
      arr: ['&lt; ו-&gt;', 'שינוי קורס של 10 מעלות לשמאל או לימין. כשהתפריט פתוח: רגישות.'], menu: ['MENU: רגישות', '<bdi>RESP</bdi>, מ-1 עד 9. נמוך: הספינה נודדת. גבוה: ההגה עובד בלי הפסקה, הסוללה מתרוקנת והספינה מזגזגת.'],
      rai: ['מד זווית ההגה', 'כך יודעים את זווית ההגה כשמנווטים בגלגל. חיישן על ציר ההגה שולח את הזווית לתצוגה.'], wheel: ['גלגל ההגה', 'היגוי ידני. פועל רק כשההגה האוטומטי מנותק.'], sea: ['מבט מלמעלה', 'הקו הצהוב הוא הקורס הנעול. החלק הכתום בירכתיים הוא ההגה.'],
      vane: ['הגה רוח', 'כנף ננעלת מול הרוח בזווית ההפלגה הרצויה. כל סטייה לוחצת על צד אחד שלה ומזיזה את לוחית ההגה במים, עד שחוזרים לזווית.'], seas: ['מצב הים', 'נסה את <bdi>AUTO</bdi> בים סוער וראה כמה ההגה עובד.'], fault: ['שגיאת מצפן', 'ההגה האוטומטי מאמין למצפן. מגנט ליד החיישן יטה את הספינה בלי שום אזעקה.']
    },
    learn: [
      ['שלוש יחידות', '<ul><li><b>יחידת בקרה</b>: מכניסים אליה קורס רצוי ורגישות תגובה.</li><li><b>מצפן</b>: מעביר ליחידת הבקרה את קורס ההפלגה ביחס לצפון.</li><li><b>יחידת הנעה</b>: מנוע סרבו דו-כיווני שמחובר להגה.</li></ul>'],
      ['איך זה עובד', '<p>היחידה משווה בין הקורס הרצוי למה שמציג המצפן. אם החרטום בדיוק על הקורס, לא נסגר מעגל חשמלי, המנוע עומד וההגה באמצע. כל סטייה סוגרת מעגל, והמנוע מסובב את ההגה חזרה למסלול.</p>'],
      ['הסכנה', '<p>ההגה האוטומטי <b>לא רואה</b>: לא ספינות, לא סירות דיג ולא יבשה. הוא גורם לצוות להפסיק להסתכל. שומרים על תצפית מלאה, ומוודאים שכולם יודעים לנתק אותו.</p>'],
      ['ים סוער', '<p>עדיף הגה ידני. ההגאי רואה את הגל לפני שהוא מגיע ומגיב מראש. ההגה האוטומטי מגיב רק אחרי הסטייה, מתאמץ, צורך הרבה חשמל ועלול להישבר או לאפשר פריצה לרוח.</p>'],
      ['הגה רוח', '<ul><li>שומר על זווית קבועה ביחס <b>לרוח</b>, לא לצפון.</li><li>יתרונות: אינו צורך חשמל ומתחשב ברוח.</li><li>חסרונות: הקורס משתנה עם הרוח, ואינו יעיל בגבית.</li></ul><p>יעיל בקדמית ובצד, כשהרוח המדומה חזקה.</p>'],
      ['מד זווית ההגה', '<p>בגלגל אי אפשר לדעת לפי מצבו איפה ההגה. מד הזווית מראה זאת. אפשר גם לסמן על הגלגל את נקודת האמצע.</p>']
    ],
    missions: [
      { t: 'לנעול קורס', brief: 'אתה מפליג בהגה ידני בקורס 060. נעל אותו, ואחר כך שנה ל-090.', setup(s) { s.face(60); }, end: 'לפני AUTO תמיד מיישרים הגה ומוודאים שהקורס יציב.',
        steps: [{ t: 'נעל את הקורס הנוכחי', ok: s => s.s.mode === 'AUTO', hint: 'AUTO.' }, { t: 'שנה את הקורס הנעול ל-090', ok: s => s.s.mode === 'AUTO' && Math.abs(diff(s.s.set, 90)) < 5, hint: 'שלוש לחיצות על >.' }, { t: 'המתן שהספינה תתייצב', ok: s => on(s, s.s.set), hint: 'עקוב אחרי מד זווית ההגה.' }, { t: 'הספינה על הקורס. מה עושה מנוע הסרבו?', ask: ['עומד, וההגה באמצע', 'מסתובב ימינה', 'מסתובב לסירוגין בלי הפסקה', 'נכבה לגמרי עד שמדליקים'], hint: 'לא נסגר מעגל חשמלי.' }] },
      { t: 'סירת דיג לפנים', brief: 'ההגה האוטומטי פועל, וסירת דיג נמצאת בדיוק לפניך. התחמק ימינה בהגה ידני.', setup(s) { s.face(60); s.press('auto'); boat(s); }, end: 'זו הסכנה הגדולה של הגה אוטומטי: הוא לא מחליף תצפית.',
        steps: [{ t: 'נתק את ההגה האוטומטי', ok: s => { if (s.s.hit) boat(s); return s.s.mode === 'STBY'; }, hint: 'AUTO שוב.' }, { t: 'פנה ימינה לפחות 30 מעלות', ok: s => { if (s.s.hit) { boat(s); s.s.boat.x += .5; } return diff(s.s.h, 60) > 30; }, hint: 'הגה ▶ פעמיים או שלוש.' }, { t: 'ישר את ההגה והתייצב', ok: s => Math.abs(s.s.r) < .5 && Math.abs(s.s.rud) < 2, hint: 'אמצע.' }, { t: 'למה ההגה האוטומטי לא התחמק?', ask: ['הוא רק מחזיק קורס ולא מזהה מכשולים', 'הרגישות נמוכה', 'המצפן התקלקל', 'הסירה קטנה מדי למכ"ם שלו'], hint: 'שלוש יחידות: בקרה, מצפן, הנעה.' }] },
      { t: 'רגישות תגובה', brief: 'ההגה עובד בלי הפסקה והספינה מזגזגת, למרות שהים כמעט שקט.', setup(s) { s.face(90); s.s.gain = 9; s.press('auto'); s.s.h = 78; }, end: 'רגישות גבוהה שוחקת את המנוע ומרוקנת את הסוללה.',
        steps: [{ t: 'פתח את התפריט', ok: s => s.s.menu, hint: 'MENU.' }, { t: 'הורד את הרגישות לתחום 3 עד 5', ok: s => s.s.gain >= 3 && s.s.gain <= 5, hint: 'החץ <.' }, { t: 'צא מהתפריט והמתן שהספינה תתייצב', ok: s => !s.s.menu && on(s, s.s.set), hint: 'MENU שוב.' }] },
      { t: 'ים סוער', brief: 'הים מתגבר וההגה האוטומטי נאבק. החלט ופעל.', setup(s) { s.face(200); s.press('auto'); s.s.sea = 2; }, end: 'הגאי רואה את הגל ומקדים אותו. המכשיר תמיד מאחר.',
        steps: [{ t: 'האם להמשיך עם הגה אוטומטי?', ask: ['לא, עוברים להגה ידני', 'כן, הוא מדויק יותר', 'כן, עם רגישות מרבית', 'כן, אם המצפן מכויל'], hint: 'הוא מגיב רק אחרי הסטייה.' }, { t: 'עבור להגה ידני', ok: s => s.s.mode === 'STBY', hint: 'AUTO.' }] },
      { t: 'הגה רוח', brief: 'הסוללות חלשות. הרוח 000, ואתה בקורס 060. עבור להגה רוח.', setup(s) { s.face(60); s.s.wd = 0; }, end: 'חוסך חשמל, אבל חייבים לבדוק קורס כל הזמן.',
        steps: [{ t: 'הפעל הגה רוח', ok: s => s.s.mode === 'VANE', hint: 'הלחצן "הגה רוח".' }, { t: 'הרוח הסתובבה ל-030. חכה וקרא את הקורס החדש', on: s => { s.s.wd = 30; }, num: () => 90, tol: 4, wrap: true, hint: 'הזווית לרוח נשארת 60. 30 + 60.' }, { t: 'באיזו הפלגה הגה רוח אינו יעיל?', ask: ['גבית', 'קדמית', 'צד', 'קדמית חדה'], hint: 'כשהרוח מאחור, הרוח המדומה חלשה.' }] },
      { t: 'קורס שגוי', brief: 'הצג מראה 100, בדיוק כמו שנעלת, אבל ה-GPS מראה שאתה סוטה. מצא את הסיבה.', setup(s) { s.face(100); s.press('auto'); s.s.fault = true; }, end: 'משווים את ההגה האוטומטי למצפן נוסף ול-GPS בכל משמרת.',
        steps: [{ t: 'איזו יחידה מטעה את ההגה?', ask: ['המצפן', 'יחידת ההנעה', 'מד זווית ההגה', 'הגלגל'], hint: 'השווה בין הצג ל-TRACK HDG שבתמונה.' }, { t: 'סלק את מקור ההפרעה', ok: s => !s.s.fault, hint: 'יש רמקול ליד החיישן.' }, { t: 'המתן שהספינה תחזור לקורס האמיתי', ok: s => on(s, s.s.set) && s.s.mode === 'AUTO', hint: 'כמה שניות.' }] }
    ],
    quiz: [
      ['מאילו שלוש יחידות בנוי הגה אוטומטי?', ['בקרה, מצפן והנעה', 'מכ"ם, GPS והגה', 'סוללה, מנוע ומדחף', 'מצפן, מד עומק ומד רוח'], 'יחידת ההנעה היא מנוע סרבו דו-כיווני.'],
      ['מה מכניסים ליחידת הבקרה?', ['קורס רצוי ורגישות תגובה', 'עומק ומהירות', 'MMSI', 'כיוון הרוח'], 'והיא משווה למצפן.'],
      ['החרטום בדיוק על הקורס הרצוי. מה קורה?', ['לא נסגר מעגל, וההגה באמצע', 'המנוע מסתובב לאט', 'נשמעת אזעקה', 'ההגה ננעל בצד'], 'רק סטייה סוגרת מעגל.'],
      ['מה הסכנה בהגה אוטומטי?', ['הוא לא רואה מכשולים, והצוות מפסיק להסתכל', 'הוא מהיר מדי', 'הוא מפריע ל-VHF', 'הוא מגדיל את השוקע'], 'תצפית מלאה תמיד.'],
      ['האם להשתמש בהגה אוטומטי בים סוער?', ['לא, הגה ידני עדיף', 'כן, תמיד', 'רק בלילה', 'רק עם רגישות מרבית'], 'הוא מגיב באיחור, מתאמץ ועלול להישבר.'],
      ['איך יודעים את זווית ההגה כשמנווטים בגלגל?', ['לפי מד זווית ההגה', 'לפי המצפן', 'לפי מד המהירות', 'אי אפשר לדעת'], 'חיישן על ציר ההגה.'],
      ['על מה שומר הגה רוח?', ['זווית קבועה ביחס לרוח', 'קורס קבוע ביחס לצפון', 'מהירות קבועה', 'מרחק מהחוף'], 'לכן הקורס משתנה עם הרוח.'],
      ['באילו הפלגות הגה רוח יעיל?', ['קדמית וצד', 'גבית', 'רק במנוע', 'בכל הפלגה באותה מידה'], 'בגבית הרוח המדומה חלשה.'],
      ['מה יתרון של הגה רוח?', ['אינו צורך חשמל', 'שומר קורס מגנטי מדויק', 'רואה מכשולים', 'יעיל בגבית'], 'והוא גם מתחשב ברוח.'],
      ['ההגה עובד בלי הפסקה בים שקט. מה עושים?', ['מורידים את רגישות התגובה', 'מעלים את הרגישות', 'מחליפים מצפן', 'מגבירים מהירות'], 'רגישות גבוהה מדי גורמת לזיגזג.']
    ]
  });
}
