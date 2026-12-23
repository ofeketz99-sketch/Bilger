/* Echo sounder, digital depth repeater and hand lead line. */
const pod = (title, body, keys, brand) => `<div class="pod"><p>${title}</p><div class="lcd">${body}</div><p class="br">${brand}</p><div class="ov">${keys}</div></div>`;
{
  const RG = [10, 20, 50, 100], MARK = { 2: ['#8a5a2b', 'שתי רצועות עור'], 3: ['#8a5a2b', 'שלוש רצועות עור'], 5: ['#ffffff', 'בד לבן'], 7: ['#d8341f', 'בד אדום'], 10: ['#8a5a2b', 'עור עם חור'], 13: ['#2453b8', 'בד כחול'], 15: ['#ffffff', 'בד לבן'], 17: ['#d8341f', 'בד אדום'], 20: ['#d9c48c', 'חוט עם שני קשרים'] };
  function create(host) {
    const s = { on: false, d: 14, to: 14, draft: 2, ri: 0, gain: .2, long: false, alarm: 0, ed: false, surf: false, rough: false, mud: false, ring: false, lead: null, leadT: 0 };
    const root = el(`<div class="unit"><div class="badge"><span>SOUNDER F-60</span><small>COLOUR ECHO SOUNDER</small></div>
      <div class="face dp"><div class="glass" data-part="echo"><canvas></canvas></div><div>
      <div class="keys">${key('pwr', 'PWR', 'amb', 'pwr')}${key('pulse', 'PULSE', 'w2', 'pulse')}</div>
      <div class="knobs" style="margin:16px 0"><div class="kl" data-part="range"><div id="kr"></div><span>RANGE</span></div><div class="kl" data-part="gain"><div id="kg"></div><span>GAIN</span></div></div>
      <div data-part="pod">${pod('DEPTH 3100', '<div class="sm"><span>DEPTH</span><span id="al">SHALLOW</span></div><div class="big" id="rd"></div><div class="sm"><span id="md"></span><span>METERS</span></div>', key('set', 'SET', '', 'alarm') + key('off', 'KEEL', '', 'offset') + key('dn', '▼', '', 'alarm', 'הורדה') + key('up', '▲', '', 'alarm', 'העלאה'), 'MARINER')}</div></div></div>
      <div class="act"><button data-a="lead" data-part="lead">השלך שקערורית</button><button data-a="rough" data-part="rough">ים גלי</button></div><p class="note"></p></div>`);
    host.append(root); const q = i => $('#' + i, root), W = 480, H = 560, c = scr($('canvas', root), W, H), cols = []; c.tz = host.clientWidth < 480 ? 1.3 : 1;
    const kr = knob(q('kr'), { label: 'RANGE', max: 3, step: 1, drag: () => .02, val: 0, on: v => { s.ri = Math.round(v); }, fmt: v => RG[Math.round(v)] + ' m' });
    const kg = knob(q('kg'), { label: 'GAIN', val: s.gain, on: v => s.gain = v });
    let t = 0, roll = 0, acc = 0, beep = 0;
    const under = () => s.d - s.draft, range = () => RG[s.ri];
    const str = () => s.gain * 1.7 - under() / 230 - (s.mud ? .12 : 0);
    const ok = () => s.on && under() <= range() && str() > .3 && s.gain < .85 && (s.long || under() <= 60);
    const read = () => ok() ? under() / Math.cos(roll) + (s.surf ? s.draft : 0) : null;
    function press(k) {
      snd.click();
      if (k === 'pwr') { s.on = !s.on; cols.length = 0; s.ring = false; return; }
      if (!s.on) return;
      if (k === 'pulse') s.long = !s.long; if (k === 'off') s.surf = !s.surf;
      if (k === 'set') { if (s.ring) s.ring = false; else s.ed = !s.ed; }
      if (s.ed && (k === 'up' || k === 'dn')) s.alarm = clamp(s.alarm + (k === 'up' ? 1 : -1), 0, 30);
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-k],[data-a]'); if (!b) return; if (b.dataset.k) return press(b.dataset.k); snd.click();
      if (b.dataset.a === 'lead') { s.lead = s.d; s.leadT = 0; } if (b.dataset.a === 'rough') s.rough = !s.rough;
    });
    function draw() {
      c.fillStyle = '#04091c'; c.fillRect(0, 0, W, H);
      if (s.on) {
        const n = 220, cw = (W - 46) / n, Y = m => 26 + m / range() * (H - 40);
        c.fillStyle = '#0a1c4a'; c.fillRect(0, 26, W - 46, H);
        cols.forEach((o, i) => {
          const x = i * cw, y = Y(o.d); c.fillStyle = '#e2453a'; c.fillRect(x, 26, cw + .6, 5 + o.g * 8);
          if (o.g > .7) for (let k = 0; k < (o.g - .7) * 40; k++) { c.fillStyle = ['#2d8bd0', '#35b56a', '#e6c63a'][k % 3]; c.fillRect(x, 30 + (Math.sin(i * 91.7 + k * 37.3) + 1) / 2 * (H - 30), cw + 1, 3); }
          if (o.s <= .2 || y > H) return; const th = (o.long ? 16 : 5) + (o.mud ? 34 : 6) * o.s;
          c.fillStyle = o.s > .3 ? (o.mud ? '#d99a2e' : '#d8261c') : '#2d8bd0'; c.fillRect(x, y, cw + .6, th * .5);
          c.fillStyle = o.mud ? '#c9b83c88' : '#e8892a'; c.fillRect(x, y + th * .5, cw + .6, th * .5); c.fillStyle = '#2d7fb866'; c.fillRect(x, y + th, cw + .6, th);
          if (!o.mud && o.s > .55) { const y2 = Y(o.d * 2); if (y2 < H) { c.fillStyle = '#4a9ad8aa'; c.fillRect(x, y2, cw + .6, 6); } }
        });
        c.fillStyle = '#04091c'; c.fillRect(W - 46, 0, 46, H); c.fillRect(0, 0, W, 26);
        for (let i = 0; i <= 5; i++) { const m = range() / 5 * i, y = Y(m); c.fillStyle = '#ffffff30'; c.fillRect(0, y, W - 46, 1); txt(c, m, W - 40, y + 7, 19, '#e8eef0'); }
        txt(c, `RANGE ${range()}m`, 8, 19, 18, '#ffe08a'); txt(c, s.long ? 'LONG PULSE' : 'SHORT PULSE', 170, 19, 18, '#9fe3b5');
        const r = read(); txt(c, r == null ? '--.-' : r.toFixed(1), 12, H - 20, 52, '#fff', 'left', 1);
      }
      const r = read(); $('.pod .lcd', root).classList.toggle('off', !s.on); q('rd').textContent = s.ed ? s.alarm.toFixed(0) : r == null ? '--.-' : r.toFixed(1);
      q('md').textContent = s.surf ? 'SURFACE' : 'BELOW KEEL'; q('al').textContent = s.ed ? 'SET ALARM' : s.alarm ? 'SHALLOW ' + s.alarm : ''; q('al').classList.toggle('rg', s.ring);
      $('[data-k=pulse]', root).classList.toggle('lit', s.long); $('[data-k=off]', root).classList.toggle('lit', s.surf); $('[data-a=rough]', root).classList.toggle('on', s.rough);
      const nt = $('.note', root);
      if (s.lead != null) {
        const ks = Object.keys(MARK).map(Number), lo = ks.filter(k => k <= s.lead + .05).pop(), hi = ks.find(k => k > s.lead + .05);
        nt.innerHTML = s.leadT < 1.5 ? 'העופרת יורדת לקרקעית…' : `העופרת על הקרקעית. קו המים <bdi>${s.lead.toFixed(1)}</bdi> מטר${lo ? `, אחרי הסימן ${lo} (${MARK[lo][1]})` : ''}${hi ? ` ולפני ${hi} (${MARK[hi][1]})` : ''}. ${s.mud ? 'בשקע נדבק בוץ.' : 'בשקע נשארו חול ואבנים.'}`;
      } else nt.textContent = s.ring ? 'אזעקת מים רדודים. SET משתיק.' : '';
    }
    s.on = false; draw();
    return {
      s, press, read, under, range, ok, get leadDone() { return s.lead != null && s.leadT >= 1.5; },
      ready() { s.on = true; this.setR(1); s.gain = .5; kg.set(.5); }, setR(i) { kr.set(i); }, setG(v) { kg.set(v); },
      tick(dt) {
        t += dt; const g = s.to - s.d; s.d += clamp(g, -dt * .8, dt * .8); roll = s.rough ? Math.sin(t * 2.1) * .55 : 0; if (s.lead != null) s.leadT += dt;
        acc += dt; while (s.on && acc > .06) { acc -= .06; cols.push({ d: under() / Math.cos(roll) + (s.rough ? Math.sin(t * 9) * .3 : Math.sin(t * .7) * .06 * Math.sqrt(under())), s: s.long || under() <= 60 ? str() : 0, g: s.gain, mud: s.mud, long: s.long }); if (cols.length > 220) cols.shift(); } if (!s.on) acc = 0;
        const low = ok() && s.alarm && read() < s.alarm; if (low && !s.low) s.ring = true; if (!low) s.ring = false; s.low = low; beep += dt; if (s.ring && beep > .5) { beep = 0; snd.beep(2300, 160); } draw();
      }
    };
  }
  const got = s => s.ok();
  DEV.push({
    id: 'depth', name: 'מד עומק', short: 'הדי וידני', title: 'מד עומק: כמה מים מתחתינו',
    intro: 'מד עומק הדי עם צג צבעוני, תצוגה ספרתית, וגם השקערורית הידנית. כאן תכוון טווח, הגבר ופולס, תגדיר אזעקת רדוד ותזהה מתי לא להאמין למספר.',
    art: `<svg viewBox="0 0 130 100"><rect x="4" y="12" width="92" height="76" rx="9" fill="#596367"/><rect x="4" y="12" width="92" height="38" rx="9" fill="#7b878b"/><rect x="11" y="19" width="58" height="62" rx="3" fill="#0a1c4a"/><path d="M11 58c10-6 14 4 24-6s16-14 34-4v33H11z" fill="#e8892a"/><path d="M11 58c10-6 14 4 24-6s16-14 34-4v6c-18-10-24-6-34 4s-14 0-24 6z" fill="#d8261c"/><path d="M11 19h58v5H11z" fill="#e2453a"/><circle cx="82" cy="34" r="7" fill="#1b1f21"/><circle cx="82" cy="54" r="7" fill="#1b1f21"/><circle cx="82" cy="73" r="7" fill="#1b1f21"/><rect x="76" y="44" width="50" height="52" rx="8" fill="#232b57"/><rect x="81" y="51" width="40" height="28" rx="3" fill="#c6cfc6"/><text x="101" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#111" font-family="Arial">10.5</text><g fill="#5f8df0"><ellipse cx="86" cy="88" rx="4" ry="3"/><ellipse cx="96" cy="88" rx="4" ry="3"/><ellipse cx="106" cy="88" rx="4" ry="3"/><ellipse cx="116" cy="88" rx="4" ry="3"/></g></svg>`,
    create, demo(s) { s.ready(); s.s.alarm = 4; },
    parts: {
      echo: ['צג ההד', 'הקו האדום למעלה הוא רגע השידור. הפס התחתון הוא הד הקרקע. הד דק וחזק: קרקע קשה. פס רחב ומרוח: קרקע רכה, שבולעת חלק מההד.'],
      pwr: ['PWR', 'מפעיל את המשדר והצג.'], range: ['RANGE', 'טווח העומק על הצג. אם הטווח קטן מהעומק, הקרקעית לא תיראה.'],
      gain: ['GAIN', 'הגברת ההד הנקלט. נמוך מדי: אין הד. גבוה מדי: הצג מתמלא רעש.'],
      pulse: ['PULSE', 'פולס <b>ארוך</b> מתאים לעומק גדול. פולס <b>קצר</b> מתאים לעומק קטן ונותן פרטים מדויקים יותר.'],
      pod: ['תצוגת עומק', 'עומק המים במטרים. <bdi>BELOW KEEL</bdi>: מתחתית כלי השיט. <bdi>SURFACE</bdi>: מפני המים.'],
      alarm: ['אזעקת רדוד', '<bdi>SET</bdi> פותח את הסף, החצים משנים אותו, <bdi>SET</bdi> שומר. כשהאזעקה פועלת, <bdi>SET</bdi> משתיק.'],
      offset: ['KEEL', 'מוסיף את השוקע לקריאה. הממיר מותקן בתחתית, ולכן המכשיר מודד מתחתית כלי השיט ולא מפני המים. השוקע כאן: 2 מטר.'],
      lead: ['השקערורית: מד עומק ידני', 'משקולת עופרת על חבל מסומן: 2, 3, 5, 7, 10, 13, 15, 17, 20. מודדת מפני המים. כאן הסימנים במטרים. דבר לא יכול להתקלקל בה.'],
      rough: ['ים גלי', 'כשהספינה מתנדנדת, הפולס יוצא באלכסון ועובר דרך ארוכה יותר. העומק המוצג גדול מהאמיתי.']
    },
    learn: [
      ['עקרון הפעולה', '<ol><li><b>משדר</b> מייצר תנודות על-קוליות, <bdi>30-300 kHz</bdi>, ומעצב אותן לפולסים בקצב שמתאים לעומק.</li><li><b>ממיר</b> (<bdi>transducer</bdi>) הופך את הפולס החשמלי לצליל.</li><li>ההד חוזר מהקרקעית, והממיר הופך אותו לאות חשמלי.</li><li><b>מקלט</b> מגביר את ההד ומעביר אותו לתצוגה.</li></ol><p>העומק: מהירות הקול במים כפול זמן ההלוך ושוב, חלקי 2.</p>'],
      ['שימושים', '<ul><li>בטיחות השיט</li><li>עגינה</li><li>נווט: השוואת העומק לעומק במפה</li><li>שימושים מיוחדים, כמו זיהוי סוג הקרקע</li></ul>'],
      ['גורמים שמשפיעים על הדיוק', '<ul><li>צפיפות לא אחידה של המים: טמפרטורה ומליחות</li><li>בועות אוויר ומערבולות של המדחף</li><li>טלטולים חזקים</li><li>מכשירים בתדר דומה</li><li>אורך פולס לא מתאים</li><li>חי וצומח ימי על הממיר, או צבע לא מתאים עליו</li><li>בליעת ההד בקרקע</li><li>חוסר התחשבות בשוקע</li><li>תקלה טכנית</li></ul>'],
      ['מפה, שוקע וגאות', '<p>המכשיר מודד מתחתית הספינה:</p><pre>DEPTH = SOUNDER + DRAFT\nSOUNDER = CHART + TIDE - DRAFT</pre><p>במפה 30 מטר, שוקע 1 מטר: בלי גאות נצפה לקריאה של 29. אם המכשיר מראה 31, יש 2 מטר מים נוספים, למשל גאות, או שגיאת מדידה.</p><p>עומקי המפה נמדדים משפל קיצוני. לכן בשיא השפל מד עומק ידני יראה כ-4 מטר במקום שבו כתוב 4.</p>'],
      ['פולס ארוך וקצר', '<p>ארוך: יותר אנרגיה, עומק גדול, פחות פרטים. קצר: עומק קטן, פרטים מדויקים.</p>'],
      ['סוג הקרקע', '<p>קרקע קשה מחזירה הד חזק, חד ולפעמים כפול. קרקע רכה בולעת חלק מההד ומציירת פס רחב וחלש. בשקערורית מורחים שומן בשקע שבתחתית המשקולת, ודגימה מהקרקע נדבקת אליו.</p>'],
      ['למה רק עד 100 מטר בערך?', '<p>ככל שעמוק יותר ההד חלש יותר ודרושים הספק ופולס ארוך. לבטיחות ולעגינה חשובים המים הרדודים, ולכן די בכך לכלי שיט קטן.</p>']
    ],
    missions: [
      { t: 'מדידה ראשונה', brief: 'המכשיר כבוי. הפעל אותו ומדוד את עומק המים. שוקע הספינה: 2 מטר.', setup(s) { s.s.d = s.s.to = 16; }, end: 'תמיד שואלים: מתחת לשדרית או מפני המים?',
        steps: [{ t: 'הפעל את המכשיר', ok: s => s.s.on, hint: 'PWR.' }, { t: 'בחר טווח שבו הקרקעית נראית, והגבר עד שמופיע מספר', ok: got, hint: 'RANGE 20 ו-GAIN לאמצע.' }, { t: 'מה העומק מתחת לשדרית?', num: s => s.under(), tol: .4, hint: 'המספר על הצג.' }, { t: 'מה עומק המים מפני הים?', num: s => s.s.d, tol: .4, hint: 'מוסיפים את השוקע, 2 מטר.' }, { t: 'העבר את התצוגה לעומק מפני המים', ok: s => s.s.surf, hint: 'KEEL.' }] },
      { t: 'אזעקת רדוד לעגינה', brief: 'אתה מתקרב למעגן ורוצה התראה כשיש פחות מ-5 מטר מתחת לשדרית.', setup(s) { s.ready(); }, end: 'אותה אזעקה שומרת עליך בלילה, אם העוגן נגרר לרדוד.',
        steps: [{ t: 'הגדר סף של 5 מטר ושמור', ok: s => s.s.alarm === 5 && !s.s.ed, hint: 'SET, חץ למעלה עד 5, ‏SET.' }, { t: 'המתן: הקרקעית עולה. האזעקה תפעל', on: s => { s.s.to = 6; }, ok: s => s.s.ring, hint: 'כמה שניות.' }, { t: 'השתק את האזעקה', ok: s => !s.s.ring && s.s.d < 8, hint: 'SET.' }, { t: 'שוקע 2 מטר, המכשיר מראה 4. מה עומק המים?', num: () => 6, tol: 0, hint: '4 + 2.' }] },
      { t: 'מים עמוקים', brief: 'יצאת מהמדף היבשתי וההד נעלם. מצא אותו שוב.', setup(s) { s.ready(); s.s.d = s.s.to = 84; }, end: 'פולס ארוך לעומק גדול, פולס קצר לפרטים.',
        steps: [{ t: 'הגדל את הטווח', ok: s => s.range() === 100, hint: 'RANGE 100.' }, { t: 'התאם את אורך הפולס', ok: s => s.s.long, hint: 'PULSE: פולס ארוך.' }, { t: 'הגבר עד שמופיעה קריאה, בלי למלא את הצג ברעש', ok: got, hint: 'GAIN מעט מעל האמצע.' }, { t: 'מה העומק מתחת לשדרית?', num: s => s.under(), tol: 1, hint: 'קרא מהצג.' }] },
      { t: 'עומק לא אמין', brief: 'ים גלי. המספר על הצג קופץ, והמפה מראה סלע בסביבה.', setup(s) { s.ready(); s.s.d = s.s.to = 9; s.s.rough = true; }, end: 'בטלטולים המכשיר מראה יותר מים ממה שיש. זו טעות מסוכנת.',
        steps: [{ t: 'בטלטול, העומק המוצג לעומת האמיתי הוא:', ask: ['גדול יותר', 'קטן יותר', 'זהה', 'תמיד אפס'], hint: 'הפולס יוצא באלכסון ועושה דרך ארוכה יותר.' }, { t: 'בדוק במד העומק הידני', ok: s => s.leadDone, hint: 'השלך שקערורית, וחכה שתגיע לקרקעית.' }, { t: 'מה עומק המים לפי השקערורית?', num: s => s.s.d, tol: .3, hint: 'היא מודדת מפני המים.' }, { t: 'כמה מים מתחת לשדרית?', num: s => s.under(), tol: .3, hint: 'פחות השוקע.' }] },
      { t: 'מה הקרקע?', brief: 'אתה מחפש מקום לעגון. בדוק את סוג הקרקע לפי צורת ההד.', setup(s) { s.ready(); s.s.d = s.s.to = 12; }, end: 'חול ובוץ אוחזים בעוגן. בסלע הוא מחליק או נתפס.',
        steps: [{ t: 'ודא שיש קריאה. ההד דק, חזק ויש לו הד כפול. מה הקרקע?', ask: ['קשה', 'רכה, בוץ', 'אין קרקעית', 'להקת דגים'], hint: 'קרקע קשה מחזירה כמעט הכול.' }, { t: 'הספינה התקדמה. מה הקרקע עכשיו?', on: s => { s.s.mud = true; }, ask: ['רכה, בוץ', 'סלע', 'אצות על הממיר', 'תקלה'], hint: 'המתן כמה שניות: הפס רחב ומרוח.' }, { t: 'אמת בעזרת השקערורית', ok: s => s.leadDone, hint: 'השלך שקערורית.' }] },
      { t: 'מפה מול מכשיר', brief: 'שאלות מהשיעור על ההבדל בין המפה למד העומק.', noExam: true, end: 'השוקע והגאות הם שני התיקונים הקבועים.',
        steps: [{ t: 'במפה 30 מטר, שוקע 1 מטר, אין גאות. מה יראה המכשיר?', num: () => 29, tol: 0, hint: 'הוא מודד מתחתית הספינה.' }, { t: 'המכשיר מראה 29, השוקע 1. מה עומק המים?', num: () => 30, tol: 0, hint: '29 + 1.' }, { t: 'במפה 4 מטר, ועכשיו שיא השפל. מה יראה מד עומק ידני?', num: () => 4, tol: .5, hint: 'עומקי המפה נמדדים משפל קיצוני, והשקערורית מודדת מפני המים.' }, { t: 'במפה 10, גאות 2, שוקע 3. מה יראה המכשיר?', num: () => 9, tol: 0, hint: '10 + 2 - 3.' }] }
    ],
    quiz: [
      ['באיזו תדירות עובד מד עומק הדי?', ['30-300 kHz, על-קולית', '156-174 MHz', '9 GHz', '518 kHz'], 'גלי קול, לא גלי רדיו.'],
      ['מה תפקיד הממיר (transducer)?', ['הופך פולס חשמלי לצליל, ואת ההד לאות חשמלי', 'מציג את העומק', 'מחשב את הגאות', 'מנקה את התחתית'], 'הוא מותקן בתחתית הספינה.'],
      ['מאיפה מודד מד העומק ההדי?', ['מתחתית כלי השיט', 'מפני המים', 'מהסיפון', 'מהקרקעית לפני הים'], 'לכן מוסיפים את השוקע.'],
      ['איזה פולס מתאים לעומק גדול?', ['ארוך', 'קצר', 'אין הבדל', 'פולס רציף'], 'קצר נותן פרטים מדויקים יותר במים רדודים.'],
      ['מה הסכנה בהסתמכות על מד העומק בטלטולים חזקים?', ['הוא עלול להראות עומק גדול מהאמיתי', 'הוא עלול להתפוצץ', 'הוא מראה תמיד אפס', 'אין סכנה'], 'הפולס יוצא באלכסון.'],
      ['איזה מהבאים אינו גורם לשגיאה במד עומק?', ['הווריאציה המגנטית', 'בועות מהמדחף', 'מליחות וטמפרטורה', 'צומח ימי על הממיר'], 'המגנטיות משפיעה על מצפן, לא על קול.'],
      ['איך מזהים קרקע רכה על הצג?', ['פס רחב וחלש', 'קו דק וחזק', 'אין הד כלל', 'שני מספרים'], 'חלק מההד נבלע.'],
      ['המכשיר מראה 3.5 והשוקע 1.8. מה עומק המים?', ['5.3', '1.7', '3.5', '6.3'], 'קריאה ועוד שוקע.'],
      ['ממה מודדת השקערורית?', ['מפני המים', 'מתחתית הספינה', 'מהממיר', 'מקו השדרית'], 'מד עומק ידני.'],
      ['מהם השימושים העיקריים של מד עומק?', ['בטיחות השיט, עגינה ונווט', 'תקשורת וחילוץ', 'מדידת מהירות ורוח', 'מניעת התנגשות עם ספינות'], 'ועוד שימושים מיוחדים.'],
      ['הגבר גבוה מדי גורם ל:', ['צג מלא רעש', 'היעלמות ההד', 'שינוי בשוקע', 'פולס קצר יותר'], 'מכוונים עד שההד ברור והרקע נקי.']
    ]
  });
}
