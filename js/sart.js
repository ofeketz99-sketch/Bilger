/* Search and rescue transponder on a liferaft, seen on the rescue ship's X-band radar (or as an AIS symbol). */
{
  const S = 420, R = 190;
  function create(host) {
    const arc = d => d >= 5 ? 3 : d >= 1 ? 3 + (5 - d) * 6 : 180;
    const s = { pin: true, sw: 'off', type: 'radar', mount: 'floor', refl: false, dist: 9, rng: 12, band: 'X', tested: false, t: 0 };
    const root = el(`<div><div class="beacon">
    <svg viewBox="0 0 300 560" role="group" aria-label="משדר SART"><defs><linearGradient id="sb" x1="0" x2="1"><stop offset="0" stop-color="#a83b00"/><stop offset=".25" stop-color="#ff8b26"/><stop offset=".42" stop-color="#ffab48"/><stop offset=".78" stop-color="#e05f00"/><stop offset="1" stop-color="#7d2f00"/></linearGradient><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="#b9c1c1"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#8f9a9a"/></linearGradient><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#14181a"/><stop offset=".3" stop-color="#5a6468"/><stop offset="1" stop-color="#0c0e0f"/></linearGradient></defs>
      <ellipse cx="150" cy="540" rx="80" ry="10" fill="#0007"/><g data-part="pole"><rect x="138" y="420" width="24" height="122" rx="4" fill="url(#sw)"/><path d="M138 470h24M138 506h24" stroke="#667" stroke-width="2"/></g>
      <g data-part="dome"><path d="M150 4c9 0 13 6 15 16l12 60c14 4 24 14 26 30l3 90H94l3-90c2-16 12-26 26-30l12-60c2-10 6-16 15-16z" fill="url(#sb)"/><path d="M144 14l-13 74c-14 4-22 14-23 28l-3 74" stroke="#ffd9a0" stroke-width="5" fill="none" opacity=".8"/><path d="M123 80h54v7h-54z" fill="#0003"/><path d="M94 188h112v12H94z" fill="#0003"/></g>
      <path d="M88 200h124v26H88z" fill="url(#sg)"/><path d="M92 226h116v132H92z" fill="url(#sb)"/><g data-part="led"><circle cx="150" cy="248" r="10" fill="#111"/><circle id="led" cx="150" cy="248" r="7" fill="#411"/><circle id="lg" cx="150" cy="248" r="24" fill="#ff5a3a" opacity="0"/></g>
      <g font-family="Barlow Condensed,Arial" font-weight="700" fill="#fff"><text x="150" y="288" text-anchor="middle" font-size="24" id="ty">SART 9 GHz</text><text x="150" y="308" text-anchor="middle" font-size="14">BATT EXP 03/2029</text></g>
      <g data-part="ring" data-a="ring" role="button" tabindex="0" aria-label="טבעת הפעלה"><rect x="82" y="318" width="136" height="60" rx="9" fill="url(#sg)"/>${Array.from({ length: 15 }, (_, i) => `<path d="M${88 + i * 9} 322v52" stroke="#0008" stroke-width="3"/>`).join('')}<path d="M150 308l-9 12h18z" fill="#fff"/><rect x="112" y="332" width="76" height="32" rx="4" fill="#0b0d0e"/><text id="rt" x="150" y="355" text-anchor="middle" font-size="22" font-weight="700" fill="#ffd24a" font-family="Barlow Condensed,Arial"></text></g>
      <path d="M96 378h108l-10 46h-88z" fill="url(#sb)"/><path d="M196 400c50 0 60 40 40 90" stroke="#f2e14c" stroke-width="6" fill="none"/><g id="pin" data-part="pin" data-a="pin" role="button" tabindex="0" aria-label="פין ביטחון"><path d="M206 348H252" stroke="#e8eded" stroke-width="8"/><path d="M206 348H252" stroke="#7d8989" stroke-width="2"/><circle cx="268" cy="348" r="18" fill="none" stroke="#dfe6e6" stroke-width="7"/><path d="M268 366l8 34h-26z" fill="#d8341f"/></g></svg>
    <div><div class="glass ppi" data-part="scope"><canvas role="img" aria-label="מסך המכ&quot;ם של ספינת ההצלה"></canvas></div>
      <svg class="scene" style="margin-top:14px" viewBox="0 0 460 170" role="img" aria-label="הרפסודה וספינת ההצלה"><rect width="460" height="110" fill="#e9b48e"/><rect width="460" height="60" fill="#7fb0b5" opacity=".55"/><g id="rs"><path d="M-60 0H50L36 18H-50Z" fill="#c93a08"/><path d="M-46-20H4V0H-46Z" fill="#fff"/><path d="M-10-20H4V0H-10Z" fill="#c4cccc"/><path d="M-30-20V-42M-42-40H-18" stroke="#333" stroke-width="4"/></g><path d="M0 108Q29 102 58 108T116 108 174 108 232 108 290 108 348 108 406 108 464 108V170H0Z" fill="#1d5b65"/>
        <g transform="translate(395 106)"><g id="po"><path d="M-14-10V-62" stroke="#dfe6e6" stroke-width="4" id="pl"/><rect id="su" x="-20" width="12" height="24" rx="4" fill="#ff8a1f" stroke="#fff"/></g><g id="rf"><path d="M24-26V-56" stroke="#dfe6e6" stroke-width="3"/><path d="M24-78l13 13-13 13-13-13z" fill="#c8d2d4" stroke="#59656a"/><path d="M24-78v26M11-65h26" stroke="#59656a"/></g><path d="M-38 0C-34-46 34-46 38 0Z" fill="#ff7a1f"/><path d="M6-34C28-30 36-14 38 0H16Z" fill="#c4500a"/><path d="M-28 0c0-26 22-26 22 0z" fill="#3a1a08"/><rect x="-46" y="-3" width="92" height="16" rx="8" fill="#22282b"/><rect x="-46" y="-3" width="92" height="5" rx="2.5" fill="#5d686d"/></g></svg></div></div>
    <p class="note" aria-live="polite"></p>
    <div class="act"><button data-a="type"></button><button data-a="mount"></button><button data-a="refl"></button><button data-a="band"></button><button data-a="rng"></button><label>מרחק ספינת ההצלה <input type="range" id="ds" min=".2" max="11" step=".1" value="9" aria-label="מרחק במיילים"><output id="dv" dir="ltr"></output></label></div></div>`);
    host.append(root); const q = i => $('#' + i, root), c = scr($('canvas', root), S, S);
    const MN = { floor: 'על רצפת הרפסודה', pole: 'על מוט, מטר מעל המים' };
    const maxR = () => (s.mount === 'pole' ? 7 : 2.2) * (s.refl ? .45 : 1);
    const heard = () => s.sw === 'on' && (s.type === 'ais' ? s.dist < (s.mount === 'pole' ? 8 : 3) : s.band === 'X' && s.dist <= maxR());
    let ang = 0, seen = 0;
    function act(a) {
      if (a === 'pin') s.pin = false;
      if (a === 'ring' && s.pin && s.sw === 'test') { s.sw = 'off'; s.t = 0; s.stuck = true; }
      else if (a === 'ring') { s.stuck = false; s.sw = { off: 'test', test: 'on', on: 'off' }[s.sw]; s.t = 0; }
      if (a === 'type') { s.type = s.type === 'radar' ? 'ais' : 'radar'; }
      if (a === 'mount') s.mount = s.mount === 'pole' ? 'floor' : 'pole'; if (a === 'refl') s.refl = !s.refl; if (a === 'band') s.band = s.band === 'X' ? 'S' : 'X'; if (a === 'rng') s.rng = { 12: 6, 6: 3, 3: 12 }[s.rng]; snd.click();
    }
    root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { act(a); draw(); } });
    root.addEventListener('keydown', e => { if (e.target.closest?.('[role=button]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(e.target.closest('[role=button]').dataset.a); draw(); } });
    q('ds').oninput = e => { s.dist = +e.target.value; draw(); };
    function draw() {
      const h = heard(), M = S / 2, B = 40; c.fillStyle = '#02070c'; c.fillRect(0, 0, S, S); c.beginPath(); c.arc(M, M, R, 0, 7); c.fillStyle = '#010a04'; c.fill();
      c.strokeStyle = '#1fa84a'; c.lineWidth = 1; for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(M, M, R * i / 4, 0, 7); c.stroke(); }
      c.save(); c.beginPath(); c.arc(M, M, R, 0, 7); c.clip(); const px = R / s.rng, a0 = (B - 90) * RAD;
      if (h && s.type === 'radar') {
        const hw = arc(s.dist); c.strokeStyle = '#35f552'; c.lineWidth = 6;
        for (let i = 0; i < 12; i++) { const r = (s.dist + i * .64) * px; if (r > R + 5) break; c.globalAlpha = 1 - i * .035; c.beginPath(); c.arc(M, M, r, a0 - hw * RAD, a0 + hw * RAD); c.stroke(); } c.globalAlpha = 1;
      }
      if (h && s.type === 'ais') { const x = M + s.dist * px * Math.cos(a0), y = M + s.dist * px * Math.sin(a0); c.strokeStyle = '#ff4a3a'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 13, 0, 7); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke(); txt(c, 'AIS-SART 970121077', clamp(x, 90, S - 90), y + 34, 19, '#ff8a7c', 'center'); }
      c.strokeStyle = '#2fe04a'; c.lineWidth = 2; c.beginPath(); c.moveTo(M, M); c.lineTo(M + R * Math.cos(ang), M + R * Math.sin(ang)); c.stroke(); c.restore();
      txt(c, s.rng + ' NM', 14, 28, 22, '#9cc7d1'); txt(c, s.band + '-BAND', S - 14, 28, 22, '#9cc7d1', 'right'); txt(c, 'RESCUE SHIP', M, S - 6, 17, '#9cc7d1', 'center');
      const on = s.sw !== 'off', blink = s.sw === 'test' ? s.t % .3 < .15 : h ? s.t % .5 < .25 : s.t % 4 < .3; q('led').setAttribute('fill', on && blink ? '#ff5a3a' : '#411'); q('lg').setAttribute('opacity', on && blink ? .55 : 0);
      q('rt').textContent = s.sw.toUpperCase(); q('pin').setAttribute('visibility', s.pin ? 'visible' : 'hidden'); q('ty').textContent = s.type === 'radar' ? 'SART 9 GHz' : 'AIS-SART'; q('dv').textContent = s.dist.toFixed(1) + ' NM';
      const y = s.mount === 'pole' ? -86 : -28; q('su').setAttribute('y', y); q('pl').setAttribute('visibility', s.mount === 'pole' ? 'visible' : 'hidden'); q('rf').setAttribute('visibility', s.refl ? 'visible' : 'hidden'); const k = 1 - s.dist / 14; q('rs').setAttribute('transform', `translate(${40 + (1 - s.dist / 11) * 220} 106) scale(${.25 + k * .75})`);
      $('[data-a=type]', root).textContent = s.type === 'radar' ? 'סוג: SART מכ"ם' : 'סוג: AIS-SART'; $('[data-a=mount]', root).textContent = 'מיקום: ' + MN[s.mount]; $('[data-a=refl]', root).textContent = s.refl ? 'הורד מחזיר מכ"ם' : 'הרם מחזיר מכ"ם'; $('[data-a=refl]', root).classList.toggle('on', s.refl); $('[data-a=band]', root).textContent = `מכ"ם הספינה: ${s.band}-band`; $('[data-a=rng]', root).textContent = `טווח מסך: ${s.rng} מייל`;
      $('.note', root).textContent = s.stuck ? 'פין הביטחון נועל את הטבעת: אפשר רק TEST. שלוף אותו כדי להפעיל.' : s.sw === 'off' ? 'המשדר כבוי.' : s.sw === 'test' ? 'בדיקה. ברגע שרואים אור ושומעים צליל, מכבים. השארה ארוכה תפעיל את המשדר.' : h ? (s.type === 'radar' ? 'מכ"ם מפעיל את המשדר: הנורית מהבהבת מהר ונשמע צפצוף. מישהו קרוב!' : 'המשדר נקלט ב-AIS של ספינת ההצלה.') : s.type === 'radar' && s.band === 'S' ? 'מכ"ם S-band לא מפעיל SART.' : 'המתנה. המשדר פעיל, אבל ספינת ההצלה עדיין לא קולטת אותו.';
    }
    draw();
    return { s, act, heard, setDist(d) { s.dist = d; q('ds').value = d; }, tick(dt) { s.t += dt; ang = (ang + dt * 2.5) % (Math.PI * 2); if (s.sw === 'test' && s.t > 1.5) s.tested = true; if (heard() && s.type === 'radar' && s.t - seen > 2.5) { seen = s.t; snd.beep(2600, 70); } if (s.t < seen) seen = 0; draw(); } };
  }

  DEV.push({
    id: 'sart', name: 'SART', short: 'משיב מכ"ם לאיתור', title: 'SART: משיב מכ"ם לחיפוש והצלה',
    intro: 'מצייר על מכ"ם ספינת ההצלה שורה של 12 נקודות שמובילה אליך. כאן תפרוס אותו על הרפסודה ותראה מה רואה מי שמחפש אותך.',
    art: `<svg viewBox="0 0 130 100"><defs><linearGradient id="sao" x1="0" x2="1"><stop offset="0" stop-color="#ffab5c"/><stop offset=".45" stop-color="#f0641a"/><stop offset="1" stop-color="#9c3406"/></linearGradient></defs><path d="M52 3c4 0 5 4 6 8l5 21c6 2 9 6 10 12v52H31V44c1-6 4-10 10-12l5-21c1-4 2-8 6-8z" fill="url(#sao)"/><path d="M31 58h42v9H31z" fill="#1b1f21"/><path d="M36 74h32v14H36z" fill="#fff"/><path d="M40 79h24M40 84h16" stroke="#333" stroke-width="2"/><g fill="#ffd23a">${[0, 1, 2, 3, 4].map(i => `<circle cx="${80 + i * 9}" cy="${46 - i * 9}" r="3"/>`).join("")}</g></svg>`,
    create, demo(s) { s.s.pin = false; s.s.sw = 'on'; s.s.mount = 'pole'; s.setDist(4); },
    parts: {
      pin: ['פין ביטחון', 'שולפים אותו לפני ההפעלה. כל עוד הוא במקום, אי אפשר להפעיל בטעות.'],
      ring: ['טבעת הפעלה', 'שלושה מצבים: <bdi>OFF</bdi>, <bdi>TEST</bdi>, <bdi>ON</bdi>. במצב <bdi>ON</bdi> המשדר ממתין בשקט, ומשדר רק כשמכ"ם פוגע בו.'],
      led: ['נורית וצפצוף', 'הבהוב איטי: המתנה. הבהוב מהיר עם צפצוף: מכ"ם קרוב סורק אותך. זה הזמן לזיקוקים ולעשן.'],
      dome: ['כיפת האנטנה', 'האנטנה למעלה וחייבת לראות את האופק. לא מכסים אותה ולא מחזיקים אותה ביד מול הגוף.'],
      pole: ['מוט', 'מרים את האנטנה לפחות מטר מעל פני הים. הגובה קובע את הטווח: על רצפת הרפסודה הטווח יורד לכ-2 מייל.'],
      scope: ['המכ"ם של ספינת ההצלה', 'כך נראה האות. הנקודה הקרובה למרכז היא הרפסודה. מתחת ל-5 מייל הנקודות מתקשתות, ומתחת למייל אחד מתקבלים מעגלים.']
    },
    learn: [
      ['מה זה', '<p><bdi>Search And Rescue Transponder</bdi>. כשמכ"ם בתחום <bdi>9 GHz</bdi> (<bdi>X-band</bdi>) סורק אותו, הוא עונה ומופיע על הצג. כך הכלי המחפש מתביית על הספינה או על אסדת ההצלה. הוא לא מזעיק עזרה מרחוק: את זה עושים <bdi>DSC</bdi> ו-<bdi>EPIRB</bdi>.</p>'],
      ['הפעלה', '<ol><li>מוציאים מהמכל.</li><li>שולפים את פין הביטחון.</li><li>בודקים שהנורית האדומה דולקת.</li><li>בספינה: ממקמים גבוה ככל האפשר.</li><li>באסדת הצלה: מתקינים על גג האסדה.</li></ol>'],
      ['איך נראה על המסך', '<ul><li>יותר מ-5 מייל: <b>12 נקודות</b> בקו. האסדה בנקודה הקרובה למרכז.</li><li>בין 1 ל-5 מייל: הנקודות <b>מתקשתות</b>.</li><li>פחות ממייל: <b>מעגלים</b>.</li></ul>'],
      ['סוללה ותחזוקה', '<ul><li>סוללת ליתיום, מוחלפת כל 4 שנים.</li><li><b>96 שעות</b> בהמתנה, ועוד 8 שעות בשידור רצוף.</li><li>שירות כל שנתיים.</li><li>בדיקה חודשית: <bdi>TEST</bdi> לכמה שניות. שומעים צליל ורואים אור, ומכבים מיד.</li></ul><p>בשקופית אחת במצגת כתוב 100 שעות, ובשאלות המבחן התשובה היא 96. עונים 96.</p>'],
      ['ואם הוא נפל לים?', '<p>לא צריך לדווח. את ה-<bdi>SART</bdi> חייבים להפעיל ידנית, ולכן הוא לא ישדר לבד. בניגוד ל-<bdi>EPIRB</bdi>, שמופעלת במגע עם המים.</p>'],
      ['AIS-SART', '<p>מינואר 2010 מאושר כתחליף ל-<bdi>Radar-SART</bdi>. יש בו <bdi>GPS</bdi> פנימי והוא משדר 96 שעות.</p><ul><li>8 הודעות רצופות בכל דקה: 4 בערוץ <bdi>AIS-A</bdi> (<bdi>87B</bdi>) ו-4 ב-<bdi>AIS-B</bdi> (<bdi>88B</bdi>), במסגרת של 14 שניות. די שאחת תיקלט.</li><li>מזוהה ב-<bdi>MMSI</bdi>: ‏<bdi>970</bdi> ליאכטה, ‏<bdi>972</bdi> למשואה אישית, אחריהן קוד יצרן ומספר סידורי.</li><li>מופיע כצלב בתוך עיגול.</li><li>הטווח כמו <bdi>VHF</bdi>, לפי גובה האנטנה של הספינה המחפשת.</li></ul>'],
      ['כשאתה המחפש', '<p>טווח מכ"ם 6 עד 12 מייל ו-<bdi>STC</bdi> נמוך, כדי לא למחוק את הנקודות הקרובות. מאטים כשמופיעים מעגלים.</p>']
    ],
    missions: [
      { t: 'בדיקת תקינות', brief: 'בדוק שהמשדר עובד וכבה אותו מיד.', end: 'בודקים מול מכ"ם X-band של הספינה, לזמן קצר ובמקום שלא יבהיל אחרים.',
        steps: [{ t: 'העבר ל-TEST והמתן להבהוב', ok: s => s.s.tested, hint: 'לחיצה אחת על הטבעת השחורה.' }, { t: 'החזר ל-OFF', ok: s => s.s.sw === 'off', hint: 'לחיצה נוספת. הפין מונע מעבר ל-ON.' }] },
      { t: 'פריסה על רפסודה', brief: 'אתה באסדת ההצלה, הוצאת את ה-SART מהמכל, וספינת הצלה במרחק 5 מייל. גרום לה לראות אותך.', setup(s) { s.setDist(5); s.s.refl = true; }, end: 'הגובה הכפיל את הטווח ויותר. זה ההבדל בין להימצא לבין שיעברו לידך.',
        steps: [{ t: 'שלוף את פין הביטחון', ok: s => !s.s.pin, hint: 'הטבעת המתכתית עם הדגלון האדום, בצד המשדר.' }, { t: 'הפעל את המשדר וודא שהנורית האדומה דולקת', ok: s => s.s.sw === 'on', hint: 'שתי לחיצות על הטבעת השחורה.' }, { t: 'הרם אותו לגובה הנכון', ok: s => s.s.mount === 'pole', hint: 'לחיצה על "מיקום".' }, { t: 'הסר את מה שמפריע לאות', ok: s => !s.s.refl, hint: 'מחזיר המכ"ם.' }, { t: 'ודא שספינת ההצלה קולטת אותך', ok: s => s.heard(), hint: 'הנורית מהבהבת מהר. אם לא, בדוק שהמכ"ם שלה X-band.' }] },
      { t: 'ספינת ההצלה: להגיע לרפסודה', brief: 'אתה עכשיו בספינת ההצלה. מצא את ה-SART והתקרב אליו.', setup(s) { s.s.pin = false; s.s.sw = 'on'; s.s.mount = 'pole'; s.s.band = 'S'; s.setDist(6.2); }, end: 'כשרואים מעגלים, הרפסודה קרובה מאוד. מאטים ומציבים תצפיתנים.',
        steps: [{ t: 'המסך ריק. עבור לתחום המכ"ם הנכון', ok: s => s.s.band === 'X', hint: 'SART עונה רק ל-9 GHz.' }, { t: 'כמה נקודות יש בסדרה המלאה?', num: () => 12, tol: 0, hint: 'ספור אותן, או זכור: תמיד אותו מספר.' }, { t: 'איפה הרפסודה?', ask: ['בנקודה הקרובה למרכז המסך', 'בנקודה הרחוקה ביותר', 'באמצע השורה', 'במרכז המסך'], hint: 'ההשהיה במענה מוסיפה נקודות כלפי חוץ.' }, { t: 'התקרב עד שהנקודות הופכות לקשתות', ok: s => s.s.dist < 4, hint: 'גרור את מחוון המרחק מתחת ל-5 מייל.' }, { t: 'התקרב עד שמופיעים מעגלים שלמים', ok: s => s.s.dist < 1, hint: 'פחות ממייל אחד.' }] },
      { t: 'AIS-SART', brief: 'עבור למשדר מסוג AIS והשווה את התצוגה.', setup(s) { s.s.pin = false; s.setDist(5); s.s.mount = 'pole'; }, end: 'AIS-SART נותן מיקום ומספר זיהוי. SART מכ"ם נותן קו שמוביל אליך, בלי תלות ב-GPS.',
        steps: [{ t: 'החלף סוג ל-AIS-SART והפעל', ok: s => s.s.type === 'ais' && s.s.sw === 'on', hint: 'לחיצה על "סוג", ואז הטבעת עד ON.' }, { t: 'אילו שלוש ספרות פותחות את ה-MMSI?', num: () => 970, tol: 0, hint: 'קרא על המסך.' }, { t: 'עבור למכ"ם S-band. האם עדיין רואים אותו?', ok: s => s.s.band === 'S' && s.heard(), hint: 'לחיצה על "מכ"ם הספינה".' }] }
    ],
    quiz: [
      ['איך נראה SART על מסך מכ"ם ממרחק של יותר מ-5 מייל?', ['12 נקודות בקו', 'משולש אדום', 'מעגל אחד גדול', 'נקודה מהבהבת'], 'בין 1 ל-5 מייל הן מתקשתות, ומתחת למייל הן מעגלים.'],
      ['על המסך רואים מעגלים סביב המרכז. מה המשמעות?', ['ה-SART קרוב מאוד', 'ה-SART רחוק מאוד', 'המכ"ם התקלקל', 'יש גשם'], 'מאטים ומחפשים בעיניים.'],
      ['היכן ממקמים SART באסדת הצלה?', ['על גג האסדה, גבוה ככל האפשר', 'במים, קשור בחבל', 'על רצפת האסדה', 'המיקום לא משנה'], 'הגובה קובע את הטווח.'],
      ['ה-SART שברשותך נפל לים. מה עושים?', ['שום דבר, הוא לא יפעל בלי הפעלה ידנית', 'משדרים ביטול אתרעת שווא בערוץ 16', 'מתקשרים ל-RCC', 'מחפשים אותו עד שיימצא'], 'הוא חייב הפעלה ידנית, ולכן אין אתרעת שווא.'],
      ['מתי ה-SART משדר?', ['כשהופעל ידנית ומכ"ם X-BAND פועל בסביבה', 'ברגע שנזרק למים', 'כשמכ"ם S-BAND פועל בסביבה', 'כל דקה, בלי תנאי'], 'הוא משיב מכ"ם, לא משואה.'],
      ['מה שולפים לפני ההפעלה?', ['את פין הביטחון', 'את הסוללה', 'את האנטנה', 'את התווית'], 'מוציאים מהמכל, שולפים פין, בודקים נורית אדומה.'],
      ['כל כמה זמן מחליפים סוללת SART?', ['4 שנים', 'שנה', '10 שנים', 'חודש'], 'סוללת ליתיום.'],
      ['לפי אילו עקרונות מתפשטים גלי ה-SART?', ['גל מרחבי', 'גל קרקע', 'גל רקיע', 'גל ספרתי'], 'תחום SHF, קו ראייה.'],
      ['כמה הודעות משדר AIS-SART בכל דקה?', ['8', '1', '60', '2'], '4 בכל אחד משני ערוצי ה-AIS.'],
      ['איזה מכ"ם מפעיל SART?', ['X-band, ‏9 GHz', 'S-band, ‏3 GHz', 'שניהם', 'רק מכ"ם של מטוס'], 'ל-S-band ה-SART שקוף.'],
      ['מה משך ההמתנה של סוללת SART?', ['96 שעות', '48 שעות', '8 שעות', 'שבועיים'], 'אחריהן עוד 8 שעות של מענה למכ"ם.'],
      ['יש לך ברפסודה SART ומחזיר מכ"ם. מה עושים?', ['מפעילים SART ולא מרימים את המחזיר', 'מרימים את שניהם יחד', 'רק את המחזיר', 'תולים את ה-SART על המחזיר'], 'המחזיר עלול להסתיר את אות ה-SART.'],
      ['היכן נמצאת הרפסודה ביחס לנקודות?', ['בנקודה הקרובה למרכז', 'בנקודה הרחוקה', 'באמצע', 'במרחק 8 מייל מהנקודה הראשונה'], 'השאר נוצרות מהשהיה במענה.'],
      ['ה-SART מצפצף ומהבהב מהר. מה קרה?', ['מכ"ם סורק אותו, מישהו קרוב', 'הסוללה נגמרת', 'הוא התקלקל', 'הלוויין אישר קליטה'], 'זמן טוב לזיקוקים, עשן ומראה.'],
      ['מה SART לא עושה?', ['לא מזעיק עזרה דרך לוויין', 'לא עונה למכ"ם', 'לא צף', 'לא פועל בלילה'], 'להזעקה משתמשים ב-EPIRB וב-DSC.'],
      ['אתה מחפש SART. איך מכוונים A/C SEA?', ['למינימום', 'למקסימום', 'לא משנה', 'לסירוגין'], 'סינון ים חזק עלול למחוק את הנקודות הקרובות.'],
      ['איך מופיע AIS-SART?', ['עיגול עם איקס, MMSI שמתחיל ב-970', '12 נקודות', 'משולש ירוק', 'קשת רחבה'], 'הוא מופיע על AIS, לא כהחזרת מכ"ם.']
    ]
  });
}
