/* AIS class A transponder: target plot, list, detail, CPA alarm, own voyage data. */
{
  const W = 480, H = 380, STAT = ['UNDER WAY USING ENGINE', 'AT ANCHOR', 'NOT UNDER COMMAND', 'RESTRICTED MANOEUVRABILITY', 'MOORED', 'ENGAGED IN FISHING', 'UNDER WAY SAILING'];
  const MENU = ['TGT LIST', 'ALARM LIST', 'READ MSG', 'SEND MSG', 'INTERROGAT', 'VOYAGE', 'CHANNEL', 'STATE', 'SETTINGS', 'CONFIG'];
  const TXT = {
    state: ['AIS STATE', [['UTC', 'Clock OK'], ['POSITION', 'External DGNSS'], ['SOG/COG', 'External'], ['HEADING', 'Valid'], ['ROT', 'Other source']]],
    channel: ['CHANNEL MANAGEMENT 1/3', [['', 'CH A      CH B'], ['TRANSMITTER', 'On        On'], ['RECEIVER', 'On        On'], ['CHANNEL No.', '2087      2088'], ['BANDWIDTH', '25kHz     25kHz'], ['TX POWER', 'High']]],
    interrogat: ['LONG-RANGE INTERROGATION', [['REPLY', 'Manual']]],
    config: ['CONFIGURATION', [['MMSI', '428000777'], ['IMO', '9074729'], ['NAME', 'SHAKED'], ['CALL SIGN', '4XSK'], ['TYPE', 'SAILING'], ['LENGTH/BEAM', '14 / 4 m']]]
  };
  const FLEET = () => [
    { n: 'ADI STAR', m: '428111020', cs: '4XAD', ty: 'CARGO', cl: 'A', st: 0, x: 6, y: 4.4, cog: 236, sog: 12, dst: 'ASHDOD' },
    { n: 'CARMEL PILOT', m: '428222031', cs: '4XCP', ty: 'PILOT', cl: 'A', st: 0, x: 3.1, y: -1.2, cog: 300, sog: 9, dst: 'HAIFA PILOT ST' },
    { n: 'LEVANT TRADER', m: '256333042', cs: '9HLT', ty: 'TANKER', cl: 'A', st: 1, x: 5.2, y: -.4, cog: 0, sog: 0, dst: 'HAIFA ANCH' },
    { n: 'NOGA', m: '428900153', cs: '4XNG', ty: 'SAILING', cl: 'B', st: 6, x: -2.4, y: 2.2, cog: 200, sog: 5, dst: '-' },
    { n: 'OCEAN LILY', m: '636444064', cs: 'D5OL', ty: 'CONTAINER', cl: 'A', st: 0, x: -5.5, y: -3, cog: 20, sog: 17, dst: 'LIMASSOL' }];
  const SOS = { n: 'AIS-SART ACTIVE', m: '970121077', cs: '-', ty: 'SART', cl: '-', st: -1, x: -3.6, y: -2.1, cog: 0, sog: 0, dst: '-', sart: 1 };

  function create(host) {
    const s = { on: true, page: 'plot', rng: 6, sel: null, cpa: 0.5, tcpa: 10, mi: 0, msgs: [['SAFETY MSG', 'DRIFTING CONTAINER OFF HAIFA, KEEP SHARP LOOKOUT']], out: null, seen: new Set(), alarmOn: false, acked: new Set(), ring: false, fld: 0, st: 0, stEd: null, dest: 'HAIFA' };
    const w = new World({ own: { hdg: 45, spd: 8 }, tg: FLEET() });
    const root = el(`<div><div class="unit">${SCREWS}<div class="badge"><span>SEALINK A-200</span><small>AIS CLASS A &nbsp; 161.975 / 162.025 MHz</small></div>
      <div class="face"><div class="glass" data-part="screen"><canvas role="img" aria-label="מסך ה-AIS"></canvas></div>
      <div>${ARROWS('arrows')}<div class="keys">${key('disp', 'DISP', '', 'disp')}${key('alarm', 'ALARM', '', 'alarm')}${key('menu', 'MENU', '', 'menu')}${key('rin', 'RNG −', '', 'rng')}${key('rout', 'RNG +', '', 'rng')}${key('clr', 'BACK')}${key('ack', 'ACK', 'amb w3', 'ack')}</div></div></div></div></div>`);
    const c = scr($('canvas', root), W, H), hs = helm(w); root.append(hs); host.append(root);
    const list = () => w.tg.map(t => ({ t, ...w.rel(t), ...w.cpa(t) })).sort((a, b) => a.rng - b.rng);
    const danger = q => s.alarmOn && !q.t.sart && q.t.sog > .5 && q.cpa < s.cpa && q.tcpa > 0 && q.tcpa < s.tcpa;
    const cur = () => list().find(q => q.t.m === s.sel);
    function press(k) {
      const L = list(), i = L.findIndex(q => q.t.m === s.sel);
      if (k === 'disp') { s.page = s.page === 'plot' ? 'list' : 'plot'; s.sel ??= L[0]?.t.m; }
      if (k === 'alarm') s.page = 'alarm'; if (k === 'menu') { s.page = 'menu'; s.mi = 0; return; }
      if (s.page === 'menu') { if (k === 'up') s.mi = (s.mi + MENU.length - 1) % MENU.length; if (k === 'down') s.mi = (s.mi + 1) % MENU.length; if (k === 'ent') { const m = MENU[s.mi]; s.page = { 'TGT LIST': 'list', 'ALARM LIST': 'alist', VOYAGE: 'own', SETTINGS: 'alarm' }[m] || m.toLowerCase(); s.stEd = s.st; s.sel ??= L[0]?.t.m; s.seen.add(m); return; } }
      if (k === 'rin') s.rng = Math.max(1.5, s.rng / 2); if (k === 'rout') s.rng = Math.min(24, s.rng * 2);
      if (k === 'clr') s.page = s.page === 'detail' ? 'list' : ['plot', 'menu', 'list'].includes(s.page) ? 'plot' : 'menu';
      if (s.page === 'send msg' && k === 'ent') { s.out = 'SENT'; snd.beep(1700, 80); }
      if (k === 'ack') { L.filter(danger).forEach(q => s.acked.add(q.t.m)); s.ring = false; }
      if (['plot', 'list', 'detail'].includes(s.page)) { if (k === 'up' || k === 'left') s.sel = L[Math.max(0, i - 1)].t.m; if (k === 'down' || k === 'right') s.sel = L[Math.min(L.length - 1, i + 1)].t.m; if (k === 'ent' && s.sel) s.page = 'detail'; }
      else if (s.page === 'alarm') {
        if (k === 'up' || k === 'down') s.fld = (s.fld + (k === 'up' ? 2 : 1)) % 3; const d = k === 'right' ? 1 : k === 'left' ? -1 : 0;
        if (d) { if (s.fld === 0) s.cpa = clamp(+(s.cpa + d * .1).toFixed(1), .1, 3); if (s.fld === 1) s.tcpa = clamp(s.tcpa + d, 1, 60); if (s.fld === 2) s.alarmOn = !s.alarmOn; }
        if (k === 'ent' && s.fld === 2) s.alarmOn = !s.alarmOn;
      } else if (s.page === 'own') { if (k === 'right' || k === 'down') s.stEd = (s.stEd + 1) % STAT.length; if (k === 'left' || k === 'up') s.stEd = (s.stEd + STAT.length - 1) % STAT.length; if (k === 'ent') { s.st = s.stEd; snd.beep(1700, 80); } }
    }
    root.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { snd.click(); press(k); draw(); } });
    const head = t => { c.fillStyle = '#0b0d0e'; c.fillRect(0, 0, W, 34); txt(c, t, 12, 25, 23, '#fff'); const v = w.vel(); txt(c, `SOG ${v.sog.toFixed(1)}  COG ${deg3(v.cog)}`, W - 12, 25, 20, '#fff', 'right'); };
    function draw() {
      hs.upd(); c.fillStyle = '#e7ebe2'; c.fillRect(0, 0, W, H); const L = list();
      if (s.page === 'plot') {
        const R = 160, X0 = W / 2, Y0 = 208, ppn = R / s.rng, m = chart(c, W, H, w, ppn, { sea: '#a9d3ea', grid: '#7fb0cc80', shoal: '#7fbbe0', land: '#dcc887', edge: '#8a743a' }, X0, Y0);
        c.strokeStyle = '#3f6b80'; c.lineWidth = 1; for (const k of [.5, 1]) { c.beginPath(); c.arc(X0, Y0, R * k, 0, 7); c.stroke(); } txt(c, s.rng / 2 + '', X0 + 4, Y0 - R / 2 - 4, 16, '#4d5a55'); txt(c, s.rng + ' NM', X0 + 4, Y0 - R - 4, 16, '#4d5a55');
        shipMark(c, X0, Y0, w.own.hdg, '#0b0d0e', 10); const v = w.vel(); c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + v.vx / 10 * ppn, Y0 - v.vy / 10 * ppn); c.stroke();
        for (const q of L) {
          const t = q.t, x = m.X(t.x), y = m.Y(t.y), d = danger(q), col = t.sart ? '#d3180a' : d ? '#d3180a' : t.cl === 'B' ? '#0b4fa0' : '#08702a';
          if (t.sart) { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 11, 0, 7); c.moveTo(x - 8, y - 8); c.lineTo(x + 8, y + 8); c.moveTo(x + 8, y - 8); c.lineTo(x - 8, y + 8); c.stroke(); }
          else { if (!d || (w.t0 = performance.now()) % 700 < 450) shipMark(c, x, y, t.cog, col, d ? 11 : 8, d); if (t.sog) { c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + t.sog / 10 * Math.sin(t.cog * RAD) * ppn, y - t.sog / 10 * Math.cos(t.cog * RAD) * ppn); c.stroke(); c.setLineDash([]); } }
          if (t.m === s.sel) { c.strokeStyle = '#0b0d0e'; c.lineWidth = 2; c.strokeRect(x - 16, y - 16, 32, 32); } txt(c, t.n, x + 18, y + 6, 17, '#0b1a22');
        }
        head('TARGET PLOT  N-UP'); const q = cur(); if (q) { c.fillStyle = '#e7ebe2e8'; c.fillRect(0, H - 30, W, 30); txt(c, `${q.t.n}  CPA ${q.cpa.toFixed(2)}  TCPA ${q.tcpa > 0 ? q.tcpa.toFixed(1) : '--'}`, 12, H - 9, 21, '#0b0d0e'); }
      } else if (s.page === 'list') {
        head(`TARGETS  ${L.length}`); ['NAME', 'RNG', 'BRG', 'CPA', 'TCPA'].forEach((h, i) => txt(c, h, [12, 255, 325, 392, 468][i], 58, 18, '#4d5a55', i ? 'right' : 'left'));
        L.slice(0, 7).forEach((q, i) => { const y = 66 + i * 43; if (q.t.m === s.sel) { c.fillStyle = '#b4c4bb'; c.fillRect(5, y, W - 10, 39); } const col = q.t.sart || danger(q) ? '#b3160a' : '#0b0d0e'; txt(c, q.t.n, 12, y + 27, 23, col); [q.rng.toFixed(1), deg3(q.brg), q.cpa.toFixed(2), q.tcpa > 0 ? q.tcpa.toFixed(0) : '--'].forEach((v, k) => txt(c, v, [255, 325, 392, 468][k], y + 27, 22, col, 'right', 1)); });
      } else if (s.page === 'detail') {
        const q = cur(); head('TARGET DETAIL'); if (q) { const t = q.t, a = [['MMSI', t.m], ['CALL SIGN', t.cs], ['TYPE', t.ty], ['CLASS', t.cl], ['RNG', q.rng.toFixed(2) + ' NM'], ['BRG', deg3(q.brg)], ['SOG', t.sog.toFixed(1) + ' kn'], ['COG', t.sog ? deg3(t.cog) : '--'], ['CPA', q.cpa.toFixed(2) + ' NM'], ['TCPA', q.tcpa > 0 ? q.tcpa.toFixed(1) + ' min' : 'PAST']]; txt(c, t.n, 14, 72, 34, t.sart ? '#b3160a' : '#0b0d0e'); a.forEach(([k, v], i) => { const x = i % 2 ? 250 : 14, y = 108 + (i >> 1) * 45; txt(c, k, x, y, 17, '#4d5a55'); txt(c, v, x, y + 23, 25, '#0b0d0e', 'left', 1); }); txt(c, 'STATUS: ' + (t.sart ? 'AIS-SART ACTIVE' : STAT[t.st]), 14, 340, 21, '#0b0d0e'); txt(c, 'DEST: ' + t.dst, 14, 367, 21, '#0b0d0e'); }
      } else if (s.page === 'alarm') {
        head('CPA / TCPA ALARM'); [['CPA LIMIT', s.cpa.toFixed(1) + ' NM'], ['TCPA LIMIT', s.tcpa + ' min'], ['ALARM', s.alarmOn ? 'ON' : 'OFF']].forEach(([k, v], i) => { const y = 70 + i * 74; c.fillStyle = i === s.fld ? '#b4c4bb' : '#d3dacf'; c.fillRect(20, y, W - 40, 60); txt(c, k, 38, y + 38, 26, '#222a28'); txt(c, v, W - 38, y + 40, 32, '#0b0d0e', 'right', 1); }); txt(c, '▲▼ SELECT   ◀▶ CHANGE', W / 2, 340, 22, '#4d5a55', 'center');
      } else if (s.page === 'menu') {
        head('MENU'); MENU.forEach((m, i) => { const y = 42 + i * 33; if (i === s.mi) { c.fillStyle = '#0b0d0e'; c.fillRect(90, y, W - 180, 32); } txt(c, m, 106, y + 24, 23, i === s.mi ? '#fff' : '#0b0d0e', 'left', 1); });
      } else if (TXT[s.page]) {
        const [h, r] = TXT[s.page]; head(h); r.forEach(([k, v], i) => { txt(c, k, 18, 82 + i * 42, 21, '#4d5a55'); txt(c, v, 190, 82 + i * 42, 23, '#0b0d0e', 'left', 1); });
      } else if (s.page === 'alist') {
        head('ALARM LIST'); const A = L.filter(danger); (A.length ? A.map(q => 'CPA/TCPA  ' + q.t.n) : ['NO ACTIVE ALARMS']).forEach((v, i) => txt(c, v, 18, 84 + i * 40, 23, '#0b0d0e', 'left', 1));
      } else if (s.page === 'read msg') {
        head('READ SAFETY MESSAGE'); s.msgs.forEach(([a, b], i) => { txt(c, a, 18, 80 + i * 90, 21, '#4d5a55'); const q = b.split(', '); q.forEach((v, j) => txt(c, v, 18, 112 + i * 90 + j * 30, 22, '#0b0d0e', 'left', 1)); });
      } else if (s.page === 'send msg') {
        head('SEND SAFETY MESSAGE'); txt(c, 'TO: ALL STATIONS      MAX 160 CHARACTERS', 18, 80, 20, '#4d5a55'); txt(c, 'UNLIT BUOY 32-51N 034-56E', 18, 125, 24, '#0b0d0e', 'left', 1); txt(c, s.out || 'ENT: SEND', W / 2, 230, 28, '#0b0d0e', 'center');
      } else {
        head('VOYAGE DATA'); [['DESTINATION', s.dest], ['ETA', '23-12  14:00'], ['DRAUGHT', '2.1 m'], ['PERSONS', '5']].forEach(([k, v], i) => { txt(c, k, 20, 72 + i * 38, 20, '#4d5a55'); txt(c, v, 180, 72 + i * 38, 25, '#0b0d0e', 'left', 1); });
        txt(c, 'NAVIGATIONAL STATUS', 20, 236, 20, '#4d5a55'); c.fillStyle = s.stEd === s.st ? '#bfe3c8' : '#b4c4bb'; c.fillRect(16, 248, W - 32, 48); txt(c, '◀ ' + STAT[s.stEd] + ' ▶', W / 2, 280, 26, '#0b0d0e', 'center'); txt(c, s.stEd === s.st ? 'TRANSMITTED' : 'PRESS ENT TO SAVE', W / 2, 335, 22, '#4d5a55', 'center');
      }
      const al = L.filter(q => danger(q) && !s.acked.has(q.t.m)); s.ring = al.length > 0;
      if (s.ring) { c.fillStyle = '#c9220e'; c.fillRect(0, H - 40, W, 40); txt(c, 'DANGEROUS TARGET: ' + al[0].t.n + '   ACK', W / 2, H - 12, 25, '#fff', 'center'); }
    }
    let a = 0, b = 0; draw();
    return { s, w, press, list, cur, addSart() { w.tg.push({ ...SOS }); }, tick(dt) { w.step(dt); if ((a += dt) > .12) { a = 0; draw(); } if ((b += dt) > 1.4) { b = 0; if (s.ring) { snd.beep(2300, 140); snd.beep(2300, 140, .06, .25); } } } };
  }

  DEV.push({
    id: 'ais', name: 'AIS', short: 'זיהוי כלי שיט', title: 'AIS: מערכת זיהוי אוטומטית',
    intro: 'כל ספינה משדרת בתדר VHF מי היא, איפה היא ולאן היא נוסעת. כאן תקרא מטרות, תזהה סכנת התנגשות ותגדיר אזעקה.',
    art: `<svg viewBox="0 0 130 100"><rect x="6" y="10" width="118" height="80" rx="9" fill="#2b3236"/><path d="M8 20a9 9 0 0 1 7-9H115a9 9 0 0 1 7 9" fill="none" stroke="#aab6ba" stroke-width="2"/><rect x="14" y="19" width="72" height="61" rx="3" fill="#a9d3ea"/><circle cx="50" cy="50" r="25" fill="none" stroke="#6a5c94"/><circle cx="50" cy="50" r="13" fill="none" stroke="#6a5c94"/><path d="M50 43l4 12h-8z" fill="none" stroke="#fff" stroke-width="2"/><path d="M68 34l5 10-10-2zM30 62l8 3-7 5z" fill="#7ef0a6"/><path d="M70 62l5 9-11-1z" fill="#ff4a3a"/><path d="M92 22h24v9H92zM92 35h24v9H92zM92 48h24v9H92zM92 61h24v7H92z" fill="#59656a"/><path d="M92 72h24v8H92z" fill="#d9741a"/></svg>`,
    create, demo(s) { s.s.sel = '428111020'; },
    parts: {
      screen: ['מסך מטרות', 'משולש ירוק: כלי <bdi>Class A</bdi>. כחול: <bdi>Class B</bdi>. אדום מהבהב: מטרה מסוכנת לפי הגבולות שהגדרת. עיגול אדום עם איקס: <bdi>AIS-SART</bdi>, אסדת הצלה או אדם במצוקה. הקו המקווקו הוא וקטור התנועה ל-6 דקות.'],
      menu: ['MENU', 'פותח את התפריט: רשימת מטרות, אזעקות, הודעות בטיחות, נתוני מסע, ערוצים, מצב המערכת והגדרות. בוחרים בחצים ולוחצים <bdi>ENT</bdi>. ‏<bdi>BACK</bdi> חוזר.'],
      disp: ['DISP', 'מעביר בין מפת המטרות לרשימה הממוינת לפי מרחק.'],
      arrows: ['חצים ו-ENT', 'בוחרים מטרה בחצים, <bdi>ENT</bdi> פותח את כל הנתונים שלה.'],
      alarm: ['ALARM', 'קובעים מרחק מעבר מינימלי (<bdi>CPA</bdi>) וזמן עד אליו (<bdi>TCPA</bdi>). האזעקה פועלת רק כששני התנאים מתקיימים.'],
      rng: ['RNG', 'טווח התצוגה במיילים. אינו משפיע על טווח הקליטה.'],
      ack: ['ACK', 'משתיק את האזעקה אחרי שראית אותה. הסכנה נשארת עד שמבצעים תמרון.'],
      helm: ['הגה וזמן', 'שינוי הפלגה משנה מיד את ה-<bdi>CPA</bdi> של כל המטרות. נסה לפנות ולראות.']
    },
    learn: [
      ['מטרות המערכת', '<ul><li>בראש ובראשונה: שיפור בטיחות השיט.</li><li>הגנה על הסביבה הימית.</li><li>ייעול מערך ה-<bdi>VTS</bdi>, בקרת תנועת כלי השיט.</li></ul><p>היא משלימה חסרונות של המכ"ם, ומשמשת תקשורת שקטה לבטיחות.</p>'],
      ['איך זה עובד', '<ul><li>שידור אוטומטי בשני ערוצי <bdi>VHF</bdi> מוקצים, <bdi>87B</bdi> ו-<bdi>88B</bdi>.</li><li><bdi>TDMA</bdi>: מסגרת של 60 שניות מחולקת ל-<b>2250 מחיצות זמן</b>, שמסונכרנות לפי שעון ה-<bdi>GPS</bdi>.</li><li>הודעה: עד 256 ביט, בקצב <bdi>9600 b/s</bdi>. ‏<bdi>60/2250 x 9600 = 256</bdi>.</li><li>ארגון עצמי: בכל שידור הספינה מכריזה על המחיצה הבאה שלה, והאחרות נמנעות ממנה. אם שתיים בחרו אותה מחיצה, הקרובה יותר תיקלט.</li><li>עוצמה: עד 25W. במקומות צפופים מוחלשת, מ-12.5W ל-2W.</li></ul><p>שלוש אבני היסוד: הפצה תאית ב-<bdi>VHF</bdi>, מנגנון סנכרון, ארגון השידורים.</p>'],
      ['סוגי המידע', '<ul><li><b>סטטי</b>: ‏<bdi>MMSI</bdi>, אות קריאה, מספר <bdi>IMO</bdi>, שם, סוג, אורך ורוחב, מיקום אנטנת ה-<bdi>GPS</bdi>.</li><li><b>דינמי</b>: מיקום ודיוקו, זמן <bdi>UTC</bdi>, ‏<bdi>COG, SOG</bdi>, חרטום אמיתי, קצב פנייה, סטטוס ניווטי.</li><li><b>מסע</b>: שוקע, מטען מסוכן, יעד ו-<bdi>ETA</bdi>.</li><li><b>הודעות בטיחות קצרות</b>: עד 160 תווים.</li></ul>'],
      ['תדירות השידור', '<ul><li>עוגן או קשור, עד 3 קשר: <b>3 דקות</b></li><li>עוגן או קשור, מעל 3 קשר: <b>10 שניות</b></li><li>0 עד 14 קשר: <b>10 שניות</b>. בשינוי קורס: <b>3 ושליש שניות</b></li><li>14 עד 23 קשר: <b>6 שניות</b>. בשינוי קורס: <b>2 שניות</b></li><li>מעל 23 קשר: <b>2 שניות</b></li></ul>'],
      ['יתרונות', '<ul><li>זיהוי אוטומטי של מטרות המכ"ם.</li><li>מונע החלפת מטרות כששתיים חולפות קרוב זו לזו במכ"ם.</li><li>כיסוי רצוף גם כשמזג אוויר משבש את המכ"ם.</li><li>קולט מעבר למכשולים: איים, רציפים ועיקולי תעלות.</li><li>שידור מידע נמלי, מזג אוויר ובטיחות לכל הסביבה.</li><li>רישום יומן אוטומטי.</li></ul><p>טווח טיפוסי: כ-<b>20 מייל</b>, לפי גובה האנטנות. תחנות <bdi>VTS</bdi> מחוברות ביניהן, ולכן הטווח שלהן לא מוגבל.</p>'],
      ['CPA ו-TCPA', '<p><bdi>CPA</bdi>: נקודת הגישה הקרובה ביותר. <bdi>TCPA</bdi>: הזמן עד לנקודה זו. אפשר להפעיל אזעקה על קרבה מסוכנת.</p>'],
      ['חובה ותחזוקה', '<ul><li>מאז <bdi>1.7.2002</bdi> חייב כל כלי שיט מעל <bdi>300 Gross Ton</bdi> להצטייד ב-<bdi>AIS</bdi>.</li><li>בדיקה תקופתית של אנטנות ה-<bdi>VHF</bdi> וה-<bdi>GPS</bdi>.</li><li>בדיקה <b>יומית</b>: יומן התקלות האלקטרוני, הנתונים הסטטיים והחיבור ל-<bdi>GPS</bdi> החיצוני, בתפריטים <bdi>ALARM LIST, CHANNEL, STATE</bdi>.</li></ul>'],
      ['ההבדל מ-DSC', '<p>ב-<bdi>DSC</bdi> הפרוטוקול אקראי וקצב השידור נמוך, ולכן זמני ההמתנה גדולים באזורים צפופים. ה-<bdi>AIS</bdi> נבחן בעומסי התנועה של מפרץ טוקיו וסינגפור ועמד בהם.</p>'],
      ['מה AIS לא נותן', '<p>הוא אינו תחליף למכ"ם או לתצפית. כלים קטנים לא חייבים לשדר, והנתונים נכונים רק כמו מה שהוזן ומה שה-<bdi>GPS</bdi> של הכלי האחר מדווח.</p>']
    ],
    missions: [
      { t: 'זיהוי מטרה', brief: 'מצא את הספינה OCEAN LILY וקרא את הנתונים שלה.', end: 'השם וה-MMSI מאפשרים לקרוא לספינה בשמה ב-VHF או ב-DSC.',
        steps: [{ t: 'פתח את רשימת המטרות', ok: s => s.s.page === 'list', hint: 'DISP.' }, { t: 'בחר את OCEAN LILY ופתח את הנתונים', ok: s => s.s.page === 'detail' && s.cur()?.t.n === 'OCEAN LILY', hint: 'חצים למעלה ולמטה, ואז ENT.' }, { t: 'מהן שלוש הספרות הראשונות ב-MMSI שלה?', num: () => 636, tol: 0, hint: 'MMSI 636444064. זה קוד המדינה, ליבריה.' }, { t: 'מה מהירותה מעל הקרקע, בקשרים?', num: () => 17, tol: .1, hint: 'שדה SOG.' }] },
      { t: 'אזעקת CPA ותמרון', brief: 'הגדר אזעקה ל-CPA של 1.0 מייל ו-TCPA של 30 דקות, אשר אותה ופנה כך שהמרחק מהמטרה המסוכנת יהיה מעל 1 מייל.', end: 'שינוי הפלגה גדול וברור נראה גם על המכ"ם של הצד השני. סדרת תיקונים קטנים לא.',
        steps: [{ t: 'קבע CPA LIMIT ל-1.0 NM', ok: s => s.s.cpa === 1, hint: 'ALARM, ואז חץ ימינה.' }, { t: 'קבע TCPA LIMIT ל-30 דקות', ok: s => s.s.tcpa === 30, hint: 'חץ למטה לשורה הבאה, ואז ימינה.' }, { t: 'הפעל את האזעקה', ok: s => s.s.alarmOn, hint: 'שורה שלישית, חץ ימינה או ENT.' }, { t: 'אשר את האזעקה', ok: s => s.s.acked.size > 0, hint: 'ACK.' }, { t: 'איזו ספינה מסוכנת?', ask: ['ADI STAR', 'NOGA', 'OCEAN LILY', 'LEVANT TRADER'], hint: 'DISP: המטרה באדום.' }, { t: 'פנה ימינה עד שה-CPA שלה גדול מ-1 מייל', ok: s => { const q = s.list().find(q => q.t.n === 'ADI STAR'); return q.cpa > 1 && Math.abs(diff(s.w.own.ord, s.w.own.hdg)) < 1; }, hint: 'לחץ +10 כמה פעמים ועקוב אחרי ה-CPA ברשימה.' }] },
      { t: 'עדכון סטטוס בעגינה', brief: 'הטלת עוגן מחוץ לנמל חיפה. עדכן את הסטטוס המשודר.', setup(s) { s.w.own.spd = 0; }, end: 'כשמרימים עוגן צריך לזכור להחזיר ל-UNDER WAY.',
        steps: [{ t: 'פתח בתפריט את נתוני המסע', ok: s => s.s.page === 'own', hint: 'MENU, חצים עד VOYAGE, ‏ENT.' }, { t: 'בחר AT ANCHOR ושמור', ok: s => s.s.st === 1, hint: 'חץ ימינה ואז ENT.' }, { t: 'באיזו תדירות ישדר עכשיו ה-AIS?', ask: ['כל 3 דקות', 'כל 2 שניות', 'כל 30 דקות', 'היא מפסיקה לשדר'], hint: 'עוגן, מתחת ל-3 קשר.' }] },
      { t: 'סמל אדום במסך', brief: 'הופיע אות מצוקה. זהה אותו, ומצא כיוון ומרחק אליו.', setup(s) { s.addSart(); }, end: 'עכשיו מדווחים ל-RCC בערוץ 16 ומפליגים לעזרה.',
        steps: [{ t: 'בחר את אות המצוקה ופתח את נתוניו', ok: s => s.s.page === 'detail' && !!s.cur()?.t.sart, hint: 'DISP לרשימה, חצים, ENT. הסמל הוא עיגול עם איקס.' }, { t: 'מה מסגיר שזה AIS-SART?', ask: ['ה-MMSI מתחיל ב-970', 'ה-MMSI מתחיל ב-428', 'ה-MMSI מתחיל ב-00', 'ה-SOG שלו אפס'], hint: 'הסתכל על שלוש הספרות הראשונות.' }, { t: 'מה הכיוון אליו (BRG), במעלות?', num: s => s.w.rel(s.w.tg.find(t => t.sart)).brg, tol: 4, wrap: true, hint: 'שדה BRG.' }, { t: 'סובב את הספינה אל האות (עד 5°)', ok: s => Math.abs(diff(s.w.own.hdg, s.w.rel(s.w.tg.find(t => t.sart)).brg)) < 5, hint: 'השתמש ב-+10 וב-−10 של ההגה עד שה-HDG שווה ל-BRG.' }] },
      { t: 'בדיקה יומית', brief: 'בצע את הבדיקה היומית של ה-AIS: אזעקות, ערוצים ומצב המערכת.', end: 'רושמים ביומן. External ב-POSITION פירושו שה-GPS של הספינה מחובר.',
        steps: [{ t: 'פתח את ALARM LIST', ok: s => s.s.page === 'alist', hint: 'MENU, חץ למטה, ENT.' }, { t: 'פתח את CHANNEL', ok: s => s.s.page === 'channel', hint: 'BACK חוזר לתפריט.' }, { t: 'מה מצב המשדרים?', ask: ['שני הערוצים פועלים', 'רק ערוץ A פועל', 'רק ערוץ B פועל', 'שניהם כבויים'], hint: 'שורת TRANSMITTER.' }, { t: 'פתח את STATE', ok: s => s.s.page === 'state', hint: 'MENU, ואז STATE.' }, { t: 'מאיפה מגיע המיקום?', ask: ['מ-GPS חיצוני עם תיקונים (DGNSS)', 'מה-GPS הפנימי של ה-AIS', 'הוזן ידנית', 'אין מיקום'], hint: 'POSITION: External DGNSS.' }] }
    ],
    quiz: [
      ['באיזה תחום תדרים פועל AIS?', ['VHF', 'X-band', '406 MHz', '518 kHz'], 'שני ערוצים מוקצים, 87B ו-88B.'],
      ['מסך ה-AIS ריק. מה אפשר להסיק?', ['שום דבר בטוח, ייתכן שיש כלים שאינם משדרים', 'אין כלי שיט בסביבה', 'אפשר להפסיק תצפית', 'המכ"ם מקולקל'], 'כלים קטנים, סירות דיג וכלי מלחמה לא חייבים לשדר.'],
      ['MMSI שמתחיל ב-970 הוא:', ['AIS-SART', 'תחנת חוף', 'ספינה ישראלית', 'מצוף ניווט'], '970 מציין AIS-SART, ‏972 משואה אישית, 974 ‏EPIRB-AIS.'],
      ['CPA 0.1 מייל, TCPA ‏8 דקות. מה המשמעות?', ['בעוד 8 דקות תחלפו במרחק 0.1 מייל, סכנת התנגשות', 'המטרה כבר חלפה', 'המטרה במרחק 0.1 מייל עכשיו', 'נותרו 8 מיילים למטרה'], 'CPA קטן ו-TCPA חיובי וקצר מחייבים פעולה.'],
      ['מהו קוד המדינה (MID) של ישראל?', ['428', '972', '970', '256'], '972 הוא קידומת הטלפון. ב-MMSI ישראל היא 428.'],
      ['איזה מהנתונים הבאים מוזן ידנית ולכן פחות אמין?', ['יעד וסטטוס ניווטי', 'מיקום', 'SOG', 'COG'], 'נתוני הפלגה מוזנים בידי הצוות. הנתונים הדינמיים מגיעים מהחיישנים.'],
      ['ספינה מפליגה ב-12 קשר ומשנה קורס. כל כמה זמן היא משדרת?', ['3 ושליש שניות', '10 שניות', '3 דקות', '6 שניות'], 'בלי שינוי קורס: כל 10 שניות.'],
      ['ספינה מפליגה ב-20 קשר בקורס קבוע. כל כמה זמן היא משדרת?', ['6 שניות', '2 שניות', '10 שניות', '3 דקות'], 'בין 14 ל-23 קשר. בשינוי קורס: 2 שניות.'],
      ['לכמה מחיצות זמן מחולקת מסגרת AIS של 60 שניות?', ['2250', '256', '9600', '160'], 'כל מחיצה נושאת עד 256 ביט.'],
      ['מה מסנכרן את מחיצות הזמן?', ['קבוע זמן מה-GPS', 'תחנת החוף', 'שעון הספינה', 'המכ"ם'], 'לכן בודקים את חיבור ה-GPS כל יום.'],
      ['איזה כלי שיט חייב ב-AIS מאז יולי 2002?', ['מעל 300 GROSS TON', 'כל כלי שיט', 'מעל 3000 GROSS TON', 'רק ספינות נוסעים'], '300 טון ברוטו ומעלה.'],
      ['איזה מהבאים הוא נתון סטטי?', ['MMSI', 'SOG', 'COG', 'קצב פנייה'], 'סטטי: זיהוי, שם, סוג ומידות.'],
      ['מה אורך מרבי של הודעת בטיחות ב-AIS?', ['160 תווים', '256 תווים', '60 תווים', 'ללא הגבלה'], 'הודעות קצרות המתייחסות לבטיחות.'],
      ['איזה מידע מספקת מערכת ה-AIS?', ['מטען, מידות, מיקום, מהירות וקורס של כלי שיט', 'אזהרות נווט ומזג אוויר בלבד', 'תחליף למערכת המכ"ם', 'סוג ה-SART ואמצעי ההצלה באונייה'], 'מידע לשמירת מרחק ולמניעת התנגשות.'],
      ['TCPA שלילי פירושו:', ['נקודת הקרבה המרבית כבר חלפה', 'התנגשות מיידית', 'המטרה עוגנת', 'אין קליטה'], 'הספינות כבר מתרחקות זו מזו.'],
      ['מדוע AIS יכול להציג ספינה מאחורי כף שהמכ"ם לא רואה?', ['גלי VHF עוקפים מכשולים טוב יותר מגלי מכ"ם', 'הוא משתמש בלוויינים', 'ההספק שלו גבוה יותר', 'הוא מקבל נתונים מהאינטרנט'], 'אורך גל ארוך יותר מתעקם סביב מכשולים.'],
      ['ספינה מסחרית מתקרבת מולך. מה הבסיס להחלטה מי מפנה?', ['תקנות מניעת התנגשות (COLREG)', 'מי שקורא ראשון ב-VHF', 'מה שמופיע ב-AIS', 'מי שגדול יותר'], 'AIS הוא עזר. התקנות קובעות את ההתנהגות.'],
      ['סמל AIS של עיגול עם איקס במרכזו:', ['אות מצוקה של AIS-SART', 'ספינה עוגנת', 'תחנת חוף', 'מטרה שאבדה'], 'מדווחים ל-RCC ומפליגים לעזרה.']
    ]
  });
}
