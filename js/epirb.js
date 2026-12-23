/* 406 MHz EPIRB in its float-free bracket, with a sinking-ship scene and the Cospas-Sarsat alert chain. */
{
  const CHAIN = ['המשואה משדרת ב-406 MHz את ה-HEX ID', 'לווייני COSPAS-SARSAT קולטים את האות', 'תחנת קרקע LUT קובעת את המיקום', 'מרכז הבקרה MCC מעביר ל-RCC האחראי על האזור', 'ה-RCC מפקח על ההצלה וממנה OSC, מפקד בשטח', 'מטוסים ומסוקים מתבייתים על 121.5 MHz'];
  function create(host) {
    const s = { mounted: true, armed: false, sw: 'off', line: 'none', water: false, depth: 0, act: false, t: 0, test: null, testDone: false, reported: false, sunk: false, lost: false, checked: false, msg: '' };
    const root = el(`<div><div class="beacon">
    <svg viewBox="0 0 300 560" role="group" aria-label="משואת EPIRB"><defs>
      <linearGradient id="eb" x1="0" x2="1"><stop offset="0" stop-color="#b84a00"/><stop offset=".22" stop-color="#ff9a2e"/><stop offset=".4" stop-color="#ffb54f"/><stop offset=".75" stop-color="#e86f07"/><stop offset="1" stop-color="#8d3700"/></linearGradient>
      <linearGradient id="ed" x1="0" x2="1"><stop offset="0" stop-color="#ffffff66"/><stop offset=".3" stop-color="#ffffffd0"/><stop offset=".6" stop-color="#ffffff40"/><stop offset="1" stop-color="#ffffff80"/></linearGradient>
      <linearGradient id="bk" x1="0" x2="1"><stop offset="0" stop-color="#d7dddc"/><stop offset=".5" stop-color="#f8faf9"/><stop offset="1" stop-color="#9ba6a6"/></linearGradient>
      <linearGradient id="hr" x1="0" x2="1"><stop offset="0" stop-color="#e9eded"/><stop offset="1" stop-color="#7d8989"/></linearGradient></defs>
      <g id="brk"><rect x="42" y="150" width="216" height="392" rx="16" fill="url(#bk)" stroke="#7d8989"/><rect x="58" y="166" width="184" height="360" rx="10" fill="#8b9797"/><circle cx="54" cy="164" r="5" fill="#5b6666"/><circle cx="246" cy="164" r="5" fill="#5b6666"/><circle cx="54" cy="528" r="5" fill="#5b6666"/><circle cx="246" cy="528" r="5" fill="#5b6666"/></g>
      <ellipse cx="150" cy="532" rx="84" ry="10" fill="#0007"/>
      <g id="bcn"><g data-part="ant"><path d="M150 118V12" stroke="#1a1d1f" stroke-width="7" stroke-linecap="round"/><path d="M148 116V14" stroke="#6b757a" stroke-width="1.6"/></g>
        <g data-part="strobe"><path d="M108 150c0-50 84-50 84 0v18h-84z" fill="#6f7f86" opacity=".35"/><path d="M108 150c0-50 84-50 84 0v18h-84z" fill="url(#ed)" stroke="#fff9"/><circle id="lamp" cx="150" cy="146" r="13" fill="#eef4ff" opacity=".35"/><circle id="glow" cx="150" cy="146" r="70" fill="#fff" opacity="0"/><circle id="led" cx="128" cy="158" r="4.5" fill="#511"/></g>
        <path d="M92 168h116l10 22v40H82v-40z" fill="#23282a"/><path d="M92 168h116l3 7H89z" fill="#626d71"/>
        <path d="M82 226h136l-10 268c-1 20-14 30-34 30h-48c-20 0-33-10-34-30z" fill="url(#eb)"/><path d="M82 226h136l-1 12H83z" fill="#0003"/><path d="M99 246c-2 90 2 170 8 246" stroke="#ffd9a0" stroke-width="4" fill="none" opacity=".7"/>
        <g data-part="label"><rect x="100" y="352" width="100" height="120" rx="4" fill="#f8f7ef"/><g font-family="Barlow Condensed,Arial" fill="#1a1d1f" font-weight="600"><text x="108" y="371" font-size="17">EPIRB 406</text><text x="108" y="389" font-size="13">MMSI 428000777</text><text x="108" y="405" font-size="13">HEX 2B4C7A01</text><text x="108" y="420" font-size="13">01FFBFF0</text><text x="108" y="440" font-size="13">BATT EXP 08/2030</text><text x="108" y="460" font-size="13">M/V SHAKED 4XSK</text></g></g>
        <g data-part="switch" data-a="on" role="button" tabindex="0" aria-label="מתג הפעלה"><rect x="104" y="262" width="92" height="40" rx="7" fill="#1a1d1f"/><rect x="106" y="264" width="88" height="3" fill="#6b757a"/><rect id="sl" x="108" y="267" width="36" height="30" rx="5" fill="#d8341f"/><text x="182" y="288" text-anchor="end" font-size="17" font-weight="700" fill="#fff" font-family="Barlow Condensed,Arial" id="slt">ON ▸</text><g id="seal"><rect x="100" y="258" width="100" height="48" rx="8" fill="#e8f3f755" stroke="#fff"/><path d="M190 300l18 12" stroke="#ffe14a" stroke-width="4"/></g></g>
        <g data-part="test" data-a="test" role="button" tabindex="0" aria-label="לחצן בדיקה"><circle cx="150" cy="327" r="17" fill="#11417e"/><circle cx="150" cy="325" r="14" fill="#2f77cc"/><text x="150" y="330" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="Barlow Condensed,Arial">TEST</text></g>
        <g data-part="line"><path id="ln" d="M112 494c10 14 66 14 76 0" stroke="#f2e14c" stroke-width="7" fill="none"/><path d="M112 484c10 14 66 14 76 0" stroke="#d3bd22" stroke-width="7" fill="none"/></g></g>
      <g id="strap"><g data-part="hru"><rect x="196" y="196" width="76" height="60" rx="10" fill="url(#hr)" stroke="#5b6666" stroke-width="2"/><circle cx="234" cy="226" r="19" fill="#f8faf9" stroke="#5b6666"/><text x="234" y="223" text-anchor="middle" font-size="12" font-weight="700" font-family="Barlow Condensed,Arial" fill="#111">HRU</text><text x="234" y="236" text-anchor="middle" font-size="11" font-family="Barlow Condensed,Arial" fill="#a11405">EXP 05/28</text></g><path d="M52 210H196v14H52z" fill="#39464a"/><path d="M52 210H196v4H52z" fill="#6b7a7e"/><circle data-part="hru" cx="62" cy="217" r="9" fill="#d8341f"/></g>
    </svg>
    <div><svg class="scene" viewBox="0 0 460 330" role="img" aria-label="זירת האירוע"><defs><linearGradient id="nsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4a5c"/><stop offset="1" stop-color="#d79a7a"/></linearGradient><linearGradient id="nse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23656f"/><stop offset="1" stop-color="#06232b"/></linearGradient></defs>
      <rect width="460" height="175" fill="url(#nsk)"/><g id="satg" transform="translate(300 34)"><path d="M-40-7h26V7h-26zM14-7h26V7H14z" fill="#3f86c9" stroke="#cfe6f5"/><rect x="-12" y="-11" width="24" height="22" rx="3" fill="#e8b25c"/><path d="M0 11v9M-7 20H7" stroke="#fff" stroke-width="2"/></g>
      <g id="wv" fill="none" stroke="#fff" stroke-width="2.5" opacity="0"><path d="M0 0" id="w1"/></g>
      <g id="shp"><path d="M40 172H250L226 206H66Z" fill="#8d2f1c"/><path d="M36 150H258L246 180H44Z" fill="#f4f5f2"/><path d="M36 150H258L254 160H38Z" fill="#c4cccc"/><path d="M80 112H170V150H70Z" fill="#fff"/><path d="M150 112H170V150H150Z" fill="#c4cccc"/><path d="M84 120H146V132H81Z" fill="#234552"/><path d="M120 112V70M108 84H132" stroke="#e6ecec" stroke-width="4"/><g id="onb"><path d="M184 128h12v22h-12z" fill="#ff8a1f"/><path d="M190 128v-14" stroke="#222" stroke-width="2"/></g></g>
      <path d="M0 176Q29 168 58 176T116 176 174 176 232 176 290 176 348 176 406 176 464 176V330H0Z" fill="url(#nse)" opacity=".9"/><path d="M20 200h50M150 220h70M300 205h60M380 240h50M60 262h60M240 280h80" stroke="#bfe0e2" stroke-width="2.5" opacity=".4"/>
      <g id="rft" transform="translate(385 170)"><path d="M-34 0C-30-42 30-42 34 0Z" fill="#ff7a1f"/><path d="M4-31C24-28 32-14 34 0H14Z" fill="#c4500a"/><path d="M-10 0c0-22 18-22 18 0z" fill="#3a1a08"/><rect x="-42" y="-3" width="84" height="15" rx="7.5" fill="#22282b"/><rect x="-42" y="-3" width="84" height="5" rx="2.5" fill="#5d686d"/></g>
      <path id="rope" fill="none" stroke="#f2e14c" stroke-width="2.5"/><g id="flt" visibility="hidden"><circle id="fg" r="26" fill="#fff" opacity="0" cy="-16"/><path d="M-8-14H8L5 14H-5Z" fill="#ff8a1f"/><path d="M-7-14a7 9 0 0 1 14 0z" fill="#e8f0f5"/><path d="M0-22V-46" stroke="#111" stroke-width="2.5"/></g>
      <text id="dt" x="12" y="318" font-size="17" font-weight="700" fill="#fff" font-family="Barlow Condensed,Arial"></text></svg>
      <ol class="chain" data-part="chain">${CHAIN.map(x => `<li>${x}</li>`).join('')}</ol></div></div>
    <p class="note" aria-live="polite"></p>
    <div class="act"><button data-a="look">בדיקה חזותית</button><button data-a="rel"></button><button data-a="lr">קשור לרפסודה</button><button data-a="ls">קשור למעקה הספינה</button><button data-a="wat"></button><button data-a="rep">דווח ל-RCC</button><label>עומק הספינה <input type="range" id="dp" min="0" max="6" step=".1" value="0" aria-label="עומק השקיעה במטרים"><output id="dv" dir="ltr">0 m</output></label></div></div>`);
    host.append(root); const q = i => $('#' + i, root);
    const say = t => s.msg = t;
    function act(a) {
      if (a === 'look') { s.checked = true; say('סוללה בתוקף עד 08/2030, HRU עד 05/28, האנטנה והרצועה תקינות, ה-MMSI על התווית תואם לספינה.'); }
      if (a === 'rel') { if (s.mounted) { s.mounted = false; say('המשואה מחוץ לתושבת. מעכשיו מגע במים יפעיל אותה.'); } else if (!s.water) { s.mounted = true; say('המשואה חזרה לתושבת. חיישן המים מנוטרל.'); } }
      if (a === 'lr' || a === 'ls') { if (s.mounted) say('קודם שחרר את המשואה מהתושבת.'); else { s.line = a === 'lr' ? 'raft' : 'ship'; say(a === 'lr' ? 'הרצועה קשורה לרפסודה. המשואה תישאר לידך.' : 'הרצועה קשורה לספינה. אם הספינה תטבע, המשואה תרד איתה.'); } }
      if (a === 'wat') { if (s.mounted) say('המשואה עדיין בתושבת.'); else { s.water = !s.water; if (s.water && s.sw === 'off') { start(); say('חיישן המים הפעיל את המשואה.'); } else if (!s.water && s.sw === 'off') { s.act = false; say('המשואה יצאה מהמים. בלי מתג ON השידור נפסק.'); } } }
      if (a === 'on') { if (!s.armed) { s.armed = true; say('שברת את החותם. לחץ שוב על המתג כדי להפעיל.'); } else { s.sw = s.sw === 'on' ? 'off' : 'on'; if (s.sw === 'on') { start(); say('המשואה משדרת. לא מכבים אותה עד שההצלה מגיעה.'); } else { s.act = s.water; if (!s.water) say('המשואה כבויה.'); } } }
      if (a === 'test') { if (s.act) return say('המשואה כבר משדרת, אין מה לבדוק עכשיו.'); s.test = 0; s.testDone = false; say('בדיקה עצמית: משדר, סוללה ונורה. לא נשלחת אתרעת מצוקה.'); }
      if (a === 'rep') { s.reported = true; say(s.act ? 'דיווחת ל-RCC, אבל המשואה עדיין משדרת.' : 'RCC: "קיבלנו. שם הספינה, MMSI וה-Hex ID נרשמו. מבטלים את האזעקה."'); }
      snd.click();
    }
    const start = () => { if (!s.act) { s.act = true; s.t = 0; s.reported = false; snd.beep(900, 300); } };
    root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { act(a); draw(); } });
    root.addEventListener('keydown', e => { const a = e.target.closest?.('[role=button]')?.dataset.a; if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(a); draw(); } });
    q('dp').oninput = e => { s.depth = +e.target.value; draw(); };
    let tm = 0;
    function draw() {
      if (s.depth >= 2.5 && s.mounted) { s.mounted = false; s.auto = true; s.water = true; start(); say('בעומק 2.5 מטר לחץ המים הפעיל את ה-HRU, הלהב חתך את הבורג, המשואה צפה והופעלה לבד.'); snd.beep(200, 200); }
      if (s.depth > 4 && s.line === 'ship') { s.lost = true; s.act = false; say('הרצועה קשורה לספינה: המשואה נגררה למעמקים ואין קליטה.'); }
      if (s.lost && s.line === 'raft') s.lost = false;
      const fl = s.act && (tm % 2.6 < .16 || (s.test !== null && tm % .6 < .2)), tf = s.test !== null && tm % .5 < .2;
      q('glow').setAttribute('opacity', fl || tf ? .55 : 0); q('lamp').setAttribute('opacity', fl || tf ? 1 : .35); q('led').setAttribute('fill', s.testDone ? '#36d67a' : s.act && tm % 1 < .5 ? '#ff3a28' : '#511');
      q('strap').setAttribute('visibility', s.mounted ? 'visible' : 'hidden'); q('brk').setAttribute('opacity', s.mounted ? 1 : .25); q('seal').setAttribute('visibility', s.armed ? 'hidden' : 'visible'); q('sl').setAttribute('x', s.sw === 'on' ? 156 : 108); q('slt').setAttribute('x', s.sw === 'on' ? 146 : 184); q('slt').textContent = s.sw === 'on' ? '▸ ON' : 'ON ▸';
      q('ln').setAttribute('d', s.line === 'none' ? 'M112 494c10 14 66 14 76 0' : 'M188 490C230 500 240 530 296 548');
      const sink = s.depth * 26; q('shp').setAttribute('transform', `translate(0 ${sink}) rotate(${s.depth * 3} 140 170)`); q('dt').textContent = s.depth ? `DEPTH ${s.depth.toFixed(1)} m` : ''; q('dv').textContent = s.depth.toFixed(1) + ' m';
      q('onb').setAttribute('visibility', s.mounted ? 'visible' : 'hidden');
      const bob = Math.sin(tm * 1.8) * 3, held = !s.mounted && !s.water, fx = held ? 210 : s.line === 'raft' ? 318 : 285, fy = s.lost ? 176 + sink : held ? 132 + sink : 172 + bob; q('rft').setAttribute('transform', `translate(392 ${170 - bob}) rotate(${bob * .8})`);
      q('flt').setAttribute('visibility', s.mounted ? 'hidden' : 'visible'); q('flt').setAttribute('transform', `translate(${fx} ${fy})`); q('fg').setAttribute('opacity', fl ? .8 : 0);
      q('rope').setAttribute('d', s.line === 'raft' ? `M${fx + 4} ${fy + 8}Q${(fx + 355) / 2} ${fy + 26} 352 ${172 - bob}` : s.line === 'ship' ? `M${fx} ${fy + 8}Q250 ${fy + 24} 236 ${158 + sink}` : '');
      const ph = tm % 2 / 2; q('wv').setAttribute('opacity', s.act ? 1 - ph * .6 : 0); if (s.act) { const d = []; for (let k = 0; k < 3; k++) { const f = (ph + k / 3) % 1, x = fx + (300 - fx) * f, y = fy - 46 + (50 - fy + 46) * f; d.push(`M${x - 14} ${y + 5}Q${x} ${y - 9} ${x + 14} ${y + 5}`); } q('w1').setAttribute('d', d.join('')); }
      const n = s.act ? Math.min(6, 1 + Math.floor(s.t / 2.2)) : 0; $$('.chain li', root).forEach((l, i) => l.classList.toggle('on', i < n));
      $('[data-a=rel]', root).textContent = s.mounted ? 'שחרר מהתושבת' : 'החזר לתושבת'; $('[data-a=wat]', root).textContent = s.water ? 'הוצא מהמים' : 'הטל למים'; $('[data-a=lr]', root).classList.toggle('on', s.line === 'raft'); $('[data-a=ls]', root).classList.toggle('on', s.line === 'ship'); $('.note', root).textContent = s.msg;
    }
    draw();
    return { s, act, start, tick(dt) { tm += dt; if (s.act) s.t += dt; if (s.test !== null && (s.test += dt) > 2.5) { s.test = null; s.testDone = true; say('הבדיקה עברה: האור נדלק. אין אות קולי. רשום ביומן.'); } draw(); } };
  }

  DEV.push({
    id: 'epirb', name: 'EPIRB', short: 'משואת מצוקה לוויינית', title: 'EPIRB: משואת מצוקה לוויינית',
    intro: 'ההתרעה המשנית במצוקה: פועלת לבד, בלי מעורבות איש צוות, גם אם הספינה כבר טבעה. כאן תבדוק אותה, תפעיל אותה ידנית, תטביע ספינה ותטפל באזעקת שווא.',
    art: `<svg viewBox="0 0 130 100"><path d="M65 30V2" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M50 34c0-20 30-20 30 0z" fill="#dfe9ee"/><path d="M56 30c2-8 8-9 10-9" stroke="#fff" stroke-width="3" fill="none"/><path d="M44 34H86V46H44Z" fill="#23282a"/><path d="M44 46H86L82 92Q82 97 76 97H54Q48 97 48 92Z" fill="#f58a1c"/><path d="M74 46H86L82 92Q82 97 76 97H70Z" fill="#b84a00"/><path d="M51 50 54 90" stroke="#ffd9a0" stroke-width="3"/><rect x="54" y="66" width="20" height="20" fill="#f8f7ef"/><rect x="54" y="53" width="22" height="8" rx="2" fill="#1a1d1f"/><rect x="55" y="54" width="9" height="6" fill="#d8341f"/></svg>`,
    create,
    parts: {
      ant: ['אנטנה', 'חייבת להיות אנכית ומעל המים. לא מחזיקים את המשואה בתוך הרפסודה מתחת לגג אם אפשר להשאיר אותה בחוץ, צפה וקשורה.'],
      strobe: ['נצנץ ונורית מצב', 'הבזקים לבנים לאיתור בלילה, 20 עד 30 בדקה. הנורית מראה אם המשואה משדרת ואם הבדיקה עברה.'],
      switch: ['מתג הפעלה', 'מוגן בחותם שנשבר, כדי למנוע הפעלה בטעות. אחרי ההפעלה המשואה משדרת לפחות 48 שעות. לא מכבים אותה "כדי לחסוך סוללה".'],
      test: ['לחצן TEST', 'מעבירים למצב בדיקה ורואים אור. <b>לא נשמע אות קולי</b>. פעם בחודש, עם רישום ביומן. לא בודקים בעזרת <bdi>ON</bdi>.'],
      label: ['תווית', '<bdi>MMSI</bdi>, תוקף הסוללה ו-<bdi>HEX ID</bdi>: 16 ספרות ואותיות (0-9, A-F) שנושאות את פרטי המשואה אל הלוויין. משואה לא רשומה: מוקד ההצלה לא יודע את מי הוא מחפש ולמי להתקשר.'],
      line: ['רצועה', 'קושרים אותה לאסדת ההצלה. <b>לעולם לא לספינה</b>, כי המשואה תיגרר איתה למטה.'],
      hru: ['משחרר הידרוסטטי', 'מנתק את המשואה מכלי השיט כשהוא טובע מהר, והיא צפה (<bdi>Float Free</bdi>). בעומק של כ-1.5 עד 4 מטרים לחץ המים מפעיל להב שמשחרר את המשואה. מחליפים כל שנתיים בדרך כלל. בדוק את התאריך.'],
      chain: ['שרשרת ההזעקה', 'מה קורה מרגע השידור ועד שהכוחות מגיעים. בסימולטור הזמן מקוצר. בפועל ההתרעה מגיעה בדרך כלל תוך דקות.']
    },
    learn: [
      ['מה זה', '<p><bdi>Emergency Position Indicating Radio Beacon</bdi>. במצוקה, <bdi>DSC/VHF</bdi> הם ה<b>התרעה הראשונית</b> והמשואה היא ה<b>התרעה המשנית</b>: הפעלה אוטומטית בלי איש צוות.</p><ul><li><bdi>406 MHz</bdi>: שידור ללוויינים.</li><li><bdi>121.5 MHz</bdi>: ביות של מטוסים ומסוקי חילוץ.</li></ul><p>הסוללה מספיקה ל-48 שעות עבודה.</p>'],
      ['EPIRB מול GPIRB', '<ul><li><bdi>EPIRB</bdi> בלי <bdi>GPS</bdi>: המיקום נקבע במדידת היסט דופלר, בדיוק של כ-5 ק"מ.</li><li><bdi>GPIRB</bdi> עם <bdi>GPS</bdi>: המיקום והזמן משודרים עם האתרעה.</li><li>משואות חדשות כוללות גם <bdi>AIS</bdi>, עם <bdi>MMSI</bdi> שמתחיל ב-<bdi>974</bdi>.</li></ul>'],
      ['שלושה דורות של לוויינים', '<ul><li><b>LEOSAR</b>, דור א׳: 5 לוויינים במסלול קוטבי, גובה 800 עד 1000 ק"מ, 7 ק"מ לשנייה, רוחב כיסוי כ-6000 ק"מ. גילוי עד <b>90 דקות</b>.</li><li><b>GEOSAR</b>, דור ב׳: 4 לוויינים נייחים, גובה 36,000 ק"מ, כיסוי בין 70 צפון ל-70 דרום. מתקבל <b>מיד</b>, אבל בלי <bdi>GPS</bdi> במשואה ידוע רק הזיהוי, לא המיקום.</li><li><b>MEOSAR</b>, דור ג׳: גובה 19,000 עד 24,000 ק"מ, על לווייני <bdi>GPS, GLONASS, GALILEO</bdi>. מחשב מיקום גם בלי <bdi>GPS</bdi> במכשיר, ושולח <b>פידבק</b> שהאות נקלט.</li></ul>'],
      ['השרשרת', '<p dir="ltr">EPIRB → Satellite → LUT → MCC → RCC → OSC</p><p>ה-<bdi>LUT</bdi> קובע את המיקום. ה-<bdi>MCC</bdi> מעביר ל-<bdi>RCC</bdi> האחראי על האזור. ה-<bdi>RCC</bdi> מפקח וממנה מפקד בשטח, <bdi>On Scene Commander</bdi>.</p>'],
      ['רישום', '<p>רושמים את המשואה ברשויות המדינה. בישראל: במשרד התקשורת, וה-<bdi>MMSI</bdi> של הכלי מקודד לתוכה. רושמים גם באתר <bdi>406registration.com</bdi>. מעבירים משואה לכלי אחר? חייבים <b>לצרוב מחדש</b> את הזיהוי.</p>'],
      ['בנטישה', '<ol><li>מפעילים ברגע שמתאפשר.</li><li>קושרים לאסדת ההצלה.</li><li>שמים במים, והיא מתחילה לשדר.</li><li>משאירים דולקת עד לחילוץ.</li></ol>'],
      ['אתרעת שווא', '<p>מכבים מיד ומודיעים לתחנת חוף קרובה בערוץ 16. היא מודיעה ל-<bdi>RCC</bdi>.</p><pre>HAIFARADIO THIS IS YAEL 4XVA MMSI 428000521\nPOSITION ...\nCANCEL MY EPIRB FALSE ALERT\nFROM DECEMBER TWO TIME ONE NINE ZERO FIVE\nMASTER YAEL 4XVA 428000521 ...\nOVER</pre>'],
      ['בדיקת המשואה', '<ul><li>שלמות פיזית.</li><li>מצב בדיקה: נדלק אור, לא נשמע אות קולי.</li><li>תוקף הסוללה.</li><li>תוקף המשחרר ההידרוסטטי.</li></ul>']
    ],
    missions: [
      { t: 'בדיקה חודשית', brief: 'בצע בדיקה חודשית למשואה בלי לשדר קריאת מצוקה.', end: 'בדיקה שלא נרשמה ביומן כאילו לא נעשתה.',
        steps: [{ t: 'בצע בדיקה חזותית: תאריכים, אנטנה, רצועה', ok: s => s.s.checked, hint: 'הלחצן "בדיקה חזותית".' }, { t: 'העבר למצב בדיקה והמתן לאור', ok: s => s.s.testDone, hint: 'הלחצן הכחול TEST על המשואה.' }, { t: 'מתי צריך להחליף את הסוללה?', ask: ['לפי תאריך התפוגה על התווית, או אחרי הפעלה', 'רק כשהבדיקה נכשלת', 'כל חודש', 'אין צורך, היא נטענת'], hint: 'הסתכל על התווית.' }] },
      { t: 'נטישת ספינה', brief: 'הספינה עולה באש ואתם עוברים לרפסודה. הפעל את המשואה ידנית ופרוס אותה נכון.', end: 'המשואה צפה ליד הרפסודה, האנטנה למעלה, והאות מגיע ללוויין.',
        steps: [{ t: 'שחרר את המשואה מהתושבת', ok: s => !s.s.mounted, hint: '"שחרר מהתושבת".' }, { t: 'שבור את החותם והעבר ל-ON', ok: s => s.s.sw === 'on', hint: 'שתי לחיצות על המתג האדום שעל המשואה.' }, { t: 'קשור את הרצועה למקום הנכון', ok: s => s.s.line === 'raft', hint: 'לא לספינה.' }, { t: 'הטל למים והמתן שה-RCC יקבל את האתרעה', ok: s => s.s.water && s.s.act && s.s.t > 9.5 && s.s.line === 'raft', hint: '"הטל למים", ואז עקוב אחרי השרשרת.' }, { t: 'אחרי שעה הרפסודה שקטה ואין איש באופק. מה עושים עם המשואה?', ask: ['משאירים דולקת', 'מכבים לחסוך סוללה', 'מפעילים 10 דקות בכל שעה', 'מכניסים לתיק היבש'], hint: 'הסוללה מתוכננת ל-48 שעות לפחות.' }] },
      { t: 'טביעה פתאומית', brief: 'הספינה טובעת ואין מי שיגיע למשואה. הטבע אותה בעזרת מחוון העומק וראה מה קורה.', noExam: true, end: 'לכן אסור לצבוע, לקשור או לחסום תושבת אוטומטית.',
        steps: [{ t: 'הגדל את העומק עד שה-HRU משתחרר', ok: s => s.s.auto, hint: 'גרור את המחוון "עומק הספינה".' }, { t: 'מה הפעיל את השחרור?', ask: ['לחץ המים', 'מגע במים בלבד', 'אות מהלוויין', 'טיימר'], hint: 'הידרוסטטי = לחץ נוזל.' }, { t: 'המתן עד שה-RCC מקבל את ההתרעה', ok: s => s.s.t > 9.5, hint: 'השרשרת מתחת לזירה.' }] },
      { t: 'אזעקת שווא', brief: 'בזמן ניקיון מישהו הפעיל את המשואה. אין מצוקה. טפל בזה כמו שצריך.', setup(s) { s.s.armed = true; s.s.sw = 'on'; s.start(); s.s.msg = 'המשואה משדרת!'; }, end: 'כיבוי ואז דיווח. בלי הדיווח ימשיכו לחפש אתכם.',
        steps: [{ t: 'כבה את המשואה', ok: s => !s.s.act, hint: 'לחיצה על המתג.' }, { t: 'דווח לתחנת חוף או ל-RCC', ok: s => !s.s.act && s.s.reported, hint: 'הלחצן "דווח ל-RCC".' }, { t: 'מה הנוסח הנכון?', ask: ['CANCEL MY EPIRB FALSE ALERT, עם תאריך ושעה', 'SEELONCE FEENEE', 'MAYDAY RELAY', 'CANCEL MY PANPAN'], hint: 'מזדהים, מוסרים מיקום ומבטלים.' }] }
    ],
    quiz: [
      ['באיזה תדר משדרת EPIRB ללוויינים?', ['406 MHz', '121.5 MHz', '156.8 MHz', '9 GHz'], '121.5 MHz משמש להתבייתות מקרוב בלבד.'],
      ['למה קושרים את רצועת המשואה?', ['לרפסודה או לאדם', 'למעקה הספינה', 'לעוגן', 'לתושבת'], 'קשירה לספינה תגרור את המשואה למעמקים.'],
      ['EPIRB של COSPAS-SARSAT הופעלה בטעות. מה עושים?', ['מכבים ומודיעים לתחנת חוף או ל-RCC קרובים בערוץ 16', 'מכבים ושותקים', 'ממתינים שיתקשרו', 'זורקים לים'], 'תחנת החוף מעבירה את הביטול ל-RCC.'],
      ['כמה זמן לפחות משדרת EPIRB אחרי הפעלה?', ['48 שעות', '8 שעות', '96 שעות', 'שעה'], 'לכן אין סיבה לכבות כדי לחסוך.'],
      ['מתי בערך משתחרר ה-HRU?', ['בעומק 1.5 עד 4 מטר', 'במגע ראשון במים', 'בעומק 20 מטר', 'אחרי 48 שעות'], 'לחץ המים מפעיל את הלהב.'],
      ['למה חשוב לרשום את המשואה?', ['כדי שה-RCC ידע איזו ספינה במצוקה ולמי להתקשר', 'כדי שהסוללה תפעל', 'כדי שה-GPS יקלוט', 'כדי שתופיע במכ"ם'], 'הקוד המשודר מקושר לפרטי הרישום.'],
      ['איך בודקים EPIRB?', ['בלחצן TEST בלבד, פעם בחודש', 'מעבירים ל-ON לדקה', 'מטבילים במים', 'מפרקים את הסוללה'], 'נדלק אור, ולא נשמע אות קולי. ON ומגע במים משדרים אתרעה אמיתית.'],
      ['מה תפקיד 121.5 MHz?', ['התבייתות של כוחות ההצלה מקרוב', 'שידור ללוויין', 'שיחה קולית', 'קבלת מזג אוויר'], 'תדר של השירות האווירי, שמשמש מטוסים לביות.'],
      ['מי קובע את מיקום ה-EPIRB במערכת COSPAS-SARSAT?', ['תחנת ה-LUT שקולטת את תשדורת הלוויין', 'ה-MCC', 'הלוויין עצמו', 'ה-RCC'], 'ה-LUT מחשב לפי היסט דופלר.'],
      ['איזו מערכת לוויינים יכולה לשלוח פידבק למשואה?', ['MEOSAR', 'LEOSAR', 'GEOSAR', 'אף אחת'], 'דור ג׳. המשואה מציגה שהאות נקלט.'],
      ['כמה זמן עלול לקחת גילוי במערכת LEOSAR?', ['עד 90 דקות', 'מיד', 'עד 24 שעות', 'עד 5 דקות'], 'זמן ההקפה של לוויין במסלול קוטבי.'],
      ['מה הגובה של לווייני GEOSAR?', ['36,000 ק"מ', '800-1000 ק"מ', '20,200 ק"מ', '7 ק"מ'], 'נייחים מעל קו המשווה.'],
      ['במה תלויה העברת EPIRB מכלי שיט אחד לאחר?', ['בצריבה מחדש של הזיהוי', 'בהחלפת הסוללה', 'בבדיקת אטימות', 'אסור להעביר בשום תנאי'], 'הזיהוי המשודר חייב להתאים לכלי שבו היא מוצבת.'],
      ['מהי ה"התרעה הראשונית" במצוקה?', ['DSC', 'EPIRB', 'SART', 'NAVTEX'], 'ה-EPIRB היא התרעה משנית.'],
      ['איזה מתקן יצוף, יידלק וישדר לבד בטביעה?', ['EPIRB', 'SART', 'DSC', 'NAVTEX'], 'בזכות המשחרר ההידרוסטטי.'],
      ['MMSI של EPIRB עם AIS מתחיל ב:', ['974', '970', '972', '428'], '970 ל-AIS-SART, ‏972 למשואה אישית.'],
      ['היכן מתקינים תושבת אוטומטית?', ['במקום פתוח שממנו המשואה יכולה לצוף', 'בתוך תא ההגה', 'מתחת לסיפון', 'בארון נעול'], 'גג, חבל או ציוד מעליה עלולים ללכוד אותה.'],
      ['מה דיוק המיקום של EPIRB בלי GPS במערכת LEOSAR?', ['כ-5 ק"מ', 'כ-100 מטר', 'כ-50 ק"מ', 'סנטימטרים'], 'המיקום מחושב מהיסט דופלר. עם GPS המיקום משודר ומדויק.']
    ]
  });
}
