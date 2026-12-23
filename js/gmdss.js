/* The GMDSS station: coverage areas, equipment checks, radio log, abandon-ship kit. */
{
  const AREA = [[40, 'A1', '#d99a8a'], [150, 'A2', '#9fcf9f'], [4000, 'A3', '#a9cfe6']];
  const EQ = {
    vhf: ['VHF', '<rect x="8" y="34" width="84" height="38" rx="6" fill="#23292c"/><rect x="34" y="40" width="34" height="22" fill="#f39a1f"/><path d="M13 40h16M13 46h16M13 52h16M13 58h16" stroke="#000" stroke-width="3"/><circle cx="80" cy="46" r="6" fill="#7b878b"/><circle cx="80" cy="62" r="5" fill="#7b878b"/>'],
    dsc: ['DSC', '<rect x="8" y="34" width="84" height="38" rx="6" fill="#23292c"/><rect x="46" y="40" width="40" height="18" fill="#a9cf6a"/><rect x="13" y="40" width="26" height="26" rx="3" fill="#d8341f"/><path d="M48 65h8M60 65h8M72 65h8" stroke="#8fcf6a" stroke-width="5"/>'],
    navtex: ['NAVTEX', '<path d="M22 6h56v36H22z" fill="#fbf9f0"/><path d="M28 14h40M28 21h32M28 28h42" stroke="#555" stroke-width="2"/><rect x="10" y="36" width="80" height="42" rx="6" fill="#dfe4e3"/><rect x="18" y="44" width="42" height="26" fill="#aebfa2"/><circle cx="72" cy="50" r="4" fill="#333"/><circle cx="82" cy="50" r="4" fill="#333"/><circle cx="72" cy="63" r="4" fill="#333"/><circle cx="82" cy="63" r="4" fill="#333"/>'],
    epirb: ['EPIRB', '<path d="M49 2h3v26h-3z" fill="#333"/><path d="M36 28h28l4 18-6 36H38l-6-36z" fill="#ff6a1a"/><path d="M32 46h36v9H32z" fill="#ffd23a"/><circle cx="50" cy="28" r="7" fill="#fff"/>'],
    sart: ['SART', '<path d="M50 4c4 0 5 4 6 8l5 24c6 2 9 6 10 12v36H29V48c1-6 4-10 10-12l5-24c1-4 2-8 6-8z" fill="#f0641a"/><path d="M29 60h42v8H29z" fill="#111"/>'],
    hand: ['VHF נייד', '<path d="M38 2h6v30h-6z" fill="#22282b"/><rect x="32" y="28" width="38" height="58" rx="7" fill="#f2c81e"/><rect x="38" y="35" width="26" height="15" fill="#aebfa2"/><path d="M39 58h24M39 65h24M39 72h24" stroke="#333" stroke-width="3"/>'],
    batt: ['מצברים', '<rect x="12" y="30" width="76" height="50" rx="4" fill="#23292c"/><path d="M12 42h76" stroke="#59656a" stroke-width="3"/><rect x="22" y="22" width="12" height="9" fill="#c3cccc"/><rect x="66" y="22" width="12" height="9" fill="#c3cccc"/><text x="28" y="66" font-size="22" font-weight="700" text-anchor="middle" fill="#ff8a7a">+</text><text x="72" y="66" font-size="22" font-weight="700" text-anchor="middle" fill="#fff">-</text>'],
    gen: ['אנרגיה רזרבית', '<rect x="10" y="34" width="80" height="42" rx="6" fill="#b3202c"/><circle cx="32" cy="55" r="14" fill="#22282b"/><circle cx="32" cy="55" r="6" fill="#8b969a"/><path d="M56 44h26M56 52h26M56 60h26M56 68h26" stroke="#3a060a" stroke-width="3"/><path d="M20 34v-8h50v8" fill="none" stroke="#59656a" stroke-width="5"/>']
  };
  const CK = {
    day: { n: 'יומית', dsc: 'בדיקה פנימית בפקד TEST', batt: 'מתח עם עומס ובלי עומס, טעינה לפי הצורך', navtex: 'פעולת המדפסת ואספקת הנייר' },
    week: { n: 'שבועית', epirb: 'נזקים פיזיים', gen: 'הפעלת הגנרטור, כשהמקור אינו מצברים', hand: 'בדיקת שידור, לא בערוץ 16' },
    month: { n: 'חודשית', epirb: 'לפי הוראות היצרן, ללא שידור: תוקף הסוללה והמשחרר ההידרוסטטי', sart: 'נזקים, תוקף הסוללה, תקינות המכשיר', batt: 'בדיקת כל תא, ניקוי, הוספת מים מזוקקים, וזלין על ההדקים', gen: 'אם המקור הוא מצברים: בדיקה כללית' },
    raft: { n: 'נטישה', hand: 'ערוץ 16, ‏5W, ווליום במקסימום, SQL במינימום, וסוללות גיבוי', epirb: 'קושרים לאסדה ושמים במים', sart: 'מופעל, גבוה ככל האפשר' }
  };
  function create(host) {
    const s = { dist: 20, polar: false, mode: 'day', done: { day: [], week: [], month: [], raft: [] }, log: [], bad: 0 };
    const root = el(`<div class="unit gm"><div class="badge"><span>GMDSS STATION</span><small>CONSOLE</small></div>
      <canvas class="scene" data-part="map"></canvas><div class="act"><label data-part="dist">מרחק מהחוף <input type="range" min="0" max="100" id="ds"><output id="do" dir="ltr"></output></label><button data-a="polar" data-part="polar">אזור הקוטב</button></div>
      <div class="seg" data-part="modes">${Object.entries(CK).map(([k, v]) => `<button data-m="${k}">${k === 'raft' ? 'נטישה' : 'בדיקה ' + v.n}</button>`).join('')}</div>
      <div class="rack" data-part="rack">${Object.entries(EQ).map(([k, v]) => `<button data-e="${k}"><svg viewBox="0 0 100 90" aria-hidden="true">${v[1]}</svg><b>${v[0]}</b></button>`).join('')}</div><div class="logb" data-part="log"></div></div>`);
    host.append(root); const q = i => $('#' + i, root), W = 720, H = 270, c = scr($('canvas', root), W, H); c.tz = host.clientWidth < 480 ? 1.45 : 1; let t = 0;
    const area = () => s.polar ? 'A4' : s.dist <= 40 ? 'A1' : s.dist <= 150 ? 'A2' : 'A3', toD = v => Math.round(5 * Math.pow(400, v / 100)), toV = d => Math.log(d / 5) / Math.log(400) * 100;
    q('ds').oninput = e => { s.dist = toD(+e.target.value); s.polar = false; };
    function tap(k) { const m = CK[s.mode]; if (!m[k]) { s.bad++; snd.beep(300, 140); s.log.push([`${EQ[k][0]}: לא שייך ל${s.mode === 'raft' ? 'ציוד הנטישה' : 'בדיקה ה' + m.n}.`, 1]); } else if (!s.done[s.mode].includes(k)) { s.done[s.mode].push(k); snd.beep(1500, 60); s.log.push([`${EQ[k][0]}: ${m[k]}.`, 0]); } }
    root.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-m],[data-e]'); if (!b) return; const d = b.dataset; if (d.a) s.polar = !s.polar; if (d.m) { s.mode = d.m; s.log.push([d.m === 'raft' ? 'ציוד לאסדת ההצלה:' : `בדיקה ${CK[d.m].n}:`, 2]); } if (d.e) tap(d.e); snd.click(); side(); });
    function side() { $$('[data-m]', root).forEach(b => b.classList.toggle('on', b.dataset.m === s.mode)); $$('[data-e]', root).forEach(b => b.classList.toggle('ok', s.done[s.mode].includes(b.dataset.e))); const l = $('.logb', root); l.innerHTML = '<b>יומן התחנה, מדור ג׳: יומן אירועים</b>' + (s.log.slice(-6).map(([x, k]) => `<p class="${['', 'no', 'hd'][k]}">${x}</p>`).join('') || '<p>בחר סוג בדיקה ולחץ על המכשירים ששייכים אליה.</p>'); }
    function draw() {
      const f = clamp(toV(s.dist) / 100, 0, 1), sx = 130 + f * 540, sy = 196, k = c.createLinearGradient(0, 0, 0, 190); k.addColorStop(0, '#0b2030'); k.addColorStop(1, '#4f8f95'); c.fillStyle = k; c.fillRect(0, 0, W, 200);
      let x0 = 70; for (const [d, n, col] of AREA) { const x1 = Math.min(W, 130 + toV(d) / 100 * 540); c.fillStyle = col; c.fillRect(x0, 200, x1 - x0, 40); c.fillStyle = '#0b2030'; txt(c, n, (x0 + x1) / 2, 228, 24, '#0b2030', 'center'); x0 = x1; } c.fillStyle = '#a9cfe6'; c.fillRect(x0, 200, W - x0, 40); c.fillStyle = '#0d4a52'; c.fillRect(0, 240, W, 30); txt(c, '40', 130 + toV(40) / 100 * 540, 260, 18, '#fff', 'center'); txt(c, '150 NM', 130 + toV(150) / 100 * 540, 260, 18, '#fff', 'center');
      c.fillStyle = '#7a6a4a'; c.beginPath(); c.moveTo(0, 240); c.lineTo(0, 130); c.lineTo(50, 160); c.lineTo(96, 200); c.lineTo(100, 240); c.fill(); c.fillStyle = '#e7ebeb'; c.fillRect(24, 118, 26, 30); c.strokeStyle = '#d8341f'; c.lineWidth = 3; c.beginPath(); c.moveTo(37, 118); c.lineTo(37, 66); c.stroke(); txt(c, 'RCC / CRS', 8, 178, 17, '#fff');
      const link = (a, b, col, on, l, ly) => { if (!on) return; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([9, 7]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]); if (l) txt(c, l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + ly, 18, col, 'center'); };
      const sat = (x, y, n, on) => { c.globalAlpha = on ? 1 : .35; c.fillStyle = '#d9b258'; c.fillRect(x - 9, y - 8, 18, 16); c.fillStyle = '#4a7fd0'; c.fillRect(x - 36, y - 5, 24, 10); c.fillRect(x + 12, y - 5, 24, 10); txt(c, n, x, y + 28, 17, '#fff', 'center'); c.globalAlpha = 1; };
      const a = area(), ship = [sx, sy - 24], ant = [37, 66]; link(ship, [250, 30], '#ff9a5a', true); link([250, 30], ant, '#ff9a5a', true, '406', -8); link(ship, [520, 30], '#9fe3ff', a !== 'A4'); link([520, 30], ant, '#9fe3ff', a !== 'A4' && a !== 'A1'); link(ship, ant, '#ffd978', a === 'A1', 'VHF CH 70', -10); link(ship, ant, '#9fe39f', a === 'A2', 'MF 2187.5 kHz', -10); if (a === 'A4') txt(c, 'HF DSC', sx - 60, 150, 20, '#ffd978', 'center');
      sat(250, 30, 'COSPAS-SARSAT', true); sat(520, 30, 'INMARSAT', a !== 'A4');
      c.save(); c.translate(sx, sy + Math.sin(t * 1.5) * 2); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-30, -6); c.lineTo(34, -6); c.lineTo(24, 10); c.lineTo(-24, 10); c.fill(); c.fillStyle = '#ff7a45'; c.fillRect(-14, -18, 24, 12); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -40); c.stroke(); c.restore();
      txt(c, 'AREA ' + a, W - 14, 32 * Math.min(c.tz, 1.2), 30, '#fff', 'right'); q('do').textContent = s.dist + ' NM'; if (document.activeElement !== q('ds')) q('ds').value = toV(s.dist); $('[data-a=polar]', root).classList.toggle('on', s.polar);
    }
    side(); draw();
    return { s, area, tap(k) { tap(k); side(); }, setMode(m) { s.mode = m; side(); }, setDist(d) { s.dist = d; s.polar = false; }, tick(dt) { t += dt; draw(); } };
  }
  const has = (m, a) => s => a.every(k => s.s.done[m].includes(k));
  const PR = (t, k, h) => ({ t, ask: [k, ...['מצוקה', 'דחיפות', 'בטיחות', 'שגרה'].filter(x => x !== k)], hint: h });
  DEV.push({
    id: 'gmdss', name: 'GMDSS', short: 'המערכת, הבדיקות והמבחן', title: 'GMDSS: המערכת שמחברת הכול',
    intro: 'אזורי הכיסוי, הציוד שחובה לשאת, הבדיקות והיומן. כאן גם מיון אירועים לפי עדיפות, תדרים ושאלות מהמבחן של הקורס.',
    art: `<svg viewBox="0 0 130 100"><rect x="5" y="6" width="120" height="88" rx="8" fill="#22363d"/><path d="M5 60H125V86a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8Z" fill="#2c7f86"/><path d="M5 94V44l18 12 14 20 4 18Z" fill="#7a6a4a"/><path d="M20 48V24" stroke="#d8341f" stroke-width="3"/><path d="M76 66h34l-6 10H82z" fill="#fff"/><path d="M84 58h14v8H84z" fill="#ff7a45"/><path d="M64 18h10v9H64z" fill="#d9b258"/><path d="M48 20h13v5H48zM77 20h13v5H77z" fill="#5f8df0"/><path d="M68 32 90 56M66 30 22 26" stroke="#ff9a5a" stroke-width="2.500" stroke-dasharray="4 3"/><path d="M84 60 22 28" stroke="#ffd978" stroke-width="2.500" stroke-dasharray="4 3"/></svg>`,
    create,
    parts: {
      map: ['אזורי הים', '<b>A1</b>: תחנת חוף אחת לפחות מאזינה ברצף ל-<bdi>DSC</bdi> בתחום ה-<bdi>VHF</bdi>. ‏<b>A2</b>: האזנה 24 שעות ב-<bdi>2187.5 kHz</bdi>. ‏<b>A3</b>: כיסוי לווייני <bdi>INMARSAT</bdi>. ‏<b>A4</b>: כל השאר.'],
      dist: ['מרחק מהחוף', 'הזז את הספינה וראה איזה קו קשר עובד.'], polar: ['אזור הקוטב', 'מחוץ לכיסוי לווייני <bdi>INMARSAT</bdi>.'], modes: ['סוגי בדיקות', 'יומית, שבועית וחודשית. חובה לרשום כל בדיקה ביומן.'],
      rack: ['ציוד', 'הציוד לאזור <bdi>A1</bdi>: ‏<bdi>VHF, DSC, NAVTEX</bdi> (ו-<bdi>EGC</bdi> היכן שאין נווטקס), <bdi>EPIRB, SART</bdi> ו-<bdi>VHF</bdi> נייד.'], log: ['יומן התחנה', 'מסמך רשמי, צמוד לתחנה ובאחריות מפעיל הרדיו. רב החובל בודק וחותם כל יום.']
    },
    learn: [
      ['איך הגענו לכאן', '<ul><li><b>1899</b>: תועד לראשונה שימוש ברדיו להצלת חיים בים.</li><li><b>1902</b>: קוד מורס הפחית את האבדות, אבל כלי שיט עדיין נעלמו בלי שנודעה הסיבה.</li><li>עד <b>1988</b>: הודעות לא נקלטו כי לא היה כלי בטווח, או שהעזרה איחרה.</li><li><b>1988</b>: ארגון ה-<bdi>IMO</bdi> אימץ את ה-<bdi>GMDSS</bdi>.</li></ul>'],
      ['העיקרון', '<p>המערכת <b>ממוקדת חוף</b> ומתואמת על ידי רשויות החוף. ההאזנה אוטומטית, מתמשכת ומשוחררת מגורם אנושי. מתבססת על שתי מערכות עצמאיות: תקשורת ארצית (<bdi>Terrestrial</bdi>) ותקשורת לוויינית (<bdi>Satellite</bdi>).</p>'],
      ['תשע הדרישות', '<ol><li>אתרעת מצוקה לחוף בשני אמצעים עצמאיים: <bdi>DSC</bdi> ו-<bdi>EPIRB</bdi>.</li><li>אתרעה בין כלי שיט: <bdi>DSC</bdi>.</li><li>קליטת אתרעה מהחוף: <bdi>DSC, NAVTEX</bdi>.</li><li>תיאום חיפוש והצלה: <bdi>VHF</bdi>.</li><li>אותות איתור: <bdi>EPIRB, SART, AIS-SART, RADAR</bdi>.</li><li>תקשורת במקום האירוע: <bdi>VHF</bdi>.</li><li>הודעות בטיחות <bdi>MSI</bdi>: ‏<bdi>NAVTEX, DSC, VHF</bdi>.</li><li>תקשורת כללית עם החוף: <bdi>DSC, VHF</bdi>.</li><li>מגשר לגשר: <bdi>VHF</bdi> ערוץ 13.</li></ol>'],
      ['ארבעת האזורים', '<ul><li><b>A1</b>: טווח אופייני 30 עד 50 מייל מהחוף. ‏<bdi>VHF DSC</bdi>.</li><li><b>A2</b>: ‏100 עד 150 מייל. ‏<bdi>2187.5 kHz</bdi>.</li><li><b>A3</b>: לווייני <bdi>INMARSAT</bdi>.</li><li><b>A4</b>: כל מה שלא מכוסה, אזורי הקטבים.</li></ul>'],
      ['תדרים', '<ul><li><bdi>518, 490, 4209.5 kHz</bdi>: ‏<bdi>NAVTEX</bdi>, הודעות <bdi>MSI</bdi></li><li><bdi>CH 70, 156.525 MHz</bdi>: ‏<bdi>DSC</bdi>, אתרעה</li><li><bdi>CH 16, 156.8 MHz</bdi>: קריאה, הודעה ותקשורת מצוקה</li><li><bdi>406.025 MHz</bdi>: ‏<bdi>EPIRB</bdi>, אתרעה</li><li><bdi>121.5 MHz</bdi>: ‏<bdi>EPIRB</bdi>, ביות</li><li><bdi>9 GHz</bdi>: ‏<bdi>SART</bdi>, ביות</li></ul>'],
      ['בדיקות', '<ul><li><b>יומית</b>: ‏<bdi>DSC</bdi> בפקד <bdi>TEST</bdi>, מצברים עם עומס ובלי, מדפסת הנווטקס.</li><li><b>שבועית</b>: ‏<bdi>EPIRB</bdi> לנזקים פיזיים, אנרגיה רזרבית שאינה מצברים, <bdi>VHF</bdi> נייד (לא בערוץ 16).</li><li><b>חודשית</b>: ‏<bdi>EPIRB</bdi> ללא שידור, <bdi>SART</bdi>, כל תא במצברים.</li></ul><p>נמנעים מבדיקות בתדרי מצוקה.</p>'],
      ['יומן התחנה', '<ul><li>חלק א׳: רשימת המצברים, דוח יומי על הטעינה, בדיקה חודשית של כל תא.</li><li>חלק ב׳: פרטי כלי השיט, ופרטי מפעילי הרדיו ותעודותיהם.</li><li>מדור ג׳, יומן אירועים: תמצית מצוקה, דחיפות ובטיחות, כל קשר, קליטת נווטקס, מיקום הספינה פעם ביום, ובדיקות.</li></ul>'],
      ['מצברים וסוללות', '<ul><li>מקור רזרבי: חובה, ולא תלוי במנוע הראשי. מספיק ל-6 שעות לפחות.</li><li>סוללות ליתיום: לא נטענות, 3 עד 4 שנים. ל-<bdi>EPIRB</bdi> ול-<bdi>SART</bdi>.</li><li>מצבר <bdi>140 AH</bdi> מספק 14 אמפר במשך 10 שעות.</li><li>כפפות ובגדים מתאימים, בלי אש גלויה. לא פורקים יתר על המידה ולא משאירים מצבר עופרת פרוק לאורך זמן.</li></ul>'],
      ['סודיות וספרות', '<p>אסור לקלוט או להפיץ שידורים שאינם מיועדים לכלי השיט. ה-<bdi>ITU</bdi> קובע את הנהלים.</p><ul><li><bdi>ITU List of Coast Stations, List of Ship Stations, List of Call Signs</bdi></li><li><bdi>Admiralty List of Radio Signals, Volume 5</bdi></li></ul>'],
      ['לפני היציאה ובנטישה', '<p>לפני יציאה: מאמתים מיקום ב-<bdi>DSC</bdi>, מפעילים נווטקס 4 שעות מראש, ובודקים תוקף סוללות.</p><p>בנטישה: <bdi>VHF</bdi> נייד על 16 ב-5W עם סוללות גיבוי, <bdi>EPIRB</bdi> קשורה לאסדה, <bdi>SART</bdi> גבוה.</p>'],
      ['מספרי RCC בישראל', '<pre>RCC HAIFA   004280001\nASHDOD      004280002\nEILAT       004280003</pre>'],
      ['קיצורים', '<ul><li><bdi>IMO</bdi>: ארגון הימי הבינלאומי. <bdi>ITU</bdi>: איגוד התקשורת.</li><li><bdi>SAR</bdi>: חיפוש והצלה. <bdi>MSI</bdi>: מידע בטיחות ימי.</li><li><bdi>LUT</bdi>: תחנת קרקע. <bdi>MCC</bdi>: מרכז בקרה. <bdi>RCC, MRCC</bdi>: מרכז תיאום הצלה. <bdi>OSC</bdi>: מפקד בשטח.</li><li><bdi>MMSI, MID</bdi>: זיהוי ימי, ספרות המדינה.</li></ul>']
    ],
    missions: [
      { t: 'ארבעת האזורים', brief: 'הזז את הספינה בין אזורי הים וראה איזה קשר עובד.', setup(s) { s.setDist(20); }, end: 'המשואה עובדת בכל האזורים. לכן היא האמצעי השני.',
        steps: [{ t: 'באיזה אזור אתה, 20 מייל מהחוף?', ask: ['A1', 'A2', 'A3', 'A4'], hint: 'בפינת המפה.' }, { t: 'הפלג לאזור A2', ok: s => s.area() === 'A2', hint: 'גרור את המרחק אל מעבר ל-40 מייל.' }, { t: 'באיזה תדר מאזינות תחנות החוף כאן?', ask: ['2187.5 kHz', 'ערוץ 70', '518 kHz', '9 GHz'], hint: 'כתוב על קו הקשר.' }, { t: 'המשך לאזור A3', ok: s => s.area() === 'A3', hint: 'מעל 150 מייל.' }, { t: 'עבור לאזור A4', ok: s => s.area() === 'A4', hint: 'אזור הקוטב.' }, { t: 'איזה מכשיר ממשיך להזעיק גם כאן?', ask: ['EPIRB', 'VHF DSC', 'NAVTEX', 'INMARSAT'], hint: 'COSPAS-SARSAT.' }] },
      { t: 'בדיקה יומית', brief: 'בצע את הבדיקה היומית ורשום אותה ביומן.', end: 'שלוש בדיקות בכל יום, ורב החובל חותם.',
        steps: [{ t: 'בחר בדיקה יומית ולחץ על שלושת הפריטים שלה', on: s => s.setMode('raft'), ok: has('day', ['dsc', 'batt', 'navtex']), hint: 'DSC, מצברים, מדפסת הנווטקס.' }, { t: 'איך בודקים מצבר?', ask: ['מתח עם עומס ובלי עומס', 'רק מראה חיצוני', 'פורקים אותו לגמרי', 'מקרבים להבה'], hint: 'רשום ביומן שמתחת.' }] },
      { t: 'בדיקה שבועית', brief: 'בצע את הבדיקה השבועית.', end: 'ניסיון שידור במכשיר הנייד: עד 10 שניות ולא בערוץ 16.', steps: [{ t: 'בחר בדיקה שבועית ולחץ על הפריטים שלה', ok: has('week', ['epirb', 'gen', 'hand']), hint: 'EPIRB, אנרגיה רזרבית, VHF נייד.' }, { t: 'מאיזה ערוץ נמנעים בבדיקת שידור?', ask: ['16', '6', '8', '26'], hint: 'תדר מצוקה.' }] },
      { t: 'בדיקה חודשית', brief: 'בצע את הבדיקה החודשית.', end: 'EPIRB נבדקת פעמיים: בכל שבוע מבחוץ, ובכל חודש לעומק וללא שידור.', steps: [{ t: 'בחר בדיקה חודשית ולחץ על הפריטים שלה', ok: has('month', ['epirb', 'sart', 'batt', 'gen']), hint: 'EPIRB, SART, מצברים, אנרגיה רזרבית.' }, { t: 'מה חשוב בבדיקת EPIRB?', ask: ['לא לשדר', 'לשדר דקה אחת', 'להטביל במים', 'לשדר בערוץ 16'], hint: 'אחרת זו אתרעת שווא.' }] },
      { t: 'נטישה', brief: 'הסקיפר הורה לנטוש. אחרי אתרעת DSC והודעה בקול, קח את הציוד הנכון.', end: 'קשר, אתרעה, איתור.', steps: [{ t: 'בחר נטישה ולחץ על שלושת המכשירים', ok: has('raft', ['hand', 'epirb', 'sart']), hint: 'VHF נייד, EPIRB, SART.' }, { t: 'איך מכוונים את ה-VHF הנייד?', ask: ['ערוץ 16, ‏5W, ווליום מרבי, SQL מזערי', 'ערוץ 70, ‏1W', 'ערוץ 6, ‏SQL מרבי', 'ערוץ 13, ‏25W'], hint: 'לקלוט ולהישמע כמה שיותר.' }] },
      { t: 'מיון אירועים', brief: 'שמונה אירועים מהשיעור. באיזו עדיפות משדרים כל אחד?', noExam: true, end: 'מצוקה: סכנה מיידית. דחיפות: צריך עזרה. בטיחות: מזהירים אחרים.',
        steps: [PR('איש צוות פצוע וצריך טיפול', 'דחיפות', 'רפואי הוא PANPAN.'), PR('אש אוטומטית נורית לעברך', 'מצוקה', 'סכנה מיידית לחיים.'), PR('חשד למוקש צף', 'בטיחות', 'אזהרת ניווט.'), PR('ביטול אתרעת שווא', 'שגרה', 'כבר אין סכנה לאף אחד.'), PR('כתם נפט גדול במסלול השיט', 'בטיחות', 'אזהרה לאחרים.'), PR('המדחף נתפס ברשת, אין סכנה מיידית', 'דחיפות', 'דרושה עזרה.'), PR('סירה נטושה עם סימני אסון', 'מצוקה', 'ממסרים מצוקה של אחר.'), PR('מגדלור הפסיק לפעול', 'בטיחות', 'סכנה לבטיחות השיט.')] },
      { t: 'תדרים', brief: 'התאם שימוש לתדר.', noExam: true, end: 'שני תדרי ביות: 121.5 ו-9 GHz. שני תדרי אתרעה: ערוץ 70 ו-406.',
        steps: [{ t: 'ביות של SART', ask: ['9 GHz', '406 MHz', '518 kHz', 'CH 16'], hint: 'X-band.' }, { t: 'אתרעה ב-DSC', ask: ['CH 70', 'CH 16', '121.5 MHz', '490 kHz'], hint: '156.525 MHz.' }, { t: 'אתרעה ללוויין', ask: ['406 MHz', '121.5 MHz', '9 GHz', 'CH 13'], hint: 'EPIRB.' }, { t: 'ביות של מסוק חילוץ', ask: ['121.5 MHz', '406 MHz', '518 kHz', 'CH 70'], hint: 'תדר תעופה.' }, { t: 'הודעות MSI בשפה המקומית', ask: ['490 kHz', '518 kHz', '2187.5 kHz', '9 GHz'], hint: '518 הוא הבינלאומי, באנגלית.' }] },
      { t: 'אלפבית פונטי', brief: 'איית את השם SHAKED ואת אות הקריאה 4XVA.', noExam: true, end: 'תרגל על שמך ועל שם הסירה שלך.',
        steps: [{ t: 'SHAKED', say: [['SIERRA', 'S'], ['HOTEL', 'H'], ['ALFA', 'A'], ['KILO', 'K'], ['ECHO', 'E'], ['DELTA', 'D']], decoy: [['SUGAR', 'S היא SIERRA.'], ['KING', 'K היא KILO.']], hint: 'S H A K E D' }, { t: '4XVA', say: [['FOUR', '4'], ['X-RAY', 'X'], ['VICTOR', 'V'], ['ALFA', 'A']], decoy: [['VIKTORIA', 'V היא VICTOR.']], hint: '4 X V A' }] }
    ],
    quiz: [
      ['כלי שיט שמפליג רק באזור A1 חייב להיות מצויד ב:', ['שני אמצעים עצמאיים לאתרעת מצוקה מהאונייה לחוף', 'VHF DSC כאמצעי אתרעה יחיד', 'ציוד HF עם MSI בלבד', 'INMARSAT'], 'DSC ו-EPIRB.'],
      ['ציוד כלי ההצלה ב-GMDSS:', ['SART, ‏EPIRB ו-VHF נייד', 'SART, ‏EPIRB ו-DSC', 'NAVTEX ו-DSC', 'רק EPIRB'], 'DSC נשאר בספינה.'],
      ['מה מובטח באזור A1?', ['לפחות תחנת חוף אחת מאזינה ברצף לערוץ 70', 'ספינה אחת לפחות מאזינה לערוץ 70', 'כיסוי INMARSAT', 'תחנה שמאזינה ל-2187.5'], 'זו הגדרת האזור.'],
      ['איזה ערוץ מיועד לתקשורת המשך במצוקה וחייב להיות בכל כלי הצלה?', ['16', '6', '13', '70'], 'ב-VHF הנייד.'],
      ['מגדלור הפסיק לפעול. איזה סוג הודעה?', ['SAFETY', 'DISTRESS', 'URGENCY', 'ROUTINE'], 'סכנה לבטיחות השיט.'],
      ['למי יכול ה-RCC לשדר Distress Relay Alert?', ['לכל התחנות, לקבוצה או לאזור מוגדר', 'רק לספינה במצוקה', 'רק לתחנות חוף', 'לאף אחד'], 'כל הצורות אפשריות.'],
      ['שידור מצוקה על ידי תחנה שאינה במצוקה מוצדק כאשר:', ['הכלי במצוקה אינו יכול לשדר, או שדרושה עזרה נוספת', 'רוצים לבדוק את המכשיר', 'אף פעם', 'רק ביום'], 'MAYDAY RELAY.'],
      ['איזה משפט נכון על לוויינים?', ['לווייני GEO נייחים, ו-COSPAS-SARSAT במסלול קוטבי', 'לווייני GEO קוטביים', 'GEO בגובה 800-1000 ק"מ', 'COSPAS-SARSAT קוטבי בגובה 36,000 ק"מ'], 'הקוטביים נמוכים, 800 עד 1000 ק"מ.'],
      ['כל כמה זמן בודקים DSC בפקד TEST?', ['כל יום', 'כל שבוע', 'כל חודש', 'כל שנה'], 'יחד עם המצברים ומדפסת הנווטקס.'],
      ['כל כמה זמן בודקים SART?', ['כל חודש', 'כל יום', 'כל שבוע', 'כל שנתיים בלבד'], 'ובנוסף שירות כל שנתיים.'],
      ['מתי אימץ ה-IMO את ה-GMDSS?', ['1988', '1899', '1902', '2010'], 'כדי לשפר את תקשורת החירום.'],
      ['על אילו שתי מערכות מתבסס GMDSS?', ['ארצית ולוויינית', 'VHF ו-AIS', 'מכ"ם ומצפן', 'קול ומורס'], 'Terrestrial ו-Satellite.'],
      ['כמה זמן חייב מקור החירום להפעיל את תחנת הרדיו?', ['6 שעות לפחות', 'שעה', '48 שעות', '10 דקות'], 'מצברים, לא תלוי במנוע הראשי.'],
      ['ה-EPIRB נפלה לים ואבדה. מה עושים?', ['משדרים ביטול אתרעת שווא לתחנת חוף או RCC ורושמים ביומן', 'שום דבר', 'מפעילים SART', 'שולחים DISTRESS'], 'במגע עם המים היא תתחיל לשדר. SART שאבד לא מחייב פעולה.'],
      ['איזה ערוץ עבודה מציעים לתחנת חוף זרה?', ['בודקים ב-List of Coast Stations, או שהתחנה קובעת', 'תמיד 16', 'תמיד 6', '70'], 'לכל תחנה ערוצי עבודה משלה.'],
      ['אילו תדרים מתייחסים ל-EPIRB?', ['121.5, 406 MHz ו-CH 70', '518 kHz ו-X-band', '9 GHz ו-CH 16', '2187.5 kHz'], 'קיים גם דגם EPIRB בערוץ 70.']
    ]
  });
}
