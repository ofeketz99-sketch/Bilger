/* Navtex receiver: station schedule, type filter, printer, messages. */
{
  const STN = { F: 'ANTALYA', H: 'IRAKLEIO', L: 'LIMNOS', M: 'CYPRUS', N: 'ALEXANDRIA', P: 'HAIFA' };
  const TYP = { A: 'NAV WARNING', B: 'MET WARNING', C: 'ICE REPORT', D: 'SAR / PIRACY', E: 'FORECAST', F: 'PILOT SERVICE', G: 'AIS', I: 'GNSS', K: 'OTHER NAVAID', L: 'NAV WARN ADDL', Z: 'NO MESSAGES' };
  const LOCK = ['A', 'B', 'D', 'L'];
  const AIR = [
    ['M', 'E', '14', 518, '230200 UTC DEC\nCYPRUS RADIO\nWEATHER FORECAST FOR 24 HOURS\nLEVANTINE: NW 4 TO 5, SEA MODERATE\nVISIBILITY GOOD'],
    ['P', 'A', '27', 518, '230230 UTC DEC\nHAIFA NAV WARN 112\nEASTERN MEDITERRANEAN\nDRIFTING CONTAINER REPORTED IN\n32-51.0N 034-46.5E\nVESSELS KEEP SHARP LOOKOUT'],
    ['P', 'B', '08', 518, '230232 UTC DEC\nGALE WARNING\nSOUTHEAST LEVANTINE\nSW WINDS FORCE 8 EXPECTED FROM 1200 UTC\nSEA ROUGH TO VERY ROUGH'],
    ['P', 'E', '31', 518, '230235 UTC DEC\nFORECAST ISRAEL COAST\nSW 4 TO 5 INCREASING 8 LATER\nWAVE HEIGHT 1.5 TO 4 M'],
    ['P', 'G', '02', 518, '230237 UTC DEC\nAIS BASE STATION UNDER TEST'],
    ['N', 'A', '55', 518, '230210 UTC DEC\nALEXANDRIA NAV WARN 90\nLIGHT BUOY UNLIT 31-15N 029-44E'],
    ['P', 'E', '32', 490, '230235 UTC DEC\nTAHAZIT BE-IVRIT (NATIONAL LANGUAGE)\nSW 4 TO 5']
  ];
  const SARM = ['P', 'D', '00', 518, '230640 UTC DEC\nSAR: SAILING VESSEL OVERDUE\n9 METRES, WHITE HULL, 3 POB\nLAST KNOWN 32-40N 034-40E\nREPORT SIGHTINGS TO RCC'];
  const slot = c => (c.charCodeAt(0) - 65) * 10;
  function create(host) {
    const s = { on: true, freq: 490, page: 'list', sta: new Set(['H']), typ: new Set('ABDLCEFGIKZ'), msgs: [], sel: 0, cur: 'A', clk: 125, alarm: false, speed: 1, read: new Set(), queue: AIR.slice(), info: '', test: 0, tested: false };
    const root = el(`<div><div class="paper" data-part="paper" tabindex="0" aria-label="נייר ההדפסה"></div><div class="unit nt">${SCREWS}<div class="badge"><span>NAVTEX NX-518</span><small>518 / 490 kHz</small></div><div class="face"><div class="lcd" data-part="lcd"></div>
      <div>${ARROWS('arrows')}<div class="keys">${key('list', 'MSG', '', 'msg')}${key('sta', 'STATION', '', 'sta')}${key('typ', 'TYPE', '', 'typ')}${key('freq', '518/490', 'w2', 'freq')}${key('ack', 'ACK', 'amb', 'ack')}${key('test', 'TEST', 'w3', 'test')}</div></div></div></div>
      <div class="act"><button data-a="next" data-part="next">דלג לשידור הבא</button><button data-a="tear">תלוש נייר</button></div><p class="note" aria-live="polite"></p></div>`);
    host.append(root); const P = $('.paper', root); let out = '', ch = 0;
    const head = m => `ZCZC ${m[0]}${m[1]}${m[2]}`;
    function receive(m) { s.msgs.unshift(m); s.sel = 0; out += `\n${head(m)}\n${m[4]}\nNNNN\n`; if (LOCK.slice(0, 3).includes(m[1])) { s.alarm = true; } else snd.beep(1500, 120); }
    function advance(min) {
      const from = s.clk, to = from + min, got = []; let any = false;
      for (const m of s.queue) { const t = slot(m[0]); for (let k = Math.floor(from / 240) * 240 + t; k <= to; k += 240) if (k > from) { if (m[3] === s.freq && s.sta.has(m[0]) && s.typ.has(m[1])) { if (!s.msgs.includes(m)) got.push(m); } else any = true; break; } }
      s.clk = to; got.forEach(receive); return [got.length, any];
    }
    function next() {
      const c = [...s.sta].map(x => { let k = Math.floor(s.clk / 240) * 240 + slot(x); while (k <= s.clk) k += 240; return [k, x]; }).sort((a, b) => a[0] - b[0])[0];
      if (!c) { s.info = 'לא נבחרה אף תחנה.'; return; } const [n] = advance(c[0] - s.clk); s.info = `${STN[c[1]] || c[1]}, משבצת ${pad(c[0] / 60 % 24)}:${pad(c[0] % 60)} UTC: ` + (n ? `התקבלו ${n} הודעות.` : 'לא התקבלו הודעות חדשות.' + (s.freq === 490 ? ' אתה על 490 kHz.' : ''));
    }
    const letters = () => s.page === 'sta' ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] : Object.keys(TYP);
    function press(k) {
      if (k === 'test') { s.test = 3; out += '\nTEST PRINT\nABCDEFGHIJKLMNOPQRSTUVWXYZ\n0123456789 -./,()\nRX 518 OK   490 OK\n'; return; }
      if (k === 'list') s.page = 'list'; if (k === 'sta') { s.page = 'sta'; s.cur = 'A'; } if (k === 'typ') { s.page = 'typ'; s.cur = 'A'; } if (k === 'freq') s.freq = s.freq === 518 ? 490 : 518; if (k === 'ack') s.alarm = false;
      if (s.page === 'list') { if (k === 'up') s.sel = Math.max(0, s.sel - 1); if (k === 'down') s.sel = Math.min(s.msgs.length - 1, s.sel + 1); if ((k === 'ent' || k === 'right') && s.msgs[s.sel]) { s.page = 'msg'; s.read.add(s.msgs[s.sel]); } }
      else if (s.page === 'msg') { if (k === 'left' || k === 'ent') s.page = 'list'; }
      else {
        const a = letters(), i = a.indexOf(s.cur), n = a.length, w = Math.max(1, Math.round($('.ltr', root)?.clientWidth / 44) || 6); if (k === 'left') s.cur = a[(i + n - 1) % n]; if (k === 'right') s.cur = a[(i + 1) % n]; if (k === 'up') s.cur = a[Math.max(0, i - w)]; if (k === 'down') s.cur = a[Math.min(n - 1, i + w)];
        if (k === 'ent') { const q = s.page === 'sta' ? s.sta : s.typ; if (s.page === 'typ' && LOCK.includes(s.cur)) { s.denied = true; s.info = `סוג ${s.cur} הוא מידע בטיחות חיוני, ואי אפשר לבטל אותו.`; snd.beep(300, 200); } else q.has(s.cur) ? q.delete(s.cur) : q.add(s.cur); }
      }
    }
    root.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k, a = e.target.closest('[data-a]')?.dataset.a; if (k) { snd.click(); s.info = ''; press(k); draw(); } if (a === 'next') { next(); draw(); } if (a === 'tear') { out = ''; ch = 0; P.textContent = ''; } });
    function draw() {
      const top = `<div class="st"><b>${s.freq} kHz</b><span>${pad(s.clk / 60 % 24)}:${pad(s.clk % 60)} UTC</span><span>RX: ${[...s.sta].sort().join('') || '-'}</span>${s.alarm ? '<b>ALARM</b>' : ''}</div>`; let b;
      if (s.test > 0) b = `<b>SELF TEST</b>\n${'█'.repeat(24)}\n${'█'.repeat(24)}\n${'█'.repeat(24)}\nALL LINES ON`;
      else if (s.page === 'list') b = s.msgs.length ? s.msgs.slice(0, 8).map((m, i) => `<div class="it${i === s.sel ? ' sel' : ''}">${s.read.has(m) ? ' ' : '*'} ${m[0]}${m[1]}${m[2]}  ${TYP[m[1]]}</div>`).join('') : '<div class="it">NO MESSAGES</div>';
      else if (s.page === 'msg') { const m = s.msgs[s.sel]; b = `${head(m)}\n${m[4]}\nNNNN`; }
      else { const q = s.page === 'sta' ? s.sta : s.typ; b = `<b>${s.page === 'sta' ? 'STATIONS' : 'MESSAGE TYPES'}</b><div class="ltr">${letters().map(x => `<span class="${q.has(x) ? 'y' : ''}${x === s.cur ? ' sel' : ''}">${x}</span>`).join('')}</div>${s.cur}: ${(s.page === 'sta' ? STN[s.cur] : TYP[s.cur]) || '-'}  ${q.has(s.cur) ? 'ON' : 'OFF'}${s.page === 'typ' && LOCK.includes(s.cur) ? ' (LOCKED)' : ''}\nENT: ON/OFF`; }
      $('.lcd', root).innerHTML = top + b; $('.note', root).textContent = s.info;
    }
    draw(); let a = 0, b = 0;
    return { s, press, next, receive, setup() { s.freq = 518; s.sta = new Set(['M', 'P']); draw(); }, draw, tick(dt) { if (s.test > 0 && (s.test -= dt) <= 0) { s.tested = true; s.info = 'הבדיקה עברה: כל קווי התצוגה נדלקו והמדפסת עובדת.'; draw(); } if (ch < out.length) { ch = Math.min(out.length, ch + dt * 70); P.textContent = out.slice(0, ch); P.scrollTop = 1e6; } if ((a += dt) > 6) { a = 0; const n = advance(1)[0]; if (n) s.info = ''; draw(); } if (s.alarm && (b += dt) > 1.6) { b = 0; snd.beep(2100, 200); snd.beep(1600, 200, .06, .25); } } };
  }
  const has = (s, h) => s.s.msgs.some(m => m[0] + m[1] === h);

  DEV.push({
    id: 'navtex', name: 'Navtex', short: 'מידע בטיחות ימי', title: 'Navtex: הודעות בטיחות ימיות',
    intro: 'מדפסת שקטה שמקבלת אזהרות ניווט, מזג אוויר וחיפוש והצלה בלי שתבקש. כאן תכוון תחנות, תפענח כותרות ותגיב לאזהרת סערה.',
    art: `<svg viewBox="0 0 130 100"><path d="M34 2H96V36H34Z" fill="#fbf9f0"/><path d="M88 2h8v34h-8z" fill="#d8d4c6"/><path d="M40 9h34M40 15h44M40 21h38M40 27h42" stroke="#444" stroke-width="2.4"/><rect x="8" y="32" width="114" height="60" rx="8" fill="#2b3236"/><path d="M10 41a8 8 0 0 1 7-8H113a8 8 0 0 1 7 8" fill="none" stroke="#aab6ba" stroke-width="2"/><path d="M28 34h74v5H28z" fill="#0a0c0d"/><rect x="16" y="45" width="66" height="39" rx="3" fill="#aebfa2"/><g font-family="Share Tech Mono,monospace" font-size="10" fill="#17210f"><text x="20" y="57">ZCZC PA27</text><text x="20" y="68">518 kHz</text><text x="20" y="79">HAIFA</text></g><path d="M89 46h11v9H89zM104 46h11v9h-11zM89 59h11v9H89zM104 59h11v9h-11zM89 72h11v9H89z" fill="#59656a"/><path d="M104 72h11v9h-11z" fill="#d9741a"/></svg>`,
    create, demo(s) { s.setup(); s.s.clk = 149; s.next(); s.draw(); },
    parts: {
      lcd: ['תצוגה', 'רשימת ההודעות. כוכבית מסמנת הודעה שלא נקראה. בשורה העליונה: תדר, שעת <bdi>UTC</bdi> והתחנות הנבחרות.'],
      paper: ['נייר', 'כל הודעה מודפסת, גם באמצע הלילה. מתחילים את המשמרת בקריאת ההודעות החדשות.'],
      sta: ['STATION', 'בוחרים רק תחנות שהספינה בתחום הכיסוי שלהן או בדרך אליו. יותר מדי תחנות: ערימת נייר שאיש לא קורא.'],
      typ: ['TYPE', 'מסנן סוגי הודעות. <bdi>A, B, D, L</bdi> נעולים: אזהרות ניווט, אזהרות מזג אוויר, חיפוש והצלה.'],
      freq: ['518 / 490', '<bdi>518 kHz</bdi>: בינלאומי, באנגלית. <bdi>490 kHz</bdi>: שפה מקומית.'],
      msg: ['MSG', 'חזרה לרשימת ההודעות.'],
      arrows: ['חצים ו-ENT', 'ברשימה: בחירה ופתיחה. בתחנות ובסוגים: תנועה בין האותיות, <bdi>ENT</bdi> להפעלה או לביטול.'],
      ack: ['ACK', 'משתיק את האזעקה שנלווית להודעות החשובות. קודם קוראים, אחר כך משתיקים.'],
      test: ['TEST', 'בדיקת תקינות לפני היציאה: כל קווי התצוגה נדלקים והמדפסת מדפיסה.'],
      next: ['דילוג בזמן', 'מקדם את השעון למשבצת השידור הבאה של התחנות שבחרת.']
    },
    learn: [
      ['מה זה', '<p>קליטת הודעות בטיחות ימיות (<bdi>MSI</bdi>) כטקסט, חלק מ-<bdi>GMDSS</bdi>. המכשיר <b>רק מקבל</b>. התדר בתחום <bdi>MF</bdi> והוא נע כ<b>גל קרקע</b>: 300 עד 400 מייל מתחנת החוף.</p>'],
      ['שלושה תדרים', '<ul><li><bdi>518 kHz</bdi>: בינלאומי, אנגלית.</li><li><bdi>490 kHz</bdi>: שפה מקומית.</li><li><bdi>4209.5 kHz</bdi>: גלים קצרים, בעיקר באזורים טרופיים.</li></ul>'],
      ['לפענח כותרת', '<pre>ZCZC PA27\n P   station  (Haifa)\n A   type     (nav warning)\n 27  serial   (01-99)\n...\nNNNN  end of message</pre><p>מספר סידורי <b>00</b> הוא הודעה דחופה במיוחד. היא מודפסת תמיד, גם אם כבר התקבלה.</p>'],
      ['סוגי הודעות', '<ul><li><bdi>A</bdi>: אזהרת ניווט</li><li><bdi>B</bdi>: אזהרת מזג אוויר</li><li><bdi>C</bdi>: קרח</li><li><bdi>D</bdi>: חיפוש והצלה, פיראטיות</li><li><bdi>E</bdi>: תחזית</li><li><bdi>L</bdi>: אזהרות ניווט נוספות</li><li><bdi>Z</bdi>: אין הודעות</li></ul><p>אי אפשר לבטל: <bdi>A, B, D, L</bdi>.</p>'],
      ['שלוש עדיפויות', '<ul><li><bdi>VITAL</bdi>: משודרת מיד.</li><li><bdi>IMPORTANT</bdi>: בהזדמנות הפנויה הראשונה.</li><li><bdi>ROUTINE</bdi>: במועד הקבוע.</li></ul><p>תחנת חוף שרוצה להזעיק עזרה מעבר ל-<bdi>Area A1</bdi> משדרת הודעה ברמת <bdi>VITAL</bdi>.</p>'],
      ['אותו זיהוי, שתי תחנות', '<p>רק 26 אותיות, ולכן אותות חוזרים באזורים שונים. כדי שלא יפריעו זו לזו, המרחק בין תחנות עם אותו זיהוי הוא לפחות <b>כפליים</b> טווח גל הקרקע: כ-<bdi>800 NM</bdi>.</p>'],
      ['לוח זמנים', '<p>כל התחנות באזור חולקות תדר אחד, ולכן כל אחת מקבלת משבצת של 10 דקות כל 4 שעות. האות קובעת את הסדר: <bdi>A</bdi> ב-00:00, <bdi>B</bdi> ב-00:10 וכן הלאה. חיפה (<bdi>P</bdi>): ‏02:30, ‏06:30, ‏10:30, ‏14:30, ‏18:30, ‏22:30 <bdi>UTC</bdi>, לפי רשימת <bdi>ITU</bdi>. ברשימות ישנות מופיעות שעות אחרות, ולכן בדוק לוח עדכני ושהתחנה פעילה.</p><p>אזהרות דחופות משודרות מיד, בלי לחכות למשבצת.</p>'],
      ['האזור שלנו', '<p>הים התיכון והים השחור הם <bdi>NAVAREA III</bdi>. בקרבת ישראל: חיפה <bdi>P</bdi>, קפריסין <bdi>M</bdi>, אלכסנדריה <bdi>N</bdi>, אנטליה <bdi>F</bdi>. את הרשימה העדכנית בודקים בפרסום הרשמי לפני הפלגה.</p>'],
      ['הרגלים', '<ul><li>לתכנת ולהפעיל <b>4 שעות לפחות</b> לפני היציאה, וכך לקלוט מחזור שידור שלם. מומלץ להגיע 6 שעות לפני, כדי שיישאר זמן לתקן תקלות.</li><li>לבצע <bdi>TEST</bdi> לתצוגה, ולתכנת תחנות וסוגי הודעות.</li><li>לעדכן תחנות לאורך הדרך.</li><li>לבדוק נייר ואנטנה.</li><li>לסמן במפה כל אזהרה שרלוונטית לנתיב.</li></ul>']
    ],
    missions: [
      { t: 'הכנה להפלגה מחיפה לקפריסין', brief: 'המכשיר מכוון לאזור אחר. הכן אותו לקליטה בינלאומית מחיפה ומקפריסין.', end: 'במציאות מדליקים שעות לפני היציאה, כדי לקבל את כל ההודעות התקפות.',
        steps: [{ t: 'עבור לתדר הבינלאומי באנגלית', ok: s => s.s.freq === 518, hint: '518/490.' }, { t: 'הפעל את התחנות P (חיפה) ו-M (קפריסין)', ok: s => s.s.sta.has('P') && s.s.sta.has('M'), hint: 'STATION, חצים עד האות, ENT.' }, { t: 'בטל את H (איראקליון), שאינה בדרך', ok: s => !s.s.sta.has('H') && s.s.sta.size === 2, hint: 'ENT על H מבטל. ודא שרק M ו-P דולקות.' }, { t: 'דלג עד שמתקבלות הודעות מחיפה', ok: s => has(s, 'PA'), hint: '"דלג לשידור הבא", אולי יותר מפעם אחת.' }, { t: 'בצע בדיקת תצוגה', ok: s => s.s.tested, hint: 'TEST, והמתן.' }] },
      { t: 'פענוח כותרת', brief: 'התקבלה אזהרת ניווט מחיפה. פתח אותה ופענח.', setup(s) { s.setup(); s.s.clk = 149; s.next(); s.s.alarm = false; s.draw(); }, end: 'עכשיו מסמנים את המכולה במפה ומחדדים תצפית.',
        steps: [{ t: 'פתח את ההודעה PA27', ok: s => s.s.page === 'msg' && s.s.msgs[s.s.sel][2] === '27', hint: 'חצים ברשימה, ואז ENT.' }, { t: 'מה מסמנת האות A?', ask: ['אזהרת ניווט', 'תחנת אנטליה', 'תחזית', 'סוף הודעה'], hint: 'האות השנייה היא סוג ההודעה.' }, { t: 'על מה מזהירים?', ask: ['מכולה צפה', 'מצוף כבוי', 'תרגיל ירי', 'סערה'], hint: 'DRIFTING CONTAINER.' }, { t: 'קו הרוחב של הסכנה: <bdi>32°</bdi> וכמה דקות?', num: () => 51, tol: .1, hint: '32-51.0N' }] },
      { t: 'סינון סוגי הודעות', brief: 'צמצם הדפסות מיותרות בלי לפגוע בבטיחות.', setup(s) { s.setup(); }, end: 'דוח קרח במזרח הים התיכון אפשר לוותר עליו. אזהרות, לא.',
        steps: [{ t: 'נסה לבטל את סוג B', ok: s => s.s.denied, hint: 'TYPE, חץ ימינה ל-B, ‏ENT.' }, { t: 'למה המכשיר סירב?', ask: ['אזהרות מזג אוויר הן מידע בטיחות חיוני', 'כי ההודעה כבר הודפסה', 'כי נגמר הנייר', 'כי התחנה לא נבחרה'], hint: 'A, B, D, L נעולים.' }, { t: 'בטל את C (קרח)', ok: s => !s.s.typ.has('C'), hint: 'C ואז ENT.' }] },
      { t: 'אזהרת סערה', brief: 'האזעקה מצפצפת. קרא את ההודעה החשובה למזג האוויר והחלט.', setup(s) { s.setup(); s.s.clk = 149; s.next(); s.draw(); }, end: 'רוח 8 בופור היא 34 עד 40 קשר.',
        steps: [{ t: 'פתח את אזהרת מזג האוויר', ok: s => s.s.page === 'msg' && s.s.msgs[s.s.sel][1] === 'B', hint: 'ההודעה שמתחילה ב-PB.' }, { t: 'השתק את האזעקה', ok: s => !s.s.alarm, hint: 'ACK.' }, { t: 'מאיזו שעה (UTC) צפויה הסערה? הקלד 4 ספרות', num: () => 1200, tol: 0, hint: 'FROM ... UTC' }, { t: 'מה עוצמת הרוח, בבופור?', num: () => 8, tol: 0, hint: 'FORCE' }, { t: 'אתה ביאכטה קטנה, ההפלגה המתוכננת ל-10 שעות. מה מחליטים?', ask: ['נשארים בנמל', 'יוצאים ומקווים להקדים', 'מבטלים את סוג B במכשיר', 'יוצאים עם פחות דלק'], hint: 'הסערה תתפוס אותך בדרך.' }] },
      { t: 'הודעה דחופה', brief: 'התקבלה הודעה עם מספר סידורי 00. פעל.', noExam: true, setup(s) { s.setup(); s.receive(SARM); s.draw(); }, end: 'הודעת D נוגעת לכל מי שבאזור. גם "לא ראיתי" הוא מידע.',
        steps: [{ t: 'פתח את ההודעה', ok: s => s.s.page === 'msg' && s.s.msgs[s.s.sel][1] === 'D', hint: 'ENT.' }, { t: 'מה מיוחד במספר 00?', ask: ['הודעה דחופה שמודפסת תמיד', 'ההודעה הראשונה ביום', 'הודעת ניסוי', 'שגיאת קליטה'], hint: 'מספרים רגילים הם 01 עד 99.' }, { t: 'מה מחפשים?', ask: ['יאכטה לבנה באורך 9 מטר', 'מכולה', 'מטוס', 'ספינת משא'], hint: 'SAILING VESSEL OVERDUE.' }, { t: 'השתק את האזעקה', ok: s => !s.s.alarm, hint: 'ACK.' }] }
    ],
    quiz: [
      ['באיזה תדר משודר Navtex בינלאומי באנגלית?', ['518 kHz', '490 kHz', '156.8 MHz', '406 MHz'], '490 kHz הוא לשפה המקומית.'],
      ['בכותרת ZCZC PB08, מה מסמנת B?', ['אזהרת מזג אוויר', 'התחנה', 'המספר הסידורי', 'סוף ההודעה'], 'סדר הכותרת: תחנה, סוג, מספר.'],
      ['אילו סוגים אי אפשר לבטל?', ['A, B, D, L', 'C, E, F, G', 'רק A', 'אפשר לבטל הכול'], 'אזהרות ניווט, מזג אוויר וחיפוש והצלה.'],
      ['מה הטווח האופייני של Navtex?', ['300 עד 400 מייל', '20 עד 30 מייל', '5 מייל', 'כל העולם'], 'גל קרקע בתחום MF.'],
      ['מה פירוש NNNN?', ['סוף ההודעה', 'תחילת ההודעה', 'אין הודעות', 'קליטה גרועה'], 'ZCZC פותח, NNNN סוגר.'],
      ['איך משדרת תחנת NAVTEX במשך יממה?', ['כל 4 שעות, 10 דקות לכל היותר', 'כל 6 שעות, 15 דקות', '4 פעמים, כמה שצריך', '6 פעמים, דקה אחת'], '6 משבצות ביממה.'],
      ['מהי אות הזיהוי של תחנת חיפה?', ['P', 'H', 'I', 'M'], 'H היא איראקליון, M קפריסין.'],
      ['מה מיוחד במספר סידורי 00?', ['מודפס תמיד, הודעה דחופה', 'הודעת בדיקה', 'הודעה שבוטלה', 'הודעה בשפה מקומית'], 'גם אם ההודעה כבר התקבלה.'],
      ['כמה זמן לפני ההפלגה כדאי להדליק Navtex?', ['4 שעות לפחות', '5 דקות', 'רק ביציאה מהנמל', 'שבוע'], 'כך עוברים לפחות מחזור שידור מלא של כל תחנה.'],
      ['האם אפשר לשלוח קריאת מצוקה ב-Navtex?', ['לא, המכשיר רק מקבל', 'כן, ב-518 kHz', 'כן, סוג D', 'רק ליד תחנת חוף'], 'למצוקה: DSC, ‏VHF ו-EPIRB.'],
      ['לכמה רמות עדיפות מחולקות הודעות NAVTEX?', ['VITAL, IMPORTANT, ROUTINE', 'DISTRESS, URGENCY, SAFETY', 'לכולן עדיפות זהה', 'MAYDAY, PANPAN, SECURITE'], 'VITAL משודרת מיד.'],
      ['מה יכול לציין הקוד MA33?', ['אזהרת ניווט מספר 33 מתחנה M', 'אות קריאה של ספינה', 'תחנת חוף במדינה MA', 'אתרעת DSC'], 'M תחנה, A אזהרת ניווט, 33 מספר סידורי.'],
      ['לפי איזה גל מתפשט תדר 518 kHz?', ['גל קרקע', 'גל רקיע', 'גל מרחבי', 'אף אחד מהם'], 'תחום MF, צמוד לפני כדור הארץ.'],
      ['מה המרחק המזערי בין שתי תחנות עם אותו זיהוי שמשדרות יחד?', ['כפליים טווח גל הקרקע, כ-800 NM', 'כ-400 NM', 'כ-200 NM', 'אין מגבלה'], 'כדי שהטווחים לא יהיו חופפים.'],
      ['איזה ציוד משמש לקליטת הודעות MSI?', ['NAVTEX', 'GPS', 'SART', 'EPIRB'], 'Maritime Safety Information.'],
      ['תחנת חוף רוצה להרחיב את מעגל העזרה מעבר ל-A1. איך?', ['הודעת NAVTEX ברמת VITAL', 'DSC בערוץ 70', 'SART', 'שידור בערוץ 13'], 'NAVTEX מגיע למאות מיילים, VHF לא.'],
      ['לאיזה NAVAREA שייכת ישראל?', ['III', 'I', 'IX', 'VI'], 'הים התיכון והים השחור. לאילת וים סוף: NAVAREA IX.']
    ]
  });
}
