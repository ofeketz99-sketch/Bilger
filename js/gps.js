/* GPS navigator: satellites, position, chart, steering and waypoint pages; GOTO, MOB, waypoint editing, spoofing. */
{
  const W = 480, H = 360, C = { sea: '#0b3a4a', grid: '#15506270', shoal: '#2d7f8f', land: '#c9ae74', edge: '#6b5323' };
  const SATS = [[5, 40, 62], [7, 120, 35], [9, 205, 71], [13, 300, 48], [14, 260, 22], [17, 75, 18], [19, 330, 80], [22, 160, 55], [28, 20, 15], [30, 235, 40]];
  const HAIFA = { n: 'HAIFA', ...pt(32.84, 35.012) }, ACRE = { n: 'ACRE', ...pt(32.915, 35.05) };
  function pt(a, b) { const [x, y] = toXY(a, b); return { x, y }; }
  const PAGES = ['sat', 'pos', 'chart', 'steer', 'wp'];

  function create(host) {
    const s = { on: false, page: 'sat', t: 0, fix: 0, wps: [{ ...HAIFA }, { ...ACRE }], sel: 0, goto: null, from: null, edit: null, mob: null, zoom: 45, jam: false, spoof: false, arrived: false, track: [], msg: '' };
    const w = new World({ own: { x: 0, y: 0, hdg: 90, spd: 6 }, cur: { set: 0, kn: 1.1 } });
    const root = el(`<div><div class="unit">${SCREWS}<div class="badge"><span>NAVSTAR 480</span><small>GPS / SBAS NAVIGATOR</small></div>
      <div class="face"><div class="glass" data-part="screen"><canvas role="img" aria-label="מסך ה-GPS"></canvas></div>
      <div>${ARROWS('arrows')}<div class="keys">${key('page', 'PAGE', '', 'page')}${key('goto', 'GOTO', '', 'goto')}${key('mark', 'MARK', '', 'mark')}${key('zin', 'ZOOM +', '', 'zoom')}${key('zout', 'ZOOM −', '', 'zoom')}${key('clr', 'CLR')}
      ${key('mob', 'MOB', 'red w2', 'mob').replace('<button', '<button data-hold')}${key('pwr', 'PWR', 'amb', 'pwr')}</div></div></div></div></div>`);
    const c = scr($('canvas', root), W, H), hs = helm(w); root.append(hs); host.append(root);
    const shown = () => s.spoof ? (([x, y]) => ({ x, y }))(toXY(33.82, 35.488)) : w.own;
    const leg = () => {
      const g = s.goto, r = w.rel(g), v = w.vel(), f = s.from, dx = g.x - f.x, dy = g.y - f.y, L = Math.hypot(dx, dy) || 1, px = w.own.x - f.x, py = w.own.y - f.y;
      const xte = (px * dy - py * dx) / L, vmg = v.sog * Math.cos(diff(v.cog, r.brg) * RAD);     // xte > 0: right of track
      return { ...r, xte, ttg: vmg > .1 ? r.rng / vmg * 60 : null };
    };
    const setGoto = p => { s.goto = p; s.from = { x: w.own.x, y: w.own.y }; s.arrived = false; s.page = 'steer'; };
    const digits = p => { const [a, b] = toLL(p.x, p.y), f = (v, l) => { const m = Math.round((v % 1) * 60000); return pad(v, l) + String(m).padStart(5, '0'); }; return f(a, 2) + f(b, 3); };
    const undig = d => { const lat = +d.slice(0, 2) + d.slice(2, 7) / 60000, lon = +d.slice(7, 10) + d.slice(10, 15) / 60000, [x, y] = toXY(lat, lon); return { x, y }; };
    function press(k) {
      if (k === 'pwr') { s.on = !s.on; s.t = 0; s.fix = 0; s.page = 'sat'; s.edit = null; return; }
      if (!s.on) return; s.msg = '';
      if (s.edit) {
        const e = s.edit, d = +e.d[e.i];
        if (k === 'left') e.i = Math.max(0, e.i - 1); if (k === 'right') e.i = Math.min(14, e.i + 1);
        if (k === 'up' || k === 'down') { const top = [2, 10].includes(e.i) ? 6 : e.i === 7 ? 2 : 10, n = (d + (k === 'up' ? 1 : top - 1)) % top; e.d = e.d.slice(0, e.i) + n + e.d.slice(e.i + 1); }
        if (k === 'ent') { Object.assign(e.wp, undig(e.d)); e.wp.d = e.d; s.edit = null; s.msg = 'SAVED'; }
        if (k === 'clr') s.edit = null;
        return;
      }
      if (k === 'page') s.page = PAGES[(PAGES.indexOf(s.page) + 1) % 5];
      if (k === 'zin') s.zoom = Math.min(400, s.zoom * 1.6); if (k === 'zout') s.zoom = Math.max(12, s.zoom / 1.6);
      if (k === 'mark') { if (s.fix < 2) { s.msg = 'NO FIX'; return; } const p = { n: 'WPT' + pad(s.wps.length + 1, 3), x: w.own.x, y: w.own.y }; s.wps.push(p); s.sel = s.wps.length - 1; s.page = 'wp'; s.edit = { wp: p, d: digits(p), i: 2 }; }
      if (k === 'goto') { if (s.page === 'wp') setGoto(s.wps[s.sel]); else { s.page = 'wp'; s.msg = 'SELECT WPT, PRESS GOTO'; } }
      if (s.page === 'wp') { if (k === 'up') s.sel = Math.max(0, s.sel - 1); if (k === 'down') s.sel = Math.min(s.wps.length - 1, s.sel + 1); if (k === 'ent') { const p = s.wps[s.sel]; s.edit = { wp: p, d: digits(p), i: 2 }; } }
      if (k === 'clr' && s.goto) { s.goto = null; s.msg = 'NAV STOPPED'; }
    }
    root.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k && k !== 'mob') { snd.click(); press(k); draw(); } });
    hold($('[data-k=mob]', root), 1500, () => { if (!s.on || s.fix < 2) return; s.edit = null; s.mob = { n: 'MOB', x: w.own.x, y: w.own.y }; s.wps = s.wps.filter(p => p.n !== 'MOB'); s.wps.push(s.mob); setGoto(s.mob); s.page = 'chart'; s.zoom = 260; snd.alarm(); });

    function head(t) { c.fillStyle = '#123640'; c.fillRect(0, 0, W, 34); txt(c, t, 12, 25, 23, '#fff'); const d = new Date(); txt(c, `${s.fix === 3 ? '3D' : s.fix === 2 ? '2D' : 'NO FIX'}   ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`, W - 12, 25, 20, s.fix ? '#8ff0b8' : '#ff9a8a', 'right'); }
    const box = (l, v, u, x, y, ww, big = 40) => { c.strokeStyle = '#2b5a66'; c.strokeRect(x, y, ww, 78); txt(c, l, x + 9, y + 20, 18, '#8fc4cf'); txt(c, v, x + ww - 10, y + 65, big, '#fff', 'right', 1); txt(c, u, x + ww - 9, y + 20, 16, '#8fc4cf', 'right'); };
    function draw() {
      c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H); hs.upd(); if (!s.on) return;
      c.fillStyle = '#07222a'; c.fillRect(0, 0, W, H);
      const v = w.vel(), p = shown(), [la, lo] = toLL(p.x, p.y), ok = s.fix > 0, got = Math.min(10, Math.floor(s.t * 1.1));
      if (s.page === 'sat') {
        head('SATELLITES'); const X = 122, Y = 200, R = 98; c.strokeStyle = '#3e7482'; for (const r of [R, R * .6, R * .25]) { c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); }
        txt(c, 'N', X, Y - R - 8, 18, '#8fc4cf', 'center');
        SATS.forEach(([n, az, elv], i) => {
          const r = R * (90 - elv) / 90, x = X + r * Math.sin(az * RAD), y = Y - r * Math.cos(az * RAD), lock = i < got && !s.jam; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fillStyle = lock ? '#1c9c62' : '#35525b'; c.fill(); txt(c, n, x, y + 6, 17, '#fff', 'center');
          const h = lock ? (45 + elv * 1.1 + Math.sin(s.t * 2 + i) * 4) : 6; c.fillStyle = lock ? '#33c884' : '#49636b'; c.fillRect(246 + i * 23, 300 - h, 16, h); txt(c, n, 254 + i * 23, 320, 16, '#8fc4cf', 'center');
        });
        txt(c, s.jam ? 'SIGNAL LOST' : s.fix === 3 ? '3D FIX' : s.fix === 2 ? '2D FIX' : 'SEARCHING...', 246, 70, 30, s.fix ? '#8ff0b8' : '#ffb08a'); txt(c, `HDOP ${ok ? (s.fix === 3 ? '0.9' : '3.4') : '--'}   SATS ${s.jam ? 0 : got}`, 246, 98, 21, '#fff', 'left'); txt(c, 'SIGNAL C/N0', 246, 345, 16, '#8fc4cf');
      } else if (s.page === 'pos') {
        head('POSITION   WGS-84'); txt(c, ok ? fmtLat(la) : '--°--.---', W / 2, 100, 50, '#fff', 'center', 1); txt(c, ok ? fmtLon(lo) : '---°--.---', W / 2, 158, 50, '#fff', 'center', 1);
        box('SOG', ok ? v.sog.toFixed(1) : '--', 'kn', 12, 184, 224); box('COG', ok ? deg3(v.cog) : '--', 'True', 244, 184, 224); box('HDOP', ok ? '0.9' : '--', '', 12, 270, 224); box('DATUM', 'WGS84', '', 244, 270, 224, 34);
      } else if (s.page === 'chart') {
        const m = chart(c, W, H, w, s.zoom, C); c.fillStyle = '#ffffffcc'; s.track.forEach(q => c.fillRect(m.X(q.x) - 1.5, m.Y(q.y) - 1.5, 3, 3));
        if (s.goto) { c.setLineDash([8, 6]); c.strokeStyle = '#ff7bd5'; c.lineWidth = 2; c.beginPath(); c.moveTo(m.X(s.from.x), m.Y(s.from.y)); c.lineTo(m.X(s.goto.x), m.Y(s.goto.y)); c.stroke(); c.setLineDash([]); }
        s.wps.forEach(q => { const x = m.X(q.x), y = m.Y(q.y); c.fillStyle = q.n === 'MOB' ? '#ff4530' : '#ff7bd5'; c.fillRect(x - 6, y - 6, 12, 12); txt(c, q.n, x + 11, y + 6, 18, '#fff'); });
        if (ok) { shipMark(c, W / 2, H / 2, w.own.hdg, '#fff', 11, 1); c.strokeStyle = '#8ff0b8'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + 50 * Math.sin(v.cog * RAD), H / 2 - 50 * Math.cos(v.cog * RAD)); c.stroke(); }
        head('CHART'); if (s.goto) { const g = leg(); c.fillStyle = '#04141acc'; c.fillRect(0, H - 40, W, 40); txt(c, `${s.goto.n}  BRG ${deg3(g.brg)}  DTG ${g.rng.toFixed(2)} NM  COG ${deg3(v.cog)}`, 12, H - 12, 24, '#fff'); }
        else txt(c, `${(100 / s.zoom).toFixed(1)} NM`, 64, H - 18, 18, '#fff', 'center'), c.fillStyle = '#fff', c.fillRect(14, H - 12, 100, 3);
      } else if (s.page === 'steer') {
        head(s.goto ? 'STEER TO ' + s.goto.n : 'STEER'); if (!s.goto || !ok) { txt(c, s.goto ? 'NO POSITION' : 'NO DESTINATION', W / 2, 190, 34, '#ffb08a', 'center'); }
        else {
          const g = leg(), w3 = 148; box('BRG', deg3(g.brg), 'T', 12, 44, w3); box('DTG', g.rng.toFixed(2), 'NM', 166, 44, w3); box('TTG', g.ttg ? `${pad(g.ttg / 60)}:${pad(g.ttg % 60)}` : '--:--', 'h:m', 320, 44, w3);
          box('COG', deg3(v.cog), 'T', 12, 130, w3); box('SOG', v.sog.toFixed(1), 'kn', 166, 130, w3); box('XTE', Math.abs(g.xte).toFixed(2), 'NM', 320, 130, w3);
          const x = W / 2 + clamp(g.xte / .25, -1, 1) * 200; c.strokeStyle = '#8fc4cf'; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(W / 2 + i * 50, 262); c.lineTo(W / 2 + i * 50, i ? 280 : 292); } c.moveTo(40, 280); c.lineTo(440, 280); c.stroke();
          shipMark(c, x, 262, 0, Math.abs(g.xte) > .1 ? '#ff7a55' : '#8ff0b8', 12, 1); txt(c, Math.abs(g.xte) < .015 ? 'ON TRACK' : g.xte > 0 ? '◀ STEER LEFT' : 'STEER RIGHT ▶', W / 2, 334, 27, '#fff', 'center');
        }
      } else {
        head('WAYPOINTS'); s.wps.slice(-6).forEach((q, k) => {
          const i = k + Math.max(0, s.wps.length - 6), y = 44 + k * 45; if (i === s.sel) { c.fillStyle = '#1d6474'; c.fillRect(6, y, W - 12, 41); }
          txt(c, q.n, 14, y + 28, 23, q === s.goto ? '#ff9ee0' : '#fff'); const e = s.edit?.wp === q && s.edit;
          if (e) { const f = e.d, str = f.slice(0, 2) + '°' + f.slice(2, 4) + '.' + f.slice(4, 7) + ' ' + f.slice(7, 10) + '°' + f.slice(10, 12) + '.' + f.slice(12), map = [0, 1, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15, 17, 18, 19]; c.font = F(27, 1); const cw = c.measureText('0').width; c.fillStyle = '#ff7a45'; c.fillRect(112 + map[e.i] * cw - 1, y + 5, cw + 2, 31); [...str].forEach((ch, j) => txt(c, ch, 112 + j * cw, y + 30, 27, '#fff', 'left', 1)); }
          else { const [a, b] = toLL(q.x, q.y); txt(c, `${fmtLat(a)} ${fmtLon(b)}`, W - 12, y + 28, 21, '#d4eef2', 'right', 1); }
        });
        txt(c, s.edit ? '◀▶ DIGIT   ▲▼ CHANGE   ENT SAVE' : 'ENT EDIT    GOTO NAVIGATE', W / 2, 345, 20, '#8fc4cf', 'center');
      }
      if (s.arrived && s.goto) { c.fillStyle = '#c93a08'; c.fillRect(60, 150, 360, 56); txt(c, 'ARRIVAL: ' + s.goto.n, W / 2, 188, 32, '#fff', 'center'); }
      if (s.msg) { c.fillStyle = '#e8b25c'; c.fillRect(90, 296, 300, 34); txt(c, s.msg, W / 2, 320, 22, '#111', 'center'); }
      if (s.jam) { c.fillStyle = '#c93a08'; c.fillRect(60, 296, 360, 36); txt(c, 'ALARM: LOST POSITION', W / 2, 321, 25, '#fff', 'center'); }
    }
    let acc = 0, tr = 0; draw();
    return {
      s, w, press, setFix() { s.on = true; s.t = 20; s.fix = 3; },
      tick(dt) {
        w.step(dt); if (s.on) { s.t += dt; const f = s.jam ? 0 : s.t > 8 ? 3 : s.t > 4.5 ? 2 : 0; if (f > s.fix) snd.beep(1500, 90); s.fix = f; }
        if ((tr += dt * w.speed) > 20) { tr = 0; s.track.push({ x: w.own.x, y: w.own.y }); if (s.track.length > 500) s.track.shift(); }
        if (s.goto && !s.arrived && w.rel(s.goto).rng < .1 && s.fix) { s.arrived = true; if (w.speed > 10) w.speed = 10; snd.alarm(); } else if (s.arrived && w.rel(s.goto).rng > .15) s.arrived = false;
        if ((acc += dt) > .1) { acc = 0; draw(); }
      }, leg
    };
  }

  const near = (a, lat, lon) => { const [x, y] = toXY(lat, lon); return Math.hypot(a.x - x, a.y - y) < .01; };
  DEV.push({
    id: 'gps', name: 'GPS', short: 'מיקום לווייני', title: 'GPS: מקלט ניווט לווייני',
    intro: 'קובע מיקום, מהירות ונתיב מעל הקרקע, ומנווט לנקודת ציון. כאן תפעיל מקלט, תזין נקודות, תנווט עם זרם צד ותתמודד עם אדם בים ועם שיבוש.',
    art: `<svg viewBox="0 0 130 100"><rect x="6" y="10" width="118" height="80" rx="9" fill="#2b3236"/><path d="M8 20a9 9 0 0 1 7-9H115a9 9 0 0 1 7 9" fill="none" stroke="#aab6ba" stroke-width="2"/><rect x="14" y="19" width="70" height="60" rx="3" fill="#0b3a4a"/><path d="M58 19H84V79H66C70 62 54 58 60 44S54 30 58 19Z" fill="#c9ae74"/><path d="M34 66l5-15 5 15z" fill="#fff"/><path d="M39 50 54 30" stroke="#ff7bd5" stroke-width="2" stroke-dasharray="4 3"/><circle cx="104" cy="34" r="12" fill="#111"/><circle cx="104" cy="34" r="5" fill="#59656a"/><path d="M92 54h24v7H92zM92 65h24v6H92z" fill="#59656a"/><path d="M92 75h24v6H92z" fill="#d8341f"/></svg>`,
    create, demo(s) { s.setFix(); s.s.page = 'chart'; },
    parts: {
      screen: ['מסך', 'חמישה דפים מתחלפים: לוויינים, מיקום, מפה, היגוי ונקודות ציון. בפינה העליונה תמיד מופיע מצב הקליטה: <bdi>NO FIX</bdi>, <bdi>2D</bdi> או <bdi>3D</bdi>. הסתכל עליו לפני שאתה סומך על המיקום.'],
      pwr: ['הפעלה', 'מדליק את המקלט. בהתנעה קרה המקלט צריך לקלוט לוויינים ולהוריד את נתוני המסלול שלהם, וזה נמשך מעשרות שניות ועד כמה דקות. כאן הזמן מקוצר.'],
      page: ['PAGE', 'מעביר בין הדפים לפי הסדר: <bdi>SATELLITES, POSITION, CHART, STEER, WAYPOINTS</bdi>.'],
      arrows: ['חצים ו-ENT', 'בדף נקודות הציון: ▲▼ לבחירה, <bdi>ENT</bdi> לעריכה. בזמן עריכה: ◀▶ מעביר ספרה, ▲▼ משנה אותה, <bdi>ENT</bdi> שומר.'],
      mark: ['MARK', 'שומר נקודת ציון חדשה במיקום הנוכחי ופותח אותה לעריכה. כך גם מזינים קואורדינטות שקיבלת בקשר או מהמפה.'],
      goto: ['GOTO', 'מתחיל ניווט לנקודה שנבחרה. המקלט מותח קו ישר מהמיקום ברגע הלחיצה עד ליעד, <b>בלי לבדוק מה נמצא בדרך</b>. את הקו בודקים במפה.'],
      mob: ['MOB', 'אדם בים. לחיצה ארוכה שומרת מיד את המיקום ומתחילה ניווט חזרה אליו. לוחצים קודם ומבררים אחר כך: במהירות 6 קשר הספינה מתרחקת כ-3 מטר בכל שנייה.'],
      zoom: ['ZOOM', 'משנה את קנה המידה של המפה. קנה מידה גדול לכניסה לנמל, קטן לתכנון. הגדלה לא מוסיפה דיוק למפה עצמה.'],
      helm: ['הגה וזמן', 'משנה את כיוון החרטום (<bdi>HDG</bdi>) ומאיץ את הזמן. הסימולטור מוסיף זרם צפונה, ולכן ה-<bdi>COG</bdi> שונה מה-<bdi>HDG</bdi>.']
    },
    learn: [
      ['איך זה עובד', '<p>לפחות 24 לוויינים מקיפים את כדור הארץ בגובה של כ-20,200 ק"מ. המקלט מודד כמה זמן נסע האות מכל לוויין ומחשב מרחק.</p><ul><li>3 לוויינים: מיקום דו-ממדי.</li><li>4 לוויינים: מיקום תלת-ממדי. הרביעי דרוש כדי לתקן את שעון המקלט.</li><li>דיוק אופייני: מטרים בודדים. עם תיקוני <bdi>SBAS</bdi> או <bdi>DGPS</bdi> טוב יותר.</li></ul>'],
      ['המושגים שחייבים להכיר', '<ul><li><bdi>SOG</bdi>: מהירות מעל הקרקע. הלוג מודד מהירות דרך המים.</li><li><bdi>COG</bdi>: כיוון התנועה בפועל מעל הקרקע.</li><li><bdi>HDG</bdi>: לאן החרטום מצביע. מקלט GPS רגיל לא יודע זאת.</li><li><bdi>BRG</bdi> ו-<bdi>DTG</bdi>: כיוון ומרחק ליעד.</li><li><bdi>XTE</bdi>: סטייה צידית מקו הנתיב.</li><li><bdi>TTG</bdi> ו-<bdi>ETA</bdi>: זמן שנותר ושעת הגעה משוערת.</li></ul>'],
      ['קואורדינטות ומרחק', '<p>הפורמט הימי הוא מעלות ודקות עשרוניות: <bdi>32°49.500\'N</bdi>. ‏49.500 הן דקות ואלפיות, לא שניות.</p><p>דקת <b>רוחב</b> אחת היא מייל ימי אחד (1,852 מטר). דקת אורך קצרה יותר ככל שמתרחקים מקו המשווה, ולכן מודדים מרחק רק בסולם הרוחב.</p>'],
      ['HDOP: איכות הגאומטריה', '<p>לוויינים מפוזרים היטב בשמיים נותנים ערך נמוך. עד 2 מצוין, מעל 5 כדאי לחשוד. הערך לא מגלה זיוף אותות.</p>'],
      ['ניווט עם זרם', '<p>אם מכוונים את החרטום ל-<bdi>BRG</bdi> והזרם דוחף הצידה, נוסעים בקשת ויוצאים מהנתיב. התיקון: לשנות הפלגה עד שה-<bdi>COG</bdi> שווה ל-<bdi>BRG</bdi>, ולשמור על <bdi>XTE</bdi> קרוב לאפס.</p>'],
      ['מקורות שגיאה', '<ul><li>החזרות ממבנים ומתרנים (<bdi>multipath</bdi>) ועיכוב ביונוספרה.</li><li><b>דאטום</b>: המקלט ב-<bdi>WGS-84</bdi> והמפה בדאטום אחר. ההפרש יכול להגיע למאות מטרים.</li><li><b>חסימה</b> (<bdi>jamming</bdi>): אובדן מיקום ואזעקה.</li><li><b>זיוף</b> (<bdi>spoofing</bdi>): מיקום שגוי שנראה תקין. תופעה מוכרת במזרח הים התיכון.</li></ul><p>לכן לא מסתמכים על GPS לבדו. מצליבים עם מכ"ם, כיווני מצפן, מד עומק והערכת מיקום (<bdi>DR</bdi>).</p>']
    ],
    missions: [
      { t: 'הדלקה וקבלת מיקום', brief: 'המקלט כבוי. הדלק אותו, המתן לקליטה תלת-ממדית ועבור לדף המיקום.', setup() { }, end: 'בדוק תמיד את מצב הקליטה לפני שאתה משתמש בנתון.',
        steps: [{ t: 'הדלק את המקלט', ok: s => s.s.on, hint: 'הלחצן הכתום PWR.' }, { t: 'המתן בדף הלוויינים עד 3D FIX', ok: s => s.s.fix === 3, hint: 'זה לוקח כמה שניות. שים לב לעמודות עוצמת האות.' }, { t: 'עבור לדף POSITION', ok: s => s.s.page === 'pos', hint: 'לחץ PAGE.' }, { t: 'החרטום ב-090° אבל ה-COG קטן יותר. מדוע?', ask: ['זרם דוחף את הספינה צפונה', 'המקלט עדיין מתחמם', 'הסטייה המגנטית של המצפן', 'ה-HDOP נמוך מדי'], hint: 'COG הוא התנועה מעל הקרקע, כולל זרם.' }] },
      { t: 'הזנת נקודת ציון וניווט אליה', brief: 'צור נקודת ציון ב-<bdi>32°52.500\'N 034°58.000\'E</bdi> והתחל לנווט אליה.', setup(s) { s.setFix(); s.s.page = 'pos'; }, end: 'במציאות: בדוק במפה שהקו הישר ליעד לא עובר ביבשה או במים רדודים.',
        steps: [{ t: 'לחץ MARK ליצירת נקודה חדשה', ok: s => s.s.wps.length > 2, hint: 'MARK יוצר נקודה במיקום הנוכחי ופותח עריכה.' }, { t: 'ערוך ל-<bdi>32°52.500\'N 034°58.000\'E</bdi> ושמור ב-ENT', ok: s => !s.s.edit && s.s.wps.some(p => near(p, 32.875, 34 + 58 / 60)), hint: 'החצים ימינה ושמאלה מזיזים את הסמן בין הספרות, למעלה ולמטה משנים. אם שמרת בטעות, ENT פותח שוב עריכה.' }, { t: 'התחל ניווט לנקודה', ok: s => s.s.goto && near(s.s.goto, 32.875, 34 + 58 / 60), hint: 'כשהנקודה מסומנת בדף WAYPOINTS, לחץ GOTO.' }, { t: 'מה ה-BRG לנקודה, במעלות?', num: s => s.leg().brg, tol: 3, wrap: true, hint: 'בדף STEER, המשבצת השמאלית העליונה.' }] },
      { t: 'שמירה על נתיב בזרם', brief: 'נווט ל-HAIFA כשזרם דוחף צפונה. הגע ליעד בלי לסטות יותר מ-0.1 מייל מהנתיב.', setup(s) { s.setFix(); s.s.page = 'wp'; s.w.speed = 10; }, end: 'כשה-COG שווה ל-BRG, תיקנת את הזרם. החרטום מצביע לצד שממנו בא הזרם.',
        steps: [{ t: 'בחר HAIFA והתחל ניווט', ok: s => s.s.goto?.n === 'HAIFA', hint: 'HAIFA כבר ברשימה. לחץ GOTO.' }, { t: 'כוון את ההגה כך שה-COG יהיה שווה ל-BRG (עד 3°)', ok: s => Math.abs(diff(s.w.vel().cog, s.leg().brg)) < 3 && Math.abs(diff(s.w.own.ord, s.w.own.hdg)) < 1, hint: 'בדף STEER השווה בין BRG ל-COG. הזרם דוחף צפונה, לכן צריך להפליג דרומה יותר מה-BRG.' }, { t: 'הגע ליעד עם XTE קטן מ-0.1 מייל', ok: s => s.s.arrived && Math.abs(s.leg().xte) < .1, hint: 'האץ זמן עם ×60 והאט ליד היעד. תקן לפי ההנחיה STEER LEFT/RIGHT.' }] },
      { t: 'אדם בים', brief: 'איש צוות נפל לים. סמן את המקום וחזור אליו עד 0.05 מייל (כ-90 מטר).', setup(s) { s.setFix(); s.s.page = 'chart'; s.s.zoom = 160; }, end: 'במקביל: צעקה "אדם בים", זריקת גלגל הצלה, תצפיתן שלא מוריד עין מהאדם, וקריאת מצוקה.',
        steps: [{ t: 'לחץ לחיצה ארוכה על MOB', ok: s => !!s.s.mob, hint: 'החזק כשנייה וחצי את הלחצן האדום.' }, { t: 'חזור לנקודת ה-MOB, עד 0.05 מייל', ok: s => s.s.mob && s.s.goto === s.s.mob && s.w.rel(s.s.mob).rng < .05 && Math.abs(diff(s.w.own.hdg, 90)) > 60, hint: 'סובב לכיוון ה-BRG שבתחתית המפה. ×10 מקצר את הדרך, אבל כל תיקון הגה משפיע חזק יותר.' }] },
      { t: 'מיקום שלא מסתדר', brief: 'אתה מפליג מול חיפה ומשהו במקלט לא נראה הגיוני. אתר את הבעיה והחלט מה לעשות.', noExam: true, setup(s) { s.setFix(); s.s.spoof = true; s.s.page = 'sat'; }, end: 'זיוף נראה כמו קליטה מצוינת. מה שמסגיר אותו הוא ההצלבה עם מקור אחר.',
        steps: [{ t: 'פתח את דף POSITION', ok: s => s.s.page === 'pos', hint: 'PAGE.' }, { t: 'באיזה קו רוחב המקלט טוען שאתה? (מעלות שלמות)', num: () => 33, tol: 0, hint: 'שתי הספרות הראשונות בשורה העליונה.' }, { t: 'חיפה נמצאת בקו רוחב 32°49\'. הקליטה 3D וה-HDOP מצוין. מה קרה?', ask: ['זיוף אותות (spoofing)', 'חסימה (jamming)', 'דאטום לא נכון', 'סוללה חלשה'], hint: 'בחסימה אין מיקום כלל. הפרש דאטום הוא מאות מטרים, לא עשרות מיילים.' }, { t: 'מה הפעולה הנכונה?', ask: ['לעבור למכ"ם, כיווני מצפן ו-DR, ולדווח', 'להמשיך לפי ה-GPS כי ה-HDOP נמוך', 'לכבות ולהדליק עד שיסתדר ולא לעשות דבר בינתיים', 'לתקן את נקודות הציון לפי המיקום החדש'], hint: 'עוברים למקורות שלא תלויים בלוויינים.' }] }
    ],
    quiz: [
      ['כמה לוויינים דרושים למיקום תלת-ממדי?', ['4', '2', '3', '6'], 'שלושה מספיקים לדו-ממד. הרביעי פותר את שגיאת שעון המקלט ומאפשר גם גובה.'],
      ['מה ההבדל בין COG ל-HDG?', ['COG הוא התנועה בפועל מעל הקרקע, HDG הוא כיוון החרטום', 'COG מגנטי ו-HDG אמיתי', 'אין הבדל, אלה שני שמות לאותו נתון', 'COG הוא הכיוון ליעד, HDG הוא הסטייה מהנתיב'], 'זרם ורוח גורמים לספינה לנוע לכיוון שונה מזה שהחרטום מצביע אליו.'],
      ['מה פירוש XTE של 0.20?', ['הספינה 0.2 מייל הצידה מקו הנתיב', 'נותרו 0.2 מייל ליעד', 'שגיאת המקלט היא 0.2 מייל', 'מהירות הזרם 0.2 קשר'], 'Cross Track Error הוא המרחק הניצב מקו הנתיב.'],
      ['כמה הם שלוש דקות של קו רוחב?', ['3 מיילים ימיים', '3 ק"מ', '1.5 מיילים ימיים', '180 מטר'], 'דקת רוחב אחת היא מייל ימי, 1,852 מטר.'],
      ['אדם נפל לים. מה עושים קודם ב-GPS?', ['לוחצים MOB מיד', 'מזינים ידנית את הקואורדינטות', 'עוברים לדף הלוויינים', 'מכבים את הניווט הפעיל'], 'כל שנייה מרחיקה את הספינה. MOB שומר את המיקום ומתחיל ניווט חזרה.'],
      ['המיקום ב-GPS מוסט בכ-200 מטר מהמפה, באופן קבוע. מה הסיבה הסבירה?', ['המפה והמקלט בדאטום שונה', 'יותר מדי לוויינים', 'ה-SOG גבוה מדי', 'סטייה מגנטית'], 'בדוק את הדאטום במפה מול הגדרת המקלט, בדרך כלל WGS-84.'],
      ['איך נראה זיוף GPS (spoofing)?', ['מיקום שגוי עם קליטה שנראית תקינה', 'מסך כבוי', 'אזעקת אובדן מיקום תמיד', 'רק ה-HDOP עולה'], 'בגלל זה מצליבים מיקום עם מכ"ם, כיוונים ומד עומק.'],
      ['BRG ליעד 090° ו-COG 080°. זרם דוחף צפונה. מה עושים?', ['פונים דרומה עד שה-COG שווה 090°', 'פונים צפונה', 'מאיטים', 'כלום, הסטייה תתאזן'], 'מתקנים אל תוך הזרם עד שהתנועה מעל הקרקע מצביעה ליעד.'],
      ['מה אומר HDOP של 0.9?', ['גאומטריית לוויינים טובה', 'המיקום אמין בוודאות', 'רק לוויין אחד נקלט', 'שגיאה של 0.9 מייל'], 'HDOP נמוך הוא גאומטריה טובה, אבל הוא לא מגן מזיוף או מדאטום שגוי.'],
      ['מה בודקים אחרי לחיצה על GOTO?', ['שהקו הישר ליעד לא עובר בסכנות', 'שה-SOG זהה ללוג', 'שהמקלט במצב 2D', 'שהסטייה המגנטית אפס'], 'המקלט מותח קו ישר ולא בודק עומק, יבשה או אזורים אסורים.'],
      ['מקלט GPS בסיסי, ספינה עומדת במקום. מה לא ניתן לדעת ממנו?', ['לאן מצביע החרטום', 'קו הרוחב', 'השעה', 'קו האורך'], 'לכיוון חרטום צריך מצפן או מצפן לווייני עם שתי אנטנות לפחות.']
    ]
  });
}
