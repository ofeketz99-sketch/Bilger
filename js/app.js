/* Router, learn / practice / exam screens, mission engine, progress. */
{
  const app = $('#app'), KEY = 'bridge-sim-v1';
  let prog = {}; try { prog = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const P = id => prog[id] ??= { parts: [], miss: [], exam: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { } };
  const ORDER = ['gps', 'compass', 'depth', 'log', 'pilot', 'wind', 'radar', 'plot', 'ais', 'vhf', 'dsc', 'navtex', 'epirb', 'sart', 'gmdss']; DEV.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const pct = d => { const p = P(d.id); return Math.round((p.parts.filter(k => d.parts[k]).length / Object.keys(d.parts).length * 25) + (p.miss.filter(i => i < d.missions.length).length / d.missions.length * 40) + Math.min(p.exam / 80, 1) * 35); };

  let sim = null, run = null;
  const mount = (d, host) => { sim?.destroy?.(); snd.hush(); host.innerHTML = '<div class="fit"></div>'; sim = d.create(host.firstChild); fit(host); return sim; };
  /* Desktop: scale the whole unit so it always fits the window. The size only ever shrinks while a unit is up, so nothing jumps. */
  const wide = matchMedia('(min-width:941px)'); let ro;
  function fit(host) {
    ro?.disconnect(); const f = host.firstChild; let W = 0, H = 0, seen = '';
    const box = () => { const p = getComputedStyle(host); return [host.clientWidth - parseFloat(p.paddingLeft) * 2, host.clientHeight - parseFloat(p.paddingTop) * 2]; };
    const place = () => { const [w, h] = box(), k = Math.min(w / W, h / H, 1.5); f.style.transform = `translate(${(w - W * k) / 2}px,${Math.max(0, (h - H * k) / 2)}px) scale(${k})`; };
    const full = () => {
      if (!wide.matches) { f.style.cssText = ''; W = 0; return; }
      const [w, h] = box(); let best = 0; if (w < 50 || h < 50) return;
      for (const t of [680, 760, 840, 920, 1000, 1100, 1200, 1320]) { f.style.width = t + 'px'; sim?.tick?.(0); if (f.scrollWidth > t + 2) continue; const y = f.offsetHeight, k = Math.min(w / t, h / y); if (k > best * 1.01) { best = k; W = t; H = y; } }
      f.style.width = W + 'px'; place();
    };
    full(); ro = new ResizeObserver(() => { const k = host.clientWidth + 'x' + host.clientHeight; if (k !== seen) { seen = k; full(); } else if (W && f.offsetHeight > H + 1) { H = f.offsetHeight; place(); } });
    seen = host.clientWidth + 'x' + host.clientHeight; ro.observe(host); ro.observe(f); document.fonts?.ready.then(() => host.isConnected && host.firstChild === f && full());
  }
  let last = performance.now(), acc = 0;
  function frame(dt) {
    if (sim) sim.tick?.(dt);
    acc += dt; if (acc > .15) { acc = 0; run?.check(); }
  }
  (function loop(t) { const dt = clamp((t - last) / 1000, 0, .1); last = t; frame(dt); requestAnimationFrame(loop); })(last);
  window.__sim = { get sim() { return sim; }, get run() { return run; }, frame };

  /* ---------- mission runner. exam=true hides the procedure ---------- */
  function mission(d, m, box, host, { exam, onDone }) {
    const s = mount(d, host); m.setup?.(s);
    let i = -1, dead = false, mistakes = 0;
    const now = el('<div class="now" role="status"></div>'), list = el('<ol class="steps"></ol>');
    box.bar.replaceChildren(now); box.side.replaceChildren(list);
    if (exam) list.hidden = true; else list.innerHTML = m.steps.map(x => `<li>${x.t}</li>`).join('');
    const err = t => { mistakes++; const e = $('.err', now); if (e) e.textContent = t; snd.beep(300, 160); };
    function next() {
      i++; $$('li', list).forEach((l, k) => l.className = k < i ? 'd' : k === i ? 'c' : '');
      if (i >= m.steps.length) {
        dead = true; if (run === me) run = null; snd.beep(1200, 90); snd.beep(1700, 140, .06, .12);
        if (!exam) { now.className = 'now win'; now.innerHTML = `<b>התרגיל הושלם${mistakes ? ` (עם ${mistakes === 1 ? 'טעות אחת' : mistakes + ' טעויות'})` : ' ללא טעויות'}</b><p>${m.end || ''}</p>`; }
        return onDone(true, mistakes);
      }
      const x = m.steps[i]; x.on?.(s); draw(x); now.scrollTop = 0; const sd = now.closest('.side'); if (sd) sd.scrollTop = 0;
    }
    function draw(x) {
      const quiet = exam && x.ok;
      now.innerHTML = quiet ? `<b>${m.brief}</b><p class="hint">בצע את המשימה במכשיר. שלבים שהושלמו: ${i} מתוך ${m.steps.length}</p><p class="err"></p>`
        : `<b>${x.t}</b>${exam ? '' : `<p class="hint">${i === 0 ? m.brief : ''}</p>`}<div class="in"></div><p class="err"></p>`;
      const box = $('.in', now);
      if (x.ask) {
        box.className = 'opts'; box.append(...shuffle(x.ask.map((t, k) => { const b = el(`<button>${t}</button>`); b.onclick = () => { if (k === 0) next(); else { b.classList.add('wrong'); b.disabled = true; err(x.hint || 'לא מדויק. נסה שוב.'); } }; return b; })));
      } else if (x.num) {
        const f = el('<form class="row"><input id="num" inputmode="decimal" autocomplete="off" aria-label="תשובה מספרית"><button class="btn">בדיקה</button></form>');
        f.onsubmit = e => { e.preventDefault(); const v = parseFloat(f.num.value), a = x.num(s); if (!isNaN(v) && Math.abs(x.wrap ? diff(v, a) : v - a) <= (x.tol || 0)) next(); else err(isNaN(v) ? 'הקלד מספר.' : (x.hint || 'לא מדויק. נסה שוב.')); };
        box.append(f);
      } else if (x.say) {
        let n = 0; const out = el('<p class="said"></p>'), g = el('<div class="say"></div>');
        const all = [...x.say.map((p, k) => [p, k]), ...(x.decoy || []).map(p => [p, -1])];
        g.append(...shuffle(all).map(([p, k]) => {
          const b = el(`<button>${p[0]}</button>`);
          b.onclick = () => {
            const bad = x.cond?.(s); if (bad) return err(bad);
            if (k === n || (k >= 0 && x.say[k][0] === x.say[n][0])) { n++; b.remove(); s.say?.(p[0]); out.insertAdjacentHTML('beforeend', `${p[0]} <small>${exam ? '' : p[1] || ''}</small><br>`); $('.err', now).textContent = ''; if (n === x.say.length) setTimeout(() => !dead && next(), 500); }
            else err(k < 0 ? (p[1] || 'המשפט הזה לא שייך להודעה.') : 'לא בסדר הנכון. מה אומרים קודם?');
          };
          return b;
        }));
        box.append(out, g);
      }
      if (!exam && x.hint) {
        const h = el('<button class="btn alt">רמז</button>'); h.onclick = () => h.replaceWith(el(`<p class="hint">${x.hint}</p>`)); now.append(h);
      }
    }
    const me = {
      check() { let g = 0; while (!dead && i >= 0 && m.steps[i]?.ok && g++ < 20) { let r; try { r = m.steps[i].ok(s); } catch (e) { r = false; } if (!r) break; snd.beep(1500, 40, .03); next(); } },
      stop() { dead = true; }, skip: next
    };
    run = me; next(); return me;
  }

  /* ---------- screens ---------- */
  function home() {
    app.innerHTML = `<section class="bridge">${BRIDGE}<div class="ttl"><h1>כל הגשר, לפי חומר הכיתה</h1><p>15 תחנות. בחר אחת, למד מה עושה כל לחצן, הפעל אותו במשימות והיבחן.</p></div>
      <div class="console"><div>${DEV.map(d => `<a class="mini" href="#${d.id}">${d.art}<b>${d.name}</b><small>${d.short}</small><i title="התקדמות ${pct(d)}%"><u style="width:${pct(d)}%"></u></i></a>`).join('')}</div></div></section>
      <section class="how"><div><h2>איך מתרגלים</h2><ol>
      <li><b>לימוד.</b> לחץ על כל חלק במכשיר כדי לקבל הסבר, והמכשיר עובד גם כאן, אז אפשר לשחק חופשי. ההסברים מהכיתה נמצאים בלשונית "חומר לימוד".</li>
      <li><b>תרגול.</b> משימות שלב אחר שלב. הסימולטור בודק מה עשית בפועל: איזה ערוץ, איזה טווח, לאיזה כיוון הגעת.</li>
      <li><b>מבחן.</b> שאלות עיוניות ומשימות הפעלה בלי הוראות. ציון עובר: 80.</li></ol>
      <p>כפתורים סיבוביים: גרור, גלגל, או לחץ בצד ימין או שמאל של הכפתור.</p></div>
      <div class="final"><h2>מבחן מסכם</h2><p>30 שאלות מעורבות, שתיים מכל תחנה. מתאים לרגע שלפני הבחינה האמיתית.${prog.final ? ` הציון הטוב ביותר שלך: ${prog.final}.` : ''}</p><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#final">התחל מבחן מסכם</a><h2 style="margin-top:30px">שאלות רספ"ן</h2><p>178 שאלות מהמסמך "נווט ב' (מכשירים)": תרגול אקראי, מבחן של 50 עם ציון, ורשימת הטעויות שלך.</p><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="raspan.html">פתח את השאלות</a></div></section>`;
  }

  function frameFor(d, tab) {
    document.body.classList.toggle('fixed', tab !== '-notes' && tab !== '-exam');
    const T = [['', 'הכרת המכשיר'], ['-notes', 'חומר לימוד'], ['-practice', 'תרגול'], ['-exam', 'מבחן']];
    app.innerHTML = `<div class="dh"><h1>${d.name}</h1><nav class="tabs" aria-label="מצב">${T.map(([k, n]) => `<a href="#${d.id}${k}"${k === tab ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav></div><div id="body"></div>`;
    return $('#body');
  }
  function learn(d) {
    const b = frameFor(d, ''), p = P(d.id), names = Object.entries(d.parts);
    b.innerHTML = `<div class="work"><div class="stage hot" id="stage"></div><aside class="side"><div class="expl" aria-live="polite"></div><p>לחץ על חלק במכשיר או בחר מהרשימה.</p><div class="chips">${names.map(([k, v]) => `<button data-c="${k}">${v[0]}</button>`).join('')}</div></aside></div>`;
    const st = $('#stage'); mount(d, st); d.demo?.(sim);
    const show = (k, outline) => {
      if (!d.parts[k]) return;
      $$('.pick', st).forEach(e => e.classList.remove('pick')); if (outline) $(`[data-part="${k}"]`, st)?.classList.add('pick');
      $('.expl', b).scrollTop = 0; $('.expl', b).innerHTML = `<h3>${d.parts[k][0]}</h3><p>${d.parts[k][1]}</p>`;
      if (!p.parts.includes(k)) { p.parts.push(k); save(); }
      $$('[data-c]', b).forEach(c => { c.classList.toggle('on', c.dataset.c === k); c.classList.toggle('seen', p.parts.includes(c.dataset.c)); });
    };
    st.addEventListener('click', e => { const q = e.target.closest('[data-part]'); if (q) show(q.dataset.part); });
    $('.chips', b).onclick = e => e.target.dataset.c && show(e.target.dataset.c, true);
    show(names[0][0]);
  }
  function notes(d) {
    frameFor(d, '-notes').innerHTML = `<div class="lead"><h2>${d.title}</h2><p>${d.intro}</p></div><div class="lessons">${d.learn.map(([h, t]) => `<section><h2>${h}</h2>${t}</section>`).join('')}</div>`;
  }
  function practice(d, n) {
    const b = frameFor(d, '-practice'), p = P(d.id);
    b.innerHTML = `<div class="work"><div class="stage" id="stage"></div><aside class="side"><div id="bar"></div><div id="sd"></div><h2>משימות</h2><ul class="mlist">${d.missions.map((m, i) => `<li><button data-m="${i}">${m.t}</button></li>`).join('')}</ul><button class="btn alt" id="again">התחל את המשימה מחדש</button></aside></div>`;
    let cur;
    const mark = () => $$('.mlist [data-m]', b).forEach(x => { x.classList.toggle('on', +x.dataset.m === cur); x.classList.toggle('done', p.miss.includes(+x.dataset.m)); });
    const go = i => {
      cur = i; mark(); run?.stop(); $('.side', b).scrollTop = 0;
      mission(d, d.missions[i], { bar: $('#bar'), side: $('#sd') }, $('#stage'), {
        onDone() {
          if (!p.miss.includes(i)) { p.miss.push(i); save(); } mark();
          const nx = el(`<button class="btn">${i + 1 < d.missions.length ? 'למשימה הבאה' : 'למבחן'}</button>`); nx.onclick = () => i + 1 < d.missions.length ? go(i + 1) : location.hash = d.id + '-exam'; $('#bar .now').append(nx);
        }
      });
    };
    $('.mlist', b).onclick = e => e.target.dataset.m && go(+e.target.dataset.m); $('#again').onclick = () => go(cur);
    const first = d.missions.findIndex((_, i) => !p.miss.includes(i)); go(n ?? (first < 0 ? 0 : first));
  }
  /* items: {q,opts,why} or {m,d} for hands-on tasks */
  function exam(b, items, head, onScore, back) {
    let i = 0; const res = [], t0 = Date.now();
    const intro = () => {
      const pr = items.filter(x => x.m).length;
      b.innerHTML = `<div class="quiz"><h2>${head}</h2><p>${items.length - pr} שאלות עיוניות${pr ? ` ו-${pr} משימות הפעלה. כל משימה שווה שתי שאלות, ובמהלכה לא מוצגות הוראות` : ''}. ציון עובר: 80. ההסברים מופיעים אחרי כל תשובה.</p><button class="btn" id="go">התחל</button></div>`;
      $('#go').onclick = show;
    };
    const step = () => `<div class="bar"><u style="width:${i / items.length * 100}%"></u></div><p>${i + 1} מתוך ${items.length}</p>`;
    function show() {
      run?.stop(); run = null; if (i >= items.length) return end();
      const x = items[i]; document.body.classList.toggle('fixed', !!x.m);
      if (x.m) {
        b.innerHTML = `<div class="work"><div class="stage" id="stage"></div><aside class="side">${step()}<div id="bar"></div><h2>משימת הפעלה</h2><p>עד 3 טעויות מותרות.</p><div id="sd"></div><button class="btn alt" id="give">ותר על המשימה</button></aside></div>`;
        const fin = ok => { res.push({ x, ok, w: 2 }); run?.stop(); run = null; sim?.destroy?.(); sim = null; snd.hush(); document.body.classList.remove('fixed'); b.innerHTML = `<div class="quiz">${step()}<h2>${ok ? 'המשימה בוצעה' : 'המשימה לא הושלמה'}</h2><p>הנוהל המלא:</p><ol>${x.m.steps.map(s => `<li>${s.t}</li>`).join('')}</ol><button class="btn" id="nx">המשך</button></div>`; $('#nx').onclick = () => { i++; show(); }; };
        mission(x.d, x.m, { bar: $('#bar'), side: $('#sd') }, $('#stage'), { exam: true, onDone: (_, mist) => fin(mist <= 3) });
        $('#give').onclick = () => fin(false); scrollTo(0, 0); return;
      }
      sim?.destroy?.(); sim = null;
      b.innerHTML = `<div class="quiz">${step()}<h2>${x.q[0]}</h2><div class="opts"></div><div id="wy" aria-live="polite"></div></div>`;
      const bs = x.q[1].map((t, k) => { const o = el(`<button>${t}</button>`); o.k = k; o.onclick = () => { res.push({ x, ok: k === 0, w: 1, a: t }); bs.forEach(z => { z.disabled = true; if (z.k === 0) z.classList.add('good'); }); if (k) o.classList.add('wrong'); snd.beep(k ? 300 : 1500, 110); $('#wy').innerHTML = `<div class="why"><b>${k ? 'לא נכון.' : 'נכון.'}</b> ${x.q[2]}</div><button class="btn" id="nx">המשך</button>`; $('#nx').onclick = () => { i++; show(); }; $('#nx').focus({ preventScroll: true }); }; return o; });
      $('.opts', b).append(...shuffle(bs));
    }
    function end() {
      document.body.classList.remove('fixed');
      const tot = res.reduce((s, r) => s + r.w, 0), sc = Math.round(res.reduce((s, r) => s + (r.ok ? r.w : 0), 0) / tot * 100), bad = res.filter(r => !r.ok), sec = (Date.now() - t0) / 1000;
      onScore(sc);
      b.innerHTML = `<div class="quiz"><div class="score">${sc}</div><h2>${sc >= 80 ? 'עברת' : 'עוד לא עברת. ציון עובר הוא 80.'}</h2><p>זמן: <bdi>${pad(sec / 60)}:${pad(sec % 60)}</bdi></p><div class="row"><button class="btn" id="re">מבחן חדש</button><a class="btn alt" style="display:inline-flex;align-items:center;text-decoration:none" href="#${back}">חזרה</a></div>${bad.length ? `<h2>לחזור על</h2><ul class="review">${bad.map(r => r.x.m ? `<li><b>${r.x.m.t}</b><br>משימת הפעלה שלא הושלמה.</li>` : `<li><b>${r.x.q[0]}</b><br>תשובה נכונה: ${r.x.q[1][0]}<br>${r.x.q[2]}</li>`).join('')}</ul>` : ''}</div>`;
      $('#re').onclick = route; scrollTo(0, 0);
    }
    intro();
  }
  function devExam(d) {
    const p = P(d.id), b = frameFor(d, '-exam');
    exam(b, [...shuffle(d.quiz).slice(0, 8).map(q => ({ q })), ...shuffle(d.missions.filter(m => !m.noExam)).slice(0, 2).map(m => ({ m, d }))], `מבחן: ${d.name}${p.exam ? `. הציון הטוב ביותר: ${p.exam}` : ''}`, s => { p.exam = Math.max(p.exam, s); save(); }, d.id);
  }
  function finalExam() {
    app.innerHTML = '<div id="body"></div>';
    exam($('#body'), shuffle(DEV.flatMap(d => shuffle(d.quiz).slice(0, 2))).map(q => ({ q })), 'מבחן מסכם על כל המכשירים', s => { prog.final = Math.max(prog.final || 0, s); save(); }, 'home');
  }
  function route() {
    run?.stop(); run = null; sim?.destroy?.(); sim = null; snd.hush(); ro?.disconnect(); document.body.classList.remove('fixed');
    const h = location.hash.slice(1), [id, mode] = h.split('-'), d = DEV.find(x => x.id === id);
    $('#nav').innerHTML = DEV.map(x => `<a href="#${x.id}"${x === d ? ' aria-current="page"' : ''}>${x.name}</a>`).join('') + '<a href="raspan.html">שאלות רספ"ן</a>';
    if (d) mode === 'practice' ? practice(d) : mode === 'notes' ? notes(d) : mode === 'exam' ? devExam(d) : learn(d); else if (h === 'final') finalExam(); else home();
    const c = $('#nav [aria-current]'); if (c) { const n = $('#nav'); n.scrollLeft += c.getBoundingClientRect().left - n.getBoundingClientRect().left - 40; }
    scrollTo(0, 0);
  }
  $('#mute').onclick = e => { snd.mute = !snd.mute; if (snd.mute) snd.hush(); e.target.textContent = snd.mute ? 'צליל כבוי' : 'צליל פועל'; e.target.setAttribute('aria-pressed', snd.mute); };

  /* View from the wheelhouse at first light: Carmel ridge, a coaster, the bow. */
  const BRIDGE = `<svg viewBox="0 0 1400 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc3c6"/><stop offset=".62" stop-color="#f7d9b4"/><stop offset="1" stop-color="#ffb487"/></linearGradient>
    <linearGradient id="se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a98a"/><stop offset=".16" stop-color="#4f8f95"/><stop offset="1" stop-color="#0d4a52"/></linearGradient>
    <linearGradient id="fr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#596267"/><stop offset=".3" stop-color="#363d41"/><stop offset="1" stop-color="#1d2225"/></linearGradient>
    <linearGradient id="dk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfaf4"/><stop offset="1" stop-color="#b9c4c4"/></linearGradient></defs>
    <rect width="1400" height="300" fill="url(#sk)"/><circle cx="395" cy="262" r="38" fill="#fff3dc"/><circle cx="395" cy="262" r="90" fill="#fff3dc" opacity=".25"/>
    <path d="M0 292V262C90 250 150 246 230 236S380 214 470 206 600 210 660 236 760 284 850 292Z" fill="#a98f8b"/><path d="M0 292V276C120 262 240 262 330 250S500 232 560 248 640 286 700 292Z" fill="#6f7475"/>
    <path d="M285 292v-40h7v-9h10v9h7v40z" fill="#fff"/><path d="M290 243h14l-7-8z" fill="#c93a08"/>
    <rect y="290" width="1400" height="230" fill="url(#se)"/>
    <path d="M330 296h130l-14 6H350zM300 312h190l-30 7H330zM340 332h120l-20 7h-80z" fill="#ffe3c2" opacity=".8"/>
    <path d="M900 306h170M1100 330h210M80 345h170M960 352h120M700 326h90M180 376h120M1180 380h160" stroke="#d6ecea" stroke-width="3" opacity=".45"/>
    <g transform="translate(560 238)"><path d="M0 40H210L196 62H16Z" fill="#7c2413"/><path d="M0 40H210L206 47H4Z" fill="#a8391d"/><path d="M12 8h30v32H12z" fill="#fff"/><path d="M34 8h8v32h-8z" fill="#c3cccc"/><path d="M16 14h22v5H16z" fill="#234"/><path d="M20-6h9V8h-9z" fill="#ff7a45"/><path d="M54 22h34v18H54zM92 14h34v26H92zM130 24h34v16h-34z" fill="#2c7f86"/><path d="M54 22h34v8H54zM130 24h34v8h-34z" fill="#e8b25c"/><path d="M80 22h8v18h-8zM118 14h8v26h-8zM156 24h8v16h-8z" fill="#0004"/></g>
    <path d="M430 520C500 440 620 384 700 360 780 384 900 440 970 520Z" fill="url(#dk)"/><path d="M700 360C780 384 900 440 970 520H905C850 460 770 400 700 372Z" fill="#8fa0a1"/><path d="M700 372V520" stroke="#93a3a4" stroke-width="3"/><path d="M455 498C540 420 640 376 700 352 760 376 860 420 945 498" fill="none" stroke="#fff" stroke-width="5"/><path d="M560 430v26M630 390v24M770 390v24M840 430v26M700 352v-34" stroke="#fff" stroke-width="5"/>
    <path d="M0 0H1400V22H0ZM0 0H26V520H0ZM1374 0H1400V520H1374ZM452 0H474V520H452Z" fill="url(#fr)"/><path d="M26 22H1374V28H26Z" fill="#0004"/>
    </svg>`;
  addEventListener('hashchange', route); route();
}
