/* app.js - the app: lesson map, lessons, quizzes, spaced-repetition practice,
   mock exam, badges and saved progress (localStorage). Grade 4 edition. */
(function () {
  'use strict';
  const M = window.Music, N = window.Notation, Q = window.Questions, LESSONS = window.LESSONS;
  const $app = document.getElementById('app');
  const STORE_KEY = 'grade4-theory-progress-v1'; // separate from the Grade 1 and 2 sites, so progress never clashes
  const DAY = 24 * 60 * 60 * 1000;
  // Leitner boxes: how long until a skill comes back for review
  const BOX_WAIT = [0, 0, 1 * DAY, 3 * DAY, 7 * DAY, 14 * DAY];

  // ---------------- saved progress ----------------
  let memoryStore = null;
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = memoryStore; }
    return Object.assign({
      name: '', xp: 0, streak: 0, lastDay: '', lessons: {}, srs: {}, badges: [],
      practiceCount: 0, examBest: null, papers: {}, settings: { sound: true, unlockAll: false }
    }, s || {});
  }
  let S = load();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { memoryStore = S; }
  }
  M.Sound.enabled = S.settings.sound !== false;

  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function touchStreak() {
    const t = today();
    if (S.lastDay === t) return;
    const y = new Date(Date.now() - DAY);
    const yesterday = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak = S.lastDay === yesterday ? S.streak + 1 : 1;
    S.lastDay = t;
  }

  function lessonState(id) { return S.lessons[id] || (S.lessons[id] = { seen: false, stars: 0, best: 0, attempts: 0 }); }
  function isUnlocked(i) {
    if (S.settings.unlockAll || i === 0) return true;
    return (S.lessons[LESSONS[i - 1].id] || {}).stars >= 1;
  }
  function totalStars() { return LESSONS.reduce((a, l) => a + ((S.lessons[l.id] || {}).stars || 0), 0); }
  function completedCount() { return LESSONS.filter(l => (S.lessons[l.id] || {}).stars >= 1).length; }

  // ---------------- spaced repetition ----------------
  function recordSkill(skill, correct) {
    const r = S.srs[skill] || (S.srs[skill] = { box: 1, due: 0, right: 0, wrong: 0 });
    if (correct) { r.box = Math.min(5, r.box + 1); r.right++; }
    else { r.box = 1; r.wrong++; }
    r.due = Date.now() + BOX_WAIT[r.box];
  }
  function startedSkills() {
    const set = [];
    LESSONS.forEach(l => { if ((S.lessons[l.id] || {}).attempts > 0) l.skills.forEach(s => { if (!set.includes(s)) set.push(s); }); });
    return set;
  }
  function dueSkills() {
    const now = Date.now();
    return startedSkills().filter(s => S.srs[s] && S.srs[s].due <= now)
      .sort((a, b) => S.srs[a].box - S.srs[b].box || S.srs[a].due - S.srs[b].due);
  }

  // ---------------- badges ----------------
  const BADGES = [
    { id: 'first', icon: '🐣', name: 'First Steps', desc: 'Finish your first lesson quiz', test: () => completedCount() >= 1 },
    { id: 'five', icon: '🎒', name: 'Explorer', desc: 'Finish 5 lessons', test: () => completedCount() >= 5 },
    { id: 'half', icon: '🚀', name: 'Halfway Hero', desc: `Finish ${Math.ceil(LESSONS.length / 2)} lessons`, test: () => completedCount() >= Math.ceil(LESSONS.length / 2) },
    { id: 'all', icon: '👑', name: 'Theory Champion', desc: 'Finish every lesson', test: () => completedCount() >= LESSONS.length },
    { id: 'perfect', icon: '💯', name: 'Perfect!', desc: 'Get every question right first time in a quiz', test: () => S._perfect },
    { id: 'stars20', icon: '🌟', name: 'Star Collector', desc: 'Collect 20 stars', test: () => totalStars() >= 20 },
    { id: 'minor', icon: '🌙', name: 'Minor Explorer', desc: 'Get 2 or more stars in New Minor Keys', test: () => ((S.lessons['new-minors'] || {}).stars || 0) >= 2 },
    { id: 'harmony', icon: '🎼', name: 'Harmony Hero', desc: 'Get 2 or more stars in Writing for SATB', test: () => ((S.lessons['satb'] || {}).stars || 0) >= 2 },
    { id: 'detective', icon: '🕵️', name: 'Super Sleuth', desc: 'Get 3 stars as a Music Detective', test: () => ((S.lessons['analysis'] || {}).stars || 0) >= 3 },
    { id: 'stars-all', icon: '🌌', name: 'Galaxy of Stars', desc: `Collect all ${LESSONS.length * 3} stars`, test: () => totalStars() >= LESSONS.length * 3 },
    { id: 'streak3', icon: '🔥', name: 'On Fire', desc: 'Practise 3 days in a row', test: () => S.streak >= 3 },
    { id: 'streak7', icon: '🌋', name: 'Unstoppable', desc: 'Practise 7 days in a row', test: () => S.streak >= 7 },
    { id: 'practice5', icon: '🔁', name: 'Practice Pro', desc: 'Do 5 practice sessions', test: () => S.practiceCount >= 5 },
    { id: 'xp500', icon: '💎', name: '500 Points', desc: 'Earn 500 points', test: () => S.xp >= 500 },
    { id: 'exam', icon: '🎓', name: 'Exam Ready', desc: 'Pass the mock exam (60% or more)', test: () => S.examBest !== null && S.examBest >= 60 },
    { id: 'distinction', icon: '🏆', name: 'Distinction!', desc: 'Score 87% or more in the mock exam', test: () => S.examBest !== null && S.examBest >= 87 }
  ];
  function checkBadges() {
    const fresh = [];
    BADGES.forEach(b => { if (!S.badges.includes(b.id) && b.test()) { S.badges.push(b.id); fresh.push(b); } });
    delete S._perfect;
    save();
    return fresh;
  }

  // ---------------- tiny DOM helpers ----------------
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    }
    kids.flat().forEach(k => { if (k === null || k === undefined || k === false) return; e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    return e;
  }
  function visual(v) {
    if (!v) return null;
    if (v.staff) return N.renderStaff(v.staff);
    if (v.grand) return N.renderGrand(v.grand);
    if (v.kb) return N.keyboard(v.kb);
    if (v.html) return v.html === 'circle' ? circleOfFifths() : h('div', { html: v.html });
    if (v.pieces) return h('div', { class: 'piece' }, v.pieces.map((sp, i) => h('figure', null, N.renderStaff(Object.assign({ width: 900 }, sp)), h('figcaption', null, sp.caption || (i === 0 ? 'Bars 1–4' : 'Bars 5–8')))), v.extra ? visual(v.extra) : null);
    return null;
  }
  function screen(cls, ...kids) { $app.innerHTML = ''; const s = h('main', { class: 'screen ' + cls }, ...kids); $app.appendChild(s); window.scrollTo(0, 0); return s; }
  function go(hash) { location.hash = hash; }
  const PRAISE = ['Brilliant! 🌟', 'You rock! 🎸', 'Super star! ⭐', 'Amazing! 🎉', 'Hoo-ray! 🦉', 'Spot on! 🎯', 'Fantastic! 🚀', 'Nailed it! 🔨', 'Wonderful! 🌈', 'Yes! 🙌'];
  const OOPS = ['Not quite! Let\'s look together 👀', 'Nearly! Here\'s how it works:', 'Oops! No worries, mistakes help us learn 💪', 'Good try! Look at this:'];

  function confetti(n) {
    const box = h('div', { class: 'confetti' });
    const colors = ['#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6'];
    for (let i = 0; i < (n || 80); i++) {
      const c = h('i');
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = Math.random() * 0.6 + 's';
      c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4000);
  }
  function toast(html) {
    const t = h('div', { class: 'toast', html });
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 20);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3500);
  }

  // ---------------- top bar ----------------
  function topbar(back) {
    return h('header', { class: 'topbar' },
      back ? h('button', { class: 'icon-btn', 'aria-label': 'Back to map', onclick: () => go('#/') }, '🗺️') : h('span', { class: 'logo' }, '🦉'),
      h('div', { class: 'brand' }, back ? '' : 'Music Theory Quest', back ? null : h('span', { class: 'grade-tag' }, 'Grade 4')),
      h('div', { class: 'stats' },
        h('span', { class: 'pill', title: 'Stars' }, '⭐ ' + totalStars()),
        h('span', { class: 'pill', title: 'Points' }, '💎 ' + S.xp),
        h('span', { class: 'pill', title: 'Day streak' }, '🔥 ' + (S.streak || 0)),
        h('button', { class: 'icon-btn', 'aria-label': 'Settings', onclick: () => go('#/settings') }, '⚙️')
      )
    );
  }

  // ---------------- HOME / MAP ----------------
  function home() {
    if (!S.name) return askName();
    const due = dueSkills();
    const nextIdx = LESSONS.findIndex((l, i) => isUnlocked(i) && !((S.lessons[l.id] || {}).stars >= 1));
    const next = nextIdx >= 0 ? LESSONS[nextIdx] : null;
    const s = screen('home', topbar(false));
    const hero = h('section', { class: 'hero' },
      h('div', { class: 'owl bob' }, '🦉'),
      h('div', { class: 'bubble' },
        h('h1', null, `Hi ${S.name}!`),
        h('p', { html: next ? `Ready for <b>${next.emoji} ${next.title}</b>?` : 'You finished every lesson! Try the mock exam 🎓' })
      )
    );
    const actions = h('section', { class: 'actions' },
      next ? h('button', { class: 'big-btn go', onclick: () => go('#/lesson/' + next.id) }, '▶ ', (S.lessons[next.id] || {}).seen ? 'Continue' : 'Start', ': ', next.title) : null,
      h('button', { class: 'big-btn practice' + (due.length ? ' glow' : ''), onclick: () => go('#/practice') },
        '🔁 Practice', h('small', null, due.length ? `${due.length} skill${due.length > 1 ? 's' : ''} ready to review` : 'Keep your skills fresh')),
      h('button', { class: 'big-btn exam', onclick: () => go('#/exam') }, '🎓 Mock Exam', h('small', null, S.examBest !== null ? `Best: ${S.examBest}%` : 'Try a practice test')),
      h('button', { class: 'big-btn papers', onclick: () => go('#/papers') }, '📝 Past Papers', h('small', null, 'Exam-style papers')),
      h('button', { class: 'big-btn badges', onclick: () => go('#/badges') }, '🏅 Badges', h('small', null, `${S.badges.length} of ${BADGES.length}`))
    );
    const map = h('section', { class: 'map' }, h('h2', null, '🗺️ Your Music Adventure'));
    const path = h('ol', { class: 'path' });
    LESSONS.forEach((l, i) => {
      const st = S.lessons[l.id] || {};
      const open = isUnlocked(i);
      const stars = st.stars || 0;
      const node = h('li', { class: 'stop' + (open ? '' : ' locked') + (l === next ? ' current' : '') + (stars ? ' done' : '') },
        h('button', {
          class: 'stop-btn', style: `--c:${l.color}`, disabled: open ? null : 'disabled',
          'aria-label': `Lesson ${i + 1}: ${l.title}${open ? '' : ' (locked)'}`,
          onclick: () => go('#/lesson/' + l.id)
        },
          h('span', { class: 'stop-emoji' }, open ? l.emoji : '🔒'),
          h('span', { class: 'stop-num' }, String(i + 1))
        ),
        h('div', { class: 'stop-info' },
          h('b', null, l.title),
          h('span', null, l.blurb),
          h('span', { class: 'stars' }, '★'.repeat(stars) + '☆'.repeat(3 - stars))
        )
      );
      path.appendChild(node);
    });
    map.appendChild(path);
    s.append(hero, actions, map,
      h('footer', { class: 'foot' }, h('a', { href: '#/parents' }, '👪 For grown-ups'), ' · Practice for the Trinity College London Grade 4 Theory of Music exam'));
    const cur = s.querySelector('.stop.current');
    if (cur && nextIdx > 2) setTimeout(() => cur.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  }

  function askName() {
    const input = h('input', { type: 'text', maxlength: 20, placeholder: 'Your name', 'aria-label': 'Your name', autofocus: 'autofocus' });
    const startBtn = h('button', { class: 'big-btn go', type: 'submit' }, "Let's go! 🚀");
    const form = h('form', { class: 'name-form', onsubmit: e => { e.preventDefault(); S.name = (input.value || 'Friend').trim().slice(0, 20); save(); M.Sound.fanfare(); home(); } }, input, startBtn);
    screen('welcome',
      h('div', { class: 'owl big bob' }, '🦉'),
      h('h1', null, 'Welcome to Music Theory Quest: Grade 4!'),
      h('p', { class: 'lead' }, "I'm Ollie the Owl. I'll help you learn all the new things in Grade 4 music theory, with lessons, games and quizzes."),
      h('p', null, 'What\'s your name?'),
      form
    );
    setTimeout(() => input.focus(), 50);
  }

  // ---------------- LESSON ----------------
  function lesson(id, pageNo) {
    const idx = LESSONS.findIndex(l => l.id === id);
    if (idx < 0) return go('#/');
    if (!isUnlocked(idx)) { toast('🔒 Finish the lesson before this one first!'); return go('#/'); }
    const L = LESSONS[idx];
    const st = lessonState(L.id);
    st.seen = true; save();
    let page = Math.max(0, Math.min(pageNo || 0, L.pages.length - 1));
    const s = screen('lesson', topbar(true));
    s.style.setProperty('--c', L.color);
    const head = h('div', { class: 'lesson-head' }, h('span', { class: 'lesson-emoji' }, L.emoji), h('div', null, h('small', null, `Lesson ${idx + 1}`), h('h1', null, L.title)));
    const dots = h('div', { class: 'dots' });
    const body = h('div', { class: 'card lesson-card' });
    const nav = h('div', { class: 'lesson-nav' });
    s.append(head, dots, body, nav);

    function draw() {
      dots.innerHTML = '';
      L.pages.forEach((_, i) => dots.appendChild(h('button', { class: 'dot' + (i === page ? ' on' : '') + (i < page ? ' past' : ''), 'aria-label': 'Page ' + (i + 1), onclick: () => { page = i; draw(); } })));
      body.innerHTML = '';
      L.pages[page].forEach(b => body.appendChild(block(b)));
      nav.innerHTML = '';
      nav.appendChild(h('button', { class: 'btn ghost', disabled: page === 0 ? 'disabled' : null, onclick: () => { page--; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, '◀ Back'));
      if (page < L.pages.length - 1) nav.appendChild(h('button', { class: 'btn primary', onclick: () => { page++; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, 'Next ▶'));
      else nav.appendChild(h('button', { class: 'btn primary pulse', onclick: () => go('#/quiz/' + L.id) }, 'Start the quiz! 🚀'));
    }
    draw();
  }

  function block(b) {
    switch (b.t) {
      case 'say': return h('div', { class: 'say' }, h('span', { class: 'owl small' }, '🦉'), h('div', { class: 'bubble', html: b.text }));
      case 'p': return h('p', { html: b.html });
      case 'staff': return h('figure', null, N.renderStaff(b.spec), b.caption ? h('figcaption', null, b.caption) : null);
      case 'grand': return h('figure', null, N.renderGrand(b.spec), b.caption ? h('figcaption', null, b.caption) : null);
      case 'kb': return h('figure', null, N.keyboard(b.opts), b.caption ? h('figcaption', null, b.caption) : null);
      case 'tip': return h('aside', { class: 'tip' }, h('b', null, '💡 Top tip: '), h('span', { html: b.html }));
      case 'fact': return h('aside', { class: 'fact' }, h('b', null, '🤩 Did you know? '), h('span', { html: b.html }));
      case 'list': return h('ul', { class: 'list' }, b.items.map(i => h('li', { html: i })));
      case 'table': {
        const t = h('table', { class: 'tbl' });
        if (b.head) t.appendChild(h('tr', null, b.head.map(x => h('th', null, x))));
        b.rows.forEach(r => t.appendChild(h('tr', null, r.map(c => h('td', null, typeof c === 'string' ? h('span', { html: c }) : N.renderStaff(c.staff))))));
        return t;
      }
      case 'html': return b.html === 'circle' ? circleOfFifths() : h('div', { html: b.html });
      case 'explore': return explore(b.clef, b.start);
      case 'check': return quickCheck(b.skill);
      default: return h('div');
    }
  }

  function explore(clef, start) {
    const out = h('div', { class: 'explore' });
    const holder = h('div', { class: 'explore-staff' });
    const label = h('div', { class: 'explore-name' }, 'Press a key! 👇');
    const show = n => {
      holder.innerHTML = '';
      holder.appendChild(N.renderStaff({ clef, notes: n + '/w%', width: 170 }));
      label.innerHTML = `That's <b>${M.letterName(n)}</b>${n === 'c4' ? ' (Middle C!)' : ''}, ${M.where(n, clef)}`;
    };
    show('c4');
    label.textContent = 'Press a key! 👇';
    const first = start || (clef === 'treble' ? 'g3' : 'b1');
    out.append(holder, label, N.keyboard({ start: first, whites: 21, labels: 'c', onKey: n => show(n) }));
    return out;
  }

  function circleOfFifths() {
    // [major, minor, accidentals]
    const keys = [['C', 'a', '0'], ['G', 'e', '1♯'], ['D', 'b', '2♯'], ['A', 'f♯', '3♯'], ['E', 'c♯', '4♯'], ['B', 'g♯', '5♯'], ['F♯/G♭', 'd♯/e♭', '6'],
      ['D♭', 'b♭', '5♭'], ['A♭', 'f', '4♭'], ['E♭', 'c', '3♭'], ['B♭', 'g', '2♭'], ['F', 'd', '1♭']];
    // Grade 4 keys: up to 3 sharps or flats. The keys new in Grade 4 (A, E♭, f♯, c) are pink.
    const G2 = { C: '#fde047', G: '#86efac', D: '#86efac', F: '#93c5fd', 'B♭': '#93c5fd', A: '#f9a8d4', 'E♭': '#f9a8d4' };
    const G2m = { a: '#fef08a', e: '#bbf7d0', b: '#bbf7d0', d: '#bfdbfe', g: '#bfdbfe', 'f♯': '#fbcfe8', c: '#fbcfe8' };
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 340 340'); svg.setAttribute('class', 'circle5');
    const mk = (tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; };
    svg.appendChild(mk('circle', { cx: 170, cy: 170, r: 165, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 2 }));
    svg.appendChild(mk('circle', { cx: 170, cy: 170, r: 92, fill: '#f1f5f9', stroke: '#e2e8f0', 'stroke-width': 1.5 }));
    keys.forEach(([maj, min, acc], i) => {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x = 170 + 132 * Math.cos(a), y = 170 + 132 * Math.sin(a);
      const on = !!G2[maj];
      svg.appendChild(mk('circle', { cx: x, cy: y, r: 27, fill: on ? G2[maj] : '#e2e8f0', stroke: on ? '#334155' : '#94a3b8', 'stroke-width': on ? 2.5 : 1 }));
      svg.appendChild(mk('text', { x, y: y + 1, 'text-anchor': 'middle', class: 'c5-key' + (on ? ' g1' : '') }, maj));
      svg.appendChild(mk('text', { x, y: y + 15, 'text-anchor': 'middle', class: 'c5-acc' }, acc === '0' ? 'no ♯/♭' : acc === '6' ? '6♯/6♭' : acc));
      const x2 = 170 + 70 * Math.cos(a), y2 = 170 + 70 * Math.sin(a);
      const onm = !!G2m[min];
      svg.appendChild(mk('circle', { cx: x2, cy: y2, r: 17, fill: onm ? G2m[min] : '#e2e8f0', stroke: onm ? '#334155' : '#cbd5e1', 'stroke-width': onm ? 2 : 1 }));
      svg.appendChild(mk('text', { x: x2, y: y2 + 4, 'text-anchor': 'middle', class: 'c5-min' + (onm ? ' g1' : '') }, min.length > 2 ? min.split('/')[0] : min));
    });
    svg.appendChild(mk('text', { x: 170, y: 166, 'text-anchor': 'middle', class: 'c5-mid' }, '♯ clockwise →'));
    svg.appendChild(mk('text', { x: 170, y: 184, 'text-anchor': 'middle', class: 'c5-mid' }, '← ♭ anticlockwise'));
    return h('figure', null, svg, h('figcaption', null, 'Major keys on the outside, relative minors (small letters) on the inside. The coloured ones are the Grade 4 keys, with up to 3 sharps or flats. The pink ones (A major, E♭ major, F♯ minor and C minor) are new in Grade 4.'));
  }

  function quickCheck(skill) {
    const box = h('div', { class: 'check' });
    const draw = () => {
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'check-title' }, '✏️ Quick check'));
      const q = Q.G[skill]();
      box.appendChild(questionView(q, (ok) => {
        recordSkill(skill, ok);
        save();
        box.appendChild(h('button', { class: 'btn small ghost again', onclick: draw }, '🔄 Another one'));
      }, { compact: true }));
    };
    draw();
    return box;
  }

  // ---------------- QUESTION VIEW ----------------
  // renders one question; calls done(correct) once answered
  function questionView(q, done, opts) {
    opts = opts || {};
    const wrap = h('div', { class: 'question' + (opts.compact ? ' compact' : '') });
    wrap.appendChild(h('div', { class: 'prompt', html: q.prompt }));
    const v = visual(q.visual);
    if (v) wrap.appendChild(h('div', { class: 'q-visual' }, v));
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let answered = false;

    function finish(ok, correctText) {
      answered = true;
      wrap.classList.add('answered');
      if (ok) M.Sound.correct(); else M.Sound.wrong();
      feedback.className = 'feedback ' + (ok ? 'good' : 'bad');
      feedback.innerHTML = '';
      feedback.appendChild(h('div', { class: 'fb-title' }, ok ? M.pick(PRAISE) : M.pick(OOPS)));
      if (!ok && correctText) feedback.appendChild(h('div', { class: 'fb-answer', html: 'The answer is: <b>' + correctText + '</b>' }));
      if (q.explain) feedback.appendChild(h('div', { class: 'fb-explain', html: q.explain }));
      const ev = visual(q.explainVisual);
      if (ev && (!ok || opts.alwaysExplainVisual)) feedback.appendChild(h('div', { class: 'fb-visual' }, ev));
      done(ok);
    }

    if (q.type === 'keys') {
      const kb = N.keyboard(Object.assign({}, q.kb, {
        onKey: (name, g) => {
          if (answered) return;
          const ok = M.midi(name) % 12 === q.answerPc;
          g.classList.add(ok ? 'key-good' : 'key-bad');
          if (!ok) {
            kb.querySelectorAll('.key').forEach(k => { if (M.midi(k.getAttribute('data-note')) % 12 === q.answerPc) k.classList.add('key-good'); });
          }
          finish(ok, q.answerText);
        }
      }));
      wrap.appendChild(h('div', { class: 'q-keys' }, kb));
    } else {
      const grid = h('div', { class: 'options' + (q.layout === 'grid' ? ' grid' : '') + (q.optionClass ? ' ' + q.optionClass : '') });
      q.options.forEach((o, i) => {
        const btn = h('button', { class: 'option', type: 'button' });
        if (o.staff) { btn.appendChild(N.renderStaff(Object.assign({}, o.staff, { play: false }))); btn.classList.add('staff-option'); btn.setAttribute('aria-label', 'Option ' + (i + 1)); }
        else if (o.grand) { btn.appendChild(N.renderGrand(Object.assign({}, o.grand, { play: false }))); btn.classList.add('staff-option', 'grand-option'); btn.setAttribute('aria-label', 'Option ' + (i + 1)); }
        else btn.innerHTML = q.optionClass && q.optionClass.includes('dyn') ? `<i class="dyn">${o.text}</i>` : o.text;
        btn.addEventListener('click', () => {
          if (answered) return;
          const ok = i === q.answer;
          btn.classList.add(ok ? 'right' : 'wrong');
          grid.children[q.answer].classList.add('right');
          [...grid.children].forEach(c => c.setAttribute('disabled', 'disabled'));
          const c = q.options[q.answer];
          finish(ok, c.text ? c.text : 'the one with the green border');
        });
        grid.appendChild(btn);
      });
      wrap.appendChild(grid);
    }
    wrap.appendChild(feedback);
    return wrap;
  }

  function sameQuestion(a, b) {
    if (!a || !b) return false;
    const key = q => q.prompt + '|' + JSON.stringify(q.visual || '') + '|' + (q.options ? q.options.map(o => o.text || JSON.stringify(o.staff || o.grand)).join(',') : q.answerPc);
    return key(a) === key(b);
  }

  // ---------------- QUIZ ENGINE ----------------
  function runQuiz(cfg) {
    // cfg: {title, color, items:[skill], mode:'lesson'|'practice'|'exam', lessonId}
    const queue = cfg.items.map(it => typeof it === 'string' ? { skill: it, retry: false } : Object.assign({ retry: false }, it));
    const total = queue.length;
    let pos = 0, firstTryRight = 0, answeredCount = 0, last = null;
    const missed = [];
    const s = screen('quiz', topbar(true));
    if (cfg.color) s.style.setProperty('--c', cfg.color);
    const bar = h('div', { class: 'progress' }, h('div', { class: 'progress-fill' }));
    const counter = h('div', { class: 'counter' });
    const area = h('div', { class: 'card quiz-card' });
    const next = h('button', { class: 'btn primary next', style: 'visibility:hidden' }, 'Next ▶');
    s.append(h('div', { class: 'quiz-head' }, h('h1', null, cfg.title), counter), bar, area, h('div', { class: 'quiz-nav' }, next));

    function show() {
      if (pos >= queue.length) return finishQuiz();
      const item = queue[pos];
      let q, tries = 0;
      if (item.fixed) q = paperQuestion(item.fixed, item.retry, item.fixed.piece || cfg.piece);
      else do { q = Q.G[item.skill](); tries++; } while (sameQuestion(q, last) && tries < 6);
      last = q;
      const done = Math.min(answeredCount, total);
      bar.firstChild.style.width = (done / total * 100) + '%';
      counter.textContent = item.retry ? '🔁 Try again' : `Question ${Math.min(pos + 1, total)} of ${total}`;
      area.innerHTML = '';
      if (item.retry) area.appendChild(h('div', { class: 'retry-note' }, '🦉 Let\'s try this kind of question again!'));
      area.appendChild(questionView(q, ok => {
        if (!item.retry) {
          answeredCount++;
          if (ok) firstTryRight++;
          else if (item.skill) missed.push(item.skill);
          if (item.skill) recordSkill(item.skill, ok);
          if (ok) S.xp += 10;
        } else if (ok) S.xp += 5;
        if (!ok && cfg.mode !== 'exam' && !item.retry) queue.push({ skill: item.skill, fixed: item.fixed, retry: true });
        save();
        bar.firstChild.style.width = (Math.min(answeredCount, total) / total * 100) + '%';
        next.style.visibility = 'visible';
        next.textContent = pos + 1 >= queue.length ? 'See my score! 🏁' : 'Next ▶';
        setTimeout(() => next.focus({ preventScroll: true }), 50);
        const fb = area.querySelector('.feedback');
        if (fb) setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      }));
      next.style.visibility = 'hidden';
    }
    next.addEventListener('click', () => { pos++; show(); });

    function finishQuiz() {
      touchStreak();
      const pct = Math.round(firstTryRight / total * 100);
      let stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
      let extra = '';
      if (cfg.mode === 'lesson') {
        const st = lessonState(cfg.lessonId);
        st.attempts++;
        st.best = Math.max(st.best, pct);
        st.stars = Math.max(st.stars, stars);
        // make the lesson skills come back for review tomorrow at the latest
        LESSONS.find(l => l.id === cfg.lessonId).skills.forEach(sk => { if (!S.srs[sk]) recordSkill(sk, true); });
        S.xp += stars * 10;
      } else if (cfg.mode === 'practice') {
        S.practiceCount++;
        S.xp += 20;
      } else if (cfg.mode === 'paper') {
        const pr = S.papers[cfg.paperKey] || (S.papers[cfg.paperKey] = { best: 0, attempts: 0 });
        pr.attempts++; pr.best = Math.max(pr.best, pct);
        S.xp += firstTryRight * 2;
        const band = pct >= 87 ? '🏆 Distinction' : pct >= 75 ? '🥈 Merit' : pct >= 60 ? '✅ Pass' : '📚 Keep practising';
        extra = `<p class="band">${band}</p><p class="small-print">Guide: Pass 60%+, Merit 75%+, Distinction 87%+</p>`;
      } else if (cfg.mode === 'exam') {
        S.examBest = S.examBest === null ? pct : Math.max(S.examBest, pct);
        const band = pct >= 87 ? '🏆 Distinction' : pct >= 75 ? '🥈 Merit' : pct >= 60 ? '✅ Pass' : '📚 Keep practising';
        extra = `<p class="band">${band}</p><p class="small-print">Practice guide: Pass 60%+, Merit 75%+, Distinction 87%+</p>`;
      }
      if (firstTryRight === total) S._perfect = true;
      save();
      const fresh = checkBadges();
      if (stars >= 2 || cfg.mode === 'practice' || ((cfg.mode === 'exam' || cfg.mode === 'paper') && pct >= 60)) { confetti(); M.Sound.fanfare(); }
      const r = screen('results', topbar(true));
      const idx = cfg.lessonId ? LESSONS.findIndex(l => l.id === cfg.lessonId) : -1;
      const nextLesson = idx >= 0 && idx < LESSONS.length - 1 && stars >= 1 ? LESSONS[idx + 1] : null;
      const msg = pct === 100 ? 'PERFECT! You are a music genius! 🤩' : pct >= 90 ? 'Superb work!' : pct >= 70 ? 'Great job! Keep going!' : pct >= 50 ? 'Good effort! Practice makes perfect.' : 'Let\'s practise a bit more. You can do it! 💪';
      r.append(h('div', { class: 'card results-card' },
        h('div', { class: 'owl big bob' }, pct >= 70 ? '🦉🎉' : '🦉'),
        h('h1', null, cfg.title),
        cfg.mode === 'lesson' ? h('div', { class: 'big-stars' }, [0, 1, 2].map(i => h('span', { class: i < stars ? 'on' : '', style: `animation-delay:${0.3 + i * 0.35}s` }, '★'))) : null,
        h('p', { class: 'score' }, `${firstTryRight} out of ${total} right first time (${pct}%)`),
        h('div', { html: extra }),
        h('p', { class: 'msg' }, msg),
        missed.length && cfg.mode !== 'paper' ? h('p', { class: 'small-print' }, '🔁 The questions you missed will come back in Practice, so you can master them.') : null,
        fresh.length ? h('div', { class: 'new-badges' }, h('h3', null, 'New badge!'), fresh.map(b => h('div', { class: 'badge got' }, h('span', { class: 'b-icon' }, b.icon), h('b', null, b.name)))) : null,
        h('div', { class: 'result-actions' },
          nextLesson ? h('button', { class: 'btn primary', onclick: () => go('#/lesson/' + nextLesson.id) }, 'Next lesson: ' + nextLesson.title + ' ▶') : null,
          cfg.mode === 'lesson' ? h('button', { class: 'btn', onclick: () => { route(true); } }, '🔄 Try again') : null,
          cfg.mode === 'lesson' ? h('button', { class: 'btn', onclick: () => go('#/lesson/' + cfg.lessonId) }, '📖 Read the lesson again') : null,
          cfg.mode !== 'lesson' ? h('button', { class: 'btn', onclick: () => route(true) }, '🔄 Go again') : null,
          cfg.mode === 'paper' ? h('button', { class: 'btn', onclick: () => go('#/paper/' + cfg.paperId) }, '📝 Back to this paper') : null,
          h('button', { class: 'btn ghost', onclick: () => go('#/') }, '🗺️ Back to the map')
        )
      ));
    }
    show();
  }

  function lessonQuiz(id) {
    const idx = LESSONS.findIndex(l => l.id === id);
    if (idx < 0) return go('#/');
    if (!isUnlocked(idx)) return go('#/');
    const L = LESSONS[idx];
    const items = [];
    const sk = M.shuffle(L.skills);
    for (let i = 0; i < 8; i++) items.push(sk[i % sk.length]);
    // mix in up to 2 review questions from earlier lessons that are due
    const due = dueSkills().filter(s => !L.skills.includes(s)).slice(0, 2);
    const all = M.shuffle(items).concat(due);
    runQuiz({ title: `${L.emoji} ${L.title} Quiz`, color: L.color, items: all, mode: 'lesson', lessonId: L.id });
  }

  function practice() {
    const started = startedSkills();
    if (!started.length) {
      screen('practice', topbar(true), h('div', { class: 'card center' },
        h('div', { class: 'owl big' }, '🦉'), h('h1', null, 'Practice'),
        h('p', null, 'Finish your first lesson quiz, and the skills you learn will appear here for practice.'),
        h('button', { class: 'btn primary', onclick: () => go('#/lesson/' + LESSONS[0].id) }, 'Start lesson 1 ▶')));
      return;
    }
    let items = dueSkills().slice(0, 10);
    if (items.length < 10) {
      // top up with the weakest skills
      const rest = started.filter(s => !items.includes(s)).sort((a, b) => ((S.srs[a] || {}).box || 1) - ((S.srs[b] || {}).box || 1) || Math.random() - 0.5);
      items = items.concat(rest.slice(0, 10 - items.length));
    }
    while (items.length < 8) items.push(M.pick(started));
    runQuiz({ title: '🔁 Practice Time', color: '#0ea5e9', items: M.shuffle(items), mode: 'practice' });
  }

  function exam() {
    // like the real paper: a bit of everything
    const pool = [
      'name-alto', 'time-meaning4', 'which-time4', 'main-beats', 'add-rests4', 'grouping-pick', 'harm-rhythm', 'word-stress',
      'enharmonic-name', 'chromatic-spot', 'keysig-major4', 'minor-keysig4', 'minor-form4', 'raised-notes4', 'relative4',
      'label-scale', 'inversion-id4', 'inv-label', 'arp-name4', 'broken-chord4', 'key-of-tune4', 'subdom-chord', 'progression-label',
      'cadence-id', 'dom7-notes', 'dom7-label', 'interval4', 'augdim-spot', 'compound-name', 'parallel-spot', 'satb-pick',
      'bass-root', 'passing-spot', 'transpose-key', 'transpose-pick', 'instr-written', 'instr-family', 'term4', 'symbol4', 'same-meaning4',
      'analysis', 'analysis', 'analysis'
    ];
    // always include 3 analysis questions, like the analysis section of the real paper
    const items = M.shuffle(pool.filter(x => x !== 'analysis')).slice(0, 22).concat(['analysis', 'analysis', 'analysis']);
    runQuiz({ title: '🎓 Mock Exam', color: '#334155', items, mode: 'exam' });
  }

  // ---------------- PAST PAPERS ----------------
  const PAPERS = window.PAPERS || [];
  const MONTH_SHORT = { May: 'May', November: 'Nov' };
  function paperById(id) { return PAPERS.find(p => p.id === id); }
  function paperQuestion(pq, shuffleOpts, piece) {
    let opts = pq.o.map((o, i) => ({ o: typeof o === 'string' ? { text: o } : o, i }));
    // the papers list the right answer first, so always shuffle
    opts = M.shuffle(opts);
    const staffOpts = opts.some(x => x.o.staff || x.o.grand);
    const vis = pq.v ? (pq.v.grand ? { grand: pq.v.grand } : { staff: Object.assign({ play: false }, pq.v) }) : null;
    return {
      type: 'mc',
      prompt: `<span class="qnum">${pq.n}</span> ${pq.p}`,
      visual: piece ? (vis ? { pieces: piece, extra: vis } : { pieces: piece }) : vis,
      options: opts.map(x => x.o),
      answer: opts.findIndex(x => x.i === pq.a),
      layout: staffOpts ? 'grid' : null,
      optionClass: staffOpts && opts.some(x => x.o.staff && (x.o.staff.notes || '').split(/\s+/).filter(t => t.includes('/')).length > 4) ? 'wide' : null,
      explain: pq.e
    };
  }
  function paperBest(key) { const r = S.papers[key]; return r && r.attempts ? r.best : null; }
  function scoreStars(pct) { return pct === null ? 0 : pct >= 87 ? 3 : pct >= 75 ? 2 : pct >= 60 ? 1 : 0; }
  function starText(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }

  function papersList() {
    const groups = [...new Set(PAPERS.map(p => p.group))];
    const s = screen('papers', topbar(true));
    s.append(h('div', { class: 'say' }, h('span', { class: 'owl small bob' }, '🦉'),
      h('div', { class: 'bubble', html: 'These are <b>exam-style papers</b>, turned into quizzes. Try one section at a time or the whole paper. Aim for <b>60%</b> to pass and <b>87%</b> for a distinction!' })));
    groups.forEach((g, gi) => {
      const grid = h('div', { class: 'paper-grid' });
      PAPERS.filter(p => p.group === g).forEach(p => {
        const n = p.sections.reduce((a, sec) => a + sec.qs.length, 0);
        const best = paperBest(p.id + '/all');
        const doneSecs = p.sections.filter(sec => paperBest(p.id + '/' + sec.id) !== null).length;
        grid.appendChild(h('button', { class: 'paper-card ' + (gi === 0 ? 'may' : 'nov'), onclick: () => go('#/paper/' + p.id) },
          h('span', { class: 'paper-month' }, gi === 0 ? '📘 Workbook' : '✏️ Practice'),
          h('b', null, p.title),
          h('small', null, `${p.have} · ${n} questions`),
          h('span', { class: 'paper-progress' }, best !== null ? `Whole paper best: ${best}% ${starText(scoreStars(best))}` : `${doneSecs} of ${p.sections.length} sections tried`)
        ));
      });
      s.append(h('section', { class: 'paper-year' }, h('h2', null, (gi === 0 ? '📘 ' : '✏️ ') + g), grid));
    });
    s.append(h('p', { class: 'small-print center' }, 'The sample paper follows the one in the Trinity Grade 4 Theory Workbook (Section 3 is left out). The practice papers were written for this site in the same style. Writing questions are turned into "pick the right one" questions.'));
  }

  function paperPage(id) {
    const p = paperById(id);
    if (!p) return go('#/papers');
    const s = screen('paper', topbar(true));
    const n = p.sections.reduce((a, sec) => a + sec.qs.length, 0);
    const best = paperBest(p.id + '/all');
    s.append(h('div', { class: 'lesson-head' }, h('span', { class: 'lesson-emoji' }, '📝'),
      h('div', null, h('small', null, `Grade 4 · ${p.group}`), h('h1', null, p.title))));
    const list = h('div', { class: 'card paper-sections' });
    p.sections.forEach(sec => {
      const b = paperBest(p.id + '/' + sec.id);
      list.appendChild(h('button', { class: 'section-row', onclick: () => go(`#/paper/${p.id}/${sec.id}`) },
        h('span', { class: 'sec-title' }, h('b', null, sec.title), h('small', null, `${sec.blurb} · ${sec.qs.length} question${sec.qs.length > 1 ? 's' : ''}`)),
        h('span', { class: 'sec-score' }, b !== null ? `${b}% ${starText(scoreStars(b))}` : 'Start ▶')));
    });
    s.append(list, h('div', { class: 'result-actions' },
      h('button', { class: 'btn primary', onclick: () => go(`#/paper/${p.id}/all`) }, `🎓 Do the whole paper (${n} questions)`),
      h('button', { class: 'btn ghost', onclick: () => go('#/papers') }, '📚 All papers')),
      h('p', { class: 'small-print center' }, 'This paper has: ' + p.have + '.'));
    if (best !== null) s.insertBefore(h('p', { class: 'center', html: `Whole paper best: <b>${best}%</b> ${starText(scoreStars(best))}` }), s.lastChild);
  }

  function paperQuiz(id, secId) {
    const p = paperById(id);
    if (!p) return go('#/papers');
    const secs = secId === 'all' ? p.sections : p.sections.filter(x => x.id === secId);
    if (!secs.length) return go('#/paper/' + id);
    if (secs.length === 1) {
      const sec = secs[0];
      return runQuiz({ title: `📝 ${p.title}: ${sec.title}`, color: '#0d9488', items: sec.qs.map(fixed => ({ fixed })),
        mode: 'paper', paperKey: p.id + '/' + sec.id, paperId: p.id, piece: sec.piece });
    }
    // whole paper: run sections one after another in one quiz
    const items = [];
    secs.forEach(sec => sec.qs.forEach(fixed => items.push({ fixed: Object.assign({ piece: sec.piece }, fixed) })));
    runQuiz({ title: `📝 ${p.title}: whole paper`, color: '#0d9488', items, mode: 'paper', paperKey: p.id + '/all', paperId: p.id });
  }

  // ---------------- BADGES / SETTINGS / PARENTS ----------------
  function badges() {
    screen('badges', topbar(true), h('div', { class: 'card' },
      h('h1', null, '🏅 Your Badges'),
      h('div', { class: 'badge-grid' }, BADGES.map(b => {
        const got = S.badges.includes(b.id);
        return h('div', { class: 'badge' + (got ? ' got' : '') }, h('span', { class: 'b-icon' }, got ? b.icon : '❔'), h('b', null, b.name), h('small', null, b.desc));
      }))
    ));
  }

  function settings() {
    const nameIn = h('input', { type: 'text', value: S.name, maxlength: 20, 'aria-label': 'Name' });
    const sound = h('input', { type: 'checkbox', id: 'snd' }); sound.checked = S.settings.sound !== false;
    const unlock = h('input', { type: 'checkbox', id: 'unl' }); unlock.checked = !!S.settings.unlockAll;
    screen('settings', topbar(true), h('div', { class: 'card' },
      h('h1', null, '⚙️ Settings'),
      h('label', { class: 'row' }, 'Name ', nameIn),
      h('label', { class: 'row', for: 'snd' }, sound, ' Sounds on'),
      h('label', { class: 'row', for: 'unl' }, unlock, ' Unlock all lessons (for grown-ups)'),
      h('div', { class: 'result-actions' },
        h('button', { class: 'btn primary', onclick: () => { S.name = nameIn.value.trim() || S.name; S.settings.sound = sound.checked; S.settings.unlockAll = unlock.checked; M.Sound.enabled = sound.checked; save(); toast('Saved! ✅'); go('#/'); } }, 'Save'),
        h('button', { class: 'btn danger', onclick: () => { if (confirmReset()) { localStorage.removeItem(STORE_KEY); memoryStore = null; S = load(); go('#/'); route(true); } } }, 'Reset all progress')
      ),
      h('p', { class: 'small-print' }, 'Progress is saved in this browser on this device only.')
    ));
  }
  let resetArmed = 0;
  function confirmReset() {
    // two taps instead of a browser pop-up
    if (Date.now() - resetArmed < 4000) return true;
    resetArmed = Date.now();
    toast('Tap <b>Reset</b> again within 4 seconds to wipe all progress.');
    return false;
  }

  function parents() {
    const rows = LESSONS.map((l, i) => {
      const st = S.lessons[l.id] || {};
      return h('tr', null, h('td', null, `${i + 1}. ${l.title}`), h('td', null, st.attempts ? '★'.repeat(st.stars || 0) + '☆'.repeat(3 - (st.stars || 0)) : '-'), h('td', null, st.attempts ? st.best + '%' : '-'));
    });
    const weak = Object.keys(S.srs).filter(k => S.srs[k].wrong > 0).sort((a, b) => (S.srs[b].wrong - S.srs[b].right) - (S.srs[a].wrong - S.srs[a].right)).slice(0, 6);
    screen('parents', topbar(true), h('div', { class: 'card' },
      h('h1', null, '👪 For grown-ups'),
      h('p', null, 'This is the Grade 4 edition of Music Theory Quest. It teaches the topics that are new in the Trinity College London Grade 4 Theory of Music syllabus: the alto (C) clef, 5/8, 7/8 and 5/4 and how their beats are grouped, harmonic rhythm, word setting, enharmonic notes, chromatic scales, A and E♭ major, F♯ and C minor, melodic minor scales, the circle of 5ths up to 3 sharps or flats, naming scale degrees, first and second inversions, broken chords in triplets, the subdominant and chords I, IV and V, plagal cadences, dominant 7ths, augmented 4ths and diminished 5ths, compound intervals, parallel 5ths and octaves, 4-part (SATB) chords, writing a bass line, unaccented passing notes, transposing by a 4th or 5th and for transposing instruments, orchestral instruments, new musical words and analysis.'),
      h('p', null, 'Earlier grades are not taught again here, though the Grade 4 exam can still ask about them. Progress is saved separately from the Grade 1 and Grade 2 sites.'),
      h('h2', null, 'How the repetition works'),
      h('ul', { class: 'list' },
        h('li', null, 'Every question is generated fresh, so repeating a quiz gives new examples rather than the same answers to memorise.'),
        h('li', null, 'A wrong answer comes back at the end of the same quiz for another try.'),
        h('li', null, 'Each skill sits in one of 5 "boxes". Getting it right moves it up, so it comes back later (1, 3, 7, then 14 days). Getting it wrong sends it back to box 1, so it comes back today.'),
        h('li', null, 'The Practice button collects the skills that are due. A few minutes a day works best.'),
        h('li', null, 'Lesson quizzes also slip in a couple of due review questions from earlier lessons.')
      ),
      h('h2', null, 'Progress'),
      h('table', { class: 'tbl progress-tbl' }, h('tr', null, h('th', null, 'Lesson'), h('th', null, 'Stars'), h('th', null, 'Best')), rows),
      weak.length ? h('p', null, 'Skills that need the most practice: ', h('b', null, weak.join(', '))) : null,
      h('p', { class: 'small-print' }, 'This is an independent practice tool. It is not made or endorsed by Trinity College London. The mock exam is a practice quiz and does not copy the real exam format or marking.')
    ));
  }

  // ---------------- ROUTER ----------------
  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    const [page, arg, arg2] = hash.split('/');
    if (!S.name && page) { go('#/'); return; }
    switch (page) {
      case 'lesson': return lesson(arg);
      case 'quiz': return lessonQuiz(arg);
      case 'practice': return practice();
      case 'exam': return exam();
      case 'papers': return papersList();
      case 'paper': return arg2 ? paperQuiz(arg, arg2) : paperPage(arg);
      case 'badges': return badges();
      case 'settings': return settings();
      case 'parents': return parents();
      default: return home();
    }
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('pointerdown', () => M.Sound.ensure(), { once: true });
  route();
})();
