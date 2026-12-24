/* questions.js - Grade 4 question generators. Each skill makes a fresh random question every time,
   so practising the same skill again gives new examples.
   Answers are worked out from the music helpers in music.js (not typed in by hand) wherever possible.

   A question looks like:
   { prompt, visual, options:[{text}|{staff}|{grand}], answer, explain, explainVisual, type:'mc' }
   visual / explainVisual can be { staff: spec } | { grand: spec } | { kb: opts } | { html } */
(function (global) {
  'use strict';
  const M = global.Music;
  const { pick, shuffle, rand, nice, KEYS } = M;

  // ---------- helpers ----------
  const uniq = arr => arr.filter((x, i) => arr.indexOf(x) === i);
  function mc(prompt, correct, wrongs, extra) {
    const ws = uniq(wrongs.filter(w => w !== correct));
    const max = extra && extra.max ? extra.max - 1 : 3;
    const opts = shuffle([correct].concat(ws.slice(0, max)));
    const q = Object.assign({ type: 'mc', prompt, options: opts.map(o => (typeof o === 'string' || typeof o === 'number') ? { text: String(o) } : o) }, extra || {});
    q.answer = opts.indexOf(correct);
    return q;
  }
  // facts: [prompt, correct, [wrongs], explain, visual?]
  function fact(list) {
    return () => {
      const [p, c, w, e, vis] = pick(list);
      return mc(p, c, shuffle(w), { explain: e, visual: vis || null });
    };
  }
  function staffOpt(spec, key) { return { staff: Object.assign({ small: true }, spec), key }; }
  function mcStaff(prompt, correctSpec, wrongSpecs, extra) {
    const c = staffOpt(correctSpec, 'c');
    const opts = shuffle([c].concat(wrongSpecs.map((s, i) => staffOpt(s, 'w' + i))));
    return Object.assign({ type: 'mc', prompt, options: opts, answer: opts.indexOf(c), layout: 'grid' }, extra || {});
  }
  function mcGrand(prompt, correctSpec, wrongSpecs, extra) {
    const c = { grand: Object.assign({ scale: 1 }, correctSpec), key: 'c' };
    const opts = shuffle([c].concat(wrongSpecs.map((s, i) => ({ grand: Object.assign({ scale: 1 }, s), key: 'w' + i }))));
    return Object.assign({ type: 'mc', prompt, options: opts, answer: opts.indexOf(c), layout: 'grid' }, extra || {});
  }
  const KB_NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
  const kbName = n => { const m = M.midi(M.plain(n)); return KB_NAMES[m % 12] + (Math.floor(m / 12) - 1); };
  const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  const keyName = k => KEYS[k].name;
  const notesOf = arr => arr.map(n => nice(n)).join(' – ');
  const isMinor = k => KEYS[k].mode === 'minor';
  // a comfortable octave for a one-octave scale starting on the tonic
  function scaleOct(key, clef) {
    const l = KEYS[key].tonic[0];
    if (clef === 'treble') return 4;
    if (clef === 'alto') return 3;
    return ['g', 'a', 'b'].includes(l) ? 2 : 3;
  }
  const wr = (notes, key) => notes.map(n => key ? M.written(n, key) : M.plain(n));
  // the same real pitches written without a key signature (accidentals before every altered note)
  const noSig = notes => notes.map(n => M.plain(n));
  const G = {};

  // =====================================================================
  // 1. Alto clef
  function altoNote() {
    const base = pick(M.RANGE.alto);
    const acc = Math.random() < 0.3 ? pick(['#', 'b']) : '';
    const p = M.parse(base);
    if ((p.l === 'e' || p.l === 'b') && acc === '#') return base;
    if ((p.l === 'f' || p.l === 'c') && acc === 'b') return base;
    return p.l + acc + p.o;
  }
  G['name-alto'] = () => {
    const n = altoNote();
    const correct = M.words(n);
    const idx = M.dIndex(n), acc = M.parse(n).acc;
    // the classic mistakes: reading it as treble or bass clef, or one step out
    const asTreble = M.fromIndex(idx + 6), asBass = M.fromIndex(idx - 6); // alto→treble shift = +6 letter steps (F3 line vs E4 line?)
    const near = [-1, 1, -2, 2].map(d => M.fromIndex(idx + d)).map(x => M.words(x.l + acc + x.o));
    const wrongs = shuffle(uniq([M.words(asTreble.l + acc + asTreble.o), M.words(asBass.l + acc + asBass.o)].concat(near)));
    return mc('Name this note in the <b>alto clef</b>:', correct, wrongs, {
      visual: { staff: { clef: 'alto', notes: `${n}/w`, width: 170, play: true } },
      explain: `The alto clef's middle line is <b>Middle C</b>. This note is ${M.where(n, 'alto')}, so it is <b>${correct}</b>.` +
        ' 💡 Count up or down from Middle C on the middle line.'
    });
  };
  G['find-alto'] = () => {
    const target = pick(M.RANGE.altoStaff.concat(['c4', 'c4', 'e3', 'a4']));
    const L = M.letterName(target);
    const others = shuffle(M.RANGE.alto.filter(n => M.letterName(n) !== L && Math.abs(M.dIndex(n) - M.dIndex(target)) <= 4)).slice(0, 3);
    return mcStaff(`Which one is <b>${target === 'c4' ? 'Middle C' : L}</b> in the alto clef?`, { clef: 'alto', notes: target + '/w' }, others.map(n => ({ clef: 'alto', notes: n + '/w' })), {
      explain: `${target === 'c4' ? 'Middle C' : L} is ${M.where(target, 'alto')}.`, explainVisual: { staff: { clef: 'alto', notes: target + '/w%@' + L } }
    });
  };
  G['clef-same-pitch'] = () => {
    // a note in treble or bass; which alto-clef note is the same pitch?
    const from = pick(['treble', 'bass']);
    const pool = from === 'treble' ? M.rangeNotes('a3', 'a4') : M.rangeNotes('d3', 'd4');
    const n = pick(pool);
    const others = [-2, -1, 1, 2, 6, -6].map(d => M.str(M.fromIndex(M.dIndex(n) + d))).filter(x => M.RANGE.alto.includes(x));
    return mcStaff(`Which alto-clef note is the <b>same pitch</b> as this ${from} clef note?`, { clef: 'alto', notes: n + '/w' }, shuffle(others).slice(0, 3).map(x => ({ clef: 'alto', notes: x + '/w' })), {
      visual: { staff: { clef: from, notes: n + '/w', width: 170, play: true } },
      explain: `The note is <b>${M.letterName(n)}${n === 'c4' ? ' (Middle C)' : ''}</b>. In the alto clef it sits ${M.where(n, 'alto')}.`,
      explainVisual: { staff: { clef: 'alto', notes: n + '/w%', width: 170 } }
    });
  };
  G['alto-facts'] = fact([
    ['The alto clef is also called…', 'A C clef', ['A G clef', 'An F clef', 'A viola key'], 'It is a <b>C clef</b>: its middle points to Middle C.'],
    ['In the alto clef, Middle C is…', 'On the middle line', ['On the bottom line', 'In the top space', 'On a leger line below'], 'The middle of the alto clef wraps round the <b>middle line</b>, which is Middle C.'],
    ['Which instrument usually reads the alto clef?', 'Viola', ['Violin', 'Flute', 'Double bass'], 'The <b>viola</b> reads the alto clef, which fits its range with few leger lines.'],
    ['Why is the alto clef useful for the viola?', 'Its notes fit on the stave with few leger lines', ['It makes the music louder', 'It is easier to draw', 'It shows the fingering'], 'The viola plays from the bottom of the bass clef to the top of the treble, so the alto clef keeps most notes <b>on the stave</b>.'],
    ['The bottom line of the alto clef is…', 'F', ['E', 'G', 'C'], 'Lines from the bottom: <b>F</b>, A, C, E, G.'],
    ['The top line of the alto clef is…', 'G', ['F', 'A', 'E'], 'Lines from the bottom: F, A, C, E, <b>G</b>.'],
    ['The treble clef is also called…', 'The G clef', ['The C clef', 'The F clef', 'The alto clef'], 'The treble clef curls round the line for <b>G</b>.'],
    ['The bass clef is also called…', 'The F clef', ['The G clef', 'The C clef', 'The tenor clef'], 'The two dots of the bass clef sit either side of the <b>F</b> line.'],
    ['The open strings of the viola are…', 'C, G, D, A', ['G, D, A, E', 'E, A, D, G', 'C, E, G, B'], 'Viola strings from low to high: <b>C G D A</b>, a 5th lower than the violin.']
  ]);

  // =====================================================================
  // 2. New time signatures 5/4, 5/8, 7/8
  const TS4 = {
    '5/4': { text: '5 crotchet beats in a bar', unit: 'crotchet', count: 5, q: 5 },
    '5/8': { text: '5 quaver beats in a bar', unit: 'quaver', count: 5, q: 2.5 },
    '7/8': { text: '7 quaver beats in a bar', unit: 'quaver', count: 7, q: 3.5 },
    '6/8': { text: '6 quaver beats in a bar (2 dotted crotchet beats)', unit: 'quaver', count: 6, q: 3 },
    '3/4': { text: '3 crotchet beats in a bar', unit: 'crotchet', count: 3, q: 3 },
    '4/4': { text: '4 crotchet beats in a bar', unit: 'crotchet', count: 4, q: 4 },
    '3/8': { text: '3 quaver beats in a bar', unit: 'quaver', count: 3, q: 1.5 },
    '2/4': { text: '2 crotchet beats in a bar', unit: 'crotchet', count: 2, q: 2 }
  };
  G['time-meaning4'] = () => {
    const t = pick(['5/4', '5/8', '7/8']);
    const correct = TS4[t].text;
    return mc('What does this time signature mean?', correct, shuffle(['5 crotchet beats in a bar', '5 quaver beats in a bar', '7 quaver beats in a bar', '7 crotchet beats in a bar', '5 minim beats in a bar', '8 quaver beats in a bar']), {
      visual: { staff: { clef: 'treble', time: t, notes: '', width: 150 } },
      explain: `Top number <b>${t[0]}</b> = how many beats. Bottom number <b>${t.slice(2)}</b> = ${t.slice(2) === '4' ? 'crotchet' : 'quaver'} beats. So: <b>${correct}</b>.`
    });
  };
  // bar patterns made of main beats: q = 2 quavers, qd = 3 quavers (in /8) ; h = 2 crotchets, hd = 3 crotchets (in /4)
  const P = () => pick(['e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5']);
  function beatUnit(size, eighth) {
    // one main beat of `size` beats, written as notes
    if (eighth) {
      if (size === 2) return pick([() => `${P()}/q`, () => `[${P()}/8 ${P()}/8]`, () => `[${P()}/16 ${P()}/16 ${P()}/8]`])();
      return pick([() => `${P()}/qd`, () => `[${P()}/8 ${P()}/8 ${P()}/8]`, () => `${P()}/q ${P()}/8`, () => `[${P()}/8 ${P()}/16 ${P()}/16 ${P()}/8]`])();
    }
    if (size === 2) return pick([() => `${P()}/h`, () => `${P()}/q ${P()}/q`, () => `[${P()}/8 ${P()}/8] ${P()}/q`])();
    return pick([() => `${P()}/hd`, () => `${P()}/h ${P()}/q`, () => `${P()}/q ${P()}/q ${P()}/q`, () => `${P()}/q [${P()}/8 ${P()}/8] ${P()}/q`])();
  }
  const GROUPINGS = { '5/4': [[3, 2], [2, 3]], '5/8': [[3, 2], [2, 3]], '7/8': [[2, 2, 3], [3, 2, 2], [2, 3, 2], [4, 3]] };
  function barIn(t, grouping) {
    const eighth = t.endsWith('8');
    const g = grouping || pick(GROUPINGS[t]);
    return g.map(sz => sz === 4 ? beatUnit(2, eighth) + ' ' + beatUnit(2, eighth) : beatUnit(sz, eighth)).join(' ');
  }
  G['which-time4'] = () => {
    const t = pick(['5/4', '5/8', '7/8', '5/8', '7/8']);
    const pool = ['5/4', '5/8', '7/8', '3/4', '6/8', '4/4'].filter(x => x !== t && TS4[x].q !== TS4[t].q);
    const bars = [barIn(t), barIn(t)];
    return mc('Which time signature fits this music? 🔍', t, shuffle(pool), {
      visual: { staff: { clef: 'treble', notes: bars.join(' | ') + ' |]', spacing: 32, play: true } },
      explain: `Each bar adds up to ${TS4[t].count} ${TS4[t].unit}s, which is <b>${TS4[t].text}</b>: <b>${t}</b>.`,
      explainVisual: { staff: { clef: 'treble', time: t, notes: bars.join(' | ') + ' |]', spacing: 32 } }
    });
  };
  G['time-facts4'] = fact([
    ['How many quavers are in a bar of 7/8?', '7', ['6', '8', '3½'], '7/8 = <b>7 quaver beats</b> in each bar.'],
    ['How many crotchets are in a bar of 5/4?', '5', ['4', '2½', '10'], '5/4 = <b>5 crotchet beats</b>.'],
    ['How many crotchet beats does a bar of 5/8 last?', '2½', ['5', '2', '3'], '5 quavers = <b>2½ crotchets</b>.'],
    ['In 5/4 the crotchets are usually grouped into…', 'Two uneven main beats (3+2 or 2+3)', ['Five equal main beats always', 'One long beat', 'Four beats and a rest'], 'Composers group 5/4 into <b>two uneven main beats</b>: 3+2 or 2+3.'],
    ['In 7/8 the quavers are often grouped as…', '2+2+3 (or 3+2+2, 2+3+2)', ['7 single quavers', '4+4', '3+3'], '7/8 is usually <b>2+2+3</b>, 3+2+2 or 2+3+2: uneven main beats.'],
    ['Numbers like (3, 2) above the music show…', 'How the beats are grouped', ['The fingering', 'The bar numbers', 'How many times to repeat'], 'They show how notes and rests are <b>grouped and beamed</b>, e.g. 3 quavers then 2.'],
    ['A whole bar of silence in 7/8 is written with a…', 'Semibreve rest', ['Dotted minim rest', 'Seven quaver rests', 'Minim rest'], 'A <b>semibreve rest</b> fills a whole bar in any time signature.'],
    ['Since about when have 5 and 7 time become more common?', 'The 1900s', ['The 1600s', 'The 1700s', 'Only since 2000'], 'Composers like Bartók and Holst used them a lot from the <b>1900s</b>.'],
    ['Which famous piece by Holst is in 5/4?', 'Mars, from The Planets', ['Für Elise', 'The Nutcracker', 'Twinkle Twinkle Little Star'], '<b>Mars</b> from Holst\'s <i>The Planets</i> drives along in 5/4.']
  ]);

  // =====================================================================
  // 3. Grouping in 5 and 7 time
  G['main-beats'] = () => {
    const t = pick(['5/4', '5/8', '7/8']);
    const g = pick(GROUPINGS[t].filter(x => x.length > 1 && !x.includes(4)));
    const notes = g.map(sz => t.endsWith('8') ? (sz === 2 ? 'b4/q' : 'b4/qd') : (sz === 2 ? 'b4/h' : 'b4/hd')).join(' ');
    const lab = x => '(' + x.join(', ') + ')';
    const all = uniq([lab(g)].concat(GROUPINGS[t].filter(x => !x.includes(4)).map(lab)).concat(t === '7/8' ? ['(3, 4)', '(2, 2, 2)'] : ['(2, 2)', '(3, 3)', '(4, 1)']));
    return mc('Which grouping of main beats does this bar show?', lab(g), shuffle(all), {
      visual: { staff: { clef: 'treble', time: t, notes: notes + ' |', width: 240, play: true } },
      explain: `The longer notes show the main beats: ${g.map(x => x + (t.endsWith('8') ? ' quavers' : ' crotchets')).join(' + ')}, so the grouping is <b>${lab(g)}</b>.`
    });
  };
  G['add-rests4'] = () => {
    // like the exam: add up quaver beats of silence
    const t = pick(['5/8', '7/8']);
    const count = t === '5/8' ? 5 : 7;
    const options = [
      { notes: 'r/w', q: count, name: 'semibreve rest (a whole bar)' },
      { notes: t === '5/8' ? 'r/qd r/q' : 'r/q r/q r/qd', q: count, name: t === '5/8' ? 'dotted crotchet rest (3) + crotchet rest (2)' : 'crotchet rests (2 + 2) + dotted crotchet rest (3)' },
      { notes: t === '5/8' ? 'b4/qd r/q' : 'b4/q r/q r/qd', q: t === '5/8' ? 2 : 5, name: t === '5/8' ? 'crotchet rest (2)' : 'crotchet rest (2) + dotted crotchet rest (3)' },
      { notes: t === '5/8' ? 'r/q b4/qd' : 'r/h b4/qd', q: t === '5/8' ? 2 : 4, name: t === '5/8' ? 'crotchet rest (2)' : 'minim rest (4)' },
      { notes: t === '5/8' ? 'b4/q r/8 r/q' : 'b4/q r/8 r/q b4/q', q: 3, name: 'quaver rest (1) + crotchet rest (2)' }
    ];
    const a = pick(options), b = pick(options);
    const total = a.q + b.q;
    return mc(`Add up the number of <b>quaver beats of silence</b> in these rests.`, String(total), shuffle(uniq([total - 1, total + 1, total - 2, total + 2, total + 3].filter(x => x > 0).map(String))), {
      visual: { staff: { clef: 'treble', time: t, notes: `${a.notes} | ${b.notes} ||`, spacing: 44 } },
      explain: `Bar 1: ${a.name} = ${a.q}. Bar 2: ${b.name} = ${b.q}. Total = <b>${total}</b> quaver beats of silence. A semibreve rest means a whole bar of silence, so in ${t} it is worth <b>${count}</b> quavers.`
    });
  };
  G['grouping-pick'] = () => {
    const t = pick(['5/8', '7/8']);
    const g = pick(GROUPINGS[t].filter(x => !x.includes(4)));
    // correct: quavers beamed by main beat; wrong: beamed the wrong way
    const beam = gr => gr.map(sz => '[' + Array(sz).fill('b4/8').join(' ') + ']').join(' ');
    const wrongG = shuffle(GROUPINGS[t].filter(x => x.join() !== g.join() && !x.includes(4))).slice(0, 2);
    const extraWrong = t === '5/8' ? [[4, 1], [1, 4]] : [[4, 3], [3, 4]];
    const wrongs = wrongG.concat(extraWrong).slice(0, 3);
    const lab = '(' + g.join(', ') + ')';
    return mcStaff(`The grouping is <b>${lab}</b>. Which bar is beamed to match it?`, { clef: 'treble', time: t, notes: beam(g) + ' |' }, wrongs.map(w => ({ clef: 'treble', time: t, notes: beam(w) + ' |' })), {
      explain: `Beam the quavers in the main beats: <b>${g.join(' + ')}</b>.`
    });
  };
  G['grouping-facts'] = fact([
    ['In 5/8 with the grouping (3, 2), a dotted crotchet lasts…', 'The first main beat', ['The whole bar', 'Half a beat', 'The last main beat'], 'In (3, 2) the first main beat is 3 quavers long: a <b>dotted crotchet</b>.'],
    ['In 7/8 (2, 2, 3), how many main beats are there?', '3', ['7', '2', '4'], 'Three main beats: 2 + 2 + 3 quavers.'],
    ['In 5/4 (3, 2), the first main beat is a…', 'Dotted minim', ['Minim', 'Semibreve', 'Crotchet'], '3 crotchets = a <b>dotted minim</b>; then 2 crotchets = a minim.'],
    ['In 5/4 (2, 3), the first main beat is a…', 'Minim', ['Dotted minim', 'Crotchet', 'Semibreve'], '2 crotchets = a <b>minim</b>, then a dotted minim.'],
    ['When the grouping changes nearly every bar, composers often…', 'Write the grouping numbers above the music', ['Change the key signature', 'Write in 4/4 instead', 'Leave out the bar lines'], 'They write numbers such as <b>(2, 3)</b> so players can see the main beats.']
  ]);

  // =====================================================================
  // 4. Harmonic rhythm
  function chordBarGrand(key, funcs, perBarList, time) {
    // builds a short piece: melody on chord notes, bass roots; funcs = chords in order; perBarList = chords per bar
    const beats = time === '3/4' ? 3 : 4;
    let tre = [], bas = [], fi = 0;
    perBarList.forEach((n, bi) => {
      const lens = n === 1 ? [beats] : n === 2 ? (beats === 4 ? [2, 2] : [2, 1]) : beats === 4 ? [1, 1, 2] : [1, 1, 1];
      lens.forEach(len => {
        const f = funcs[fi++] || 'I';
        const c = M.chord(key, f, 4);
        const r = M.chord(key, f, 2)[0];
        const dur = { 1: 'q', 2: 'h', 3: 'hd', 4: 'w' }[len];
        const sym = M.chordSymbol(key, f);
        if (len === 1) tre.push(`${M.written(pick(c.slice(0, 3)), key)}/q^${sym}`);
        else if (len === 2) tre.push(`${M.written(c[0], key)}/q^${sym} ${M.written(c[2], key)}/q`);
        else if (len === 3) tre.push(`${M.written(c[2], key)}/q^${sym} ${M.written(c[1], key)}/q ${M.written(c[0], key)}/q`);
        else tre.push(`${M.written(c[2], key)}/q^${sym} ${M.written(c[1], key)}/q ${M.written(c[2], key)}/q ${M.written(c[0], key)}/q`);
        bas.push(`${M.written(r, key)}/${dur}`);
      });
      tre.push(bi === perBarList.length - 1 ? '|]' : '|'); bas.push(bi === perBarList.length - 1 ? '|]' : '|');
    });
    return { key, time, treble: tre.join(' '), bass: bas.join(' '), play: true, bpm: 100 };
  }
  G['harm-rhythm'] = () => {
    const key = pick(['C', 'G', 'F', 'D', 'A', 'Eb']);
    const kind = pick(['one', 'two', 'irregular', 'static']);
    const time = pick(['4/4', '3/4']);
    let per, funcs;
    if (kind === 'one') { per = [1, 1, 1, 1]; funcs = shuffle([['I', 'IV', 'V', 'I'], ['I', 'V', 'I', 'V'], ['I', 'IV', 'I', 'V']])[0]; }
    else if (kind === 'two') { per = [2, 2, 2, 2]; funcs = ['I', 'IV', 'V', 'I', 'IV', 'I', 'V', 'I']; }
    else if (kind === 'static') { per = [1, 1, 1, 2]; funcs = ['I', 'I', 'I', 'V', 'I']; }
    else { per = shuffle([[1, 2, 3, 1], [2, 1, 1, 3], [1, 3, 1, 2]])[0]; funcs = ['I', 'V', 'I', 'IV', 'I', 'V', 'I', 'IV', 'V', 'I'].slice(0); }
    const spec = chordBarGrand(key, funcs, per, time);
    const ans = { one: 'Regular: the chord changes once a bar', two: 'Regular: the chord changes twice a bar', irregular: 'Irregular: the chords change at different speeds', static: 'Static: the same chord for three bars, then it changes' }[kind];
    return mc('Look at the chord symbols. How would you describe the <b>harmonic rhythm</b>?', ans, [
      'Regular: the chord changes once a bar', 'Regular: the chord changes twice a bar', 'Irregular: the chords change at different speeds', 'Static: the same chord for three bars, then it changes'
    ], {
      visual: { grand: spec },
      explain: '<b>Harmonic rhythm</b> is how fast the chords change. Count the chord symbols in each bar: ' + per.join(', ') + '. ' + ans + '.'
    });
  };
  G['harm-facts'] = fact([
    ['Harmonic rhythm describes…', 'How fast and how regularly the chords change', ['The rhythm of the tune', 'How loud the chords are', 'Which instrument plays the chords'], '<b>Harmonic rhythm</b> = the speed and pattern of the chord changes.'],
    ['A chord progression is…', 'The order in which chords move from one to another', ['A very loud chord', 'A scale played fast', 'A type of cadence only'], 'The order of the chords is the <b>chord progression</b> (also called the harmony).'],
    ['If the chord stays the same for several bars, the harmonic rhythm is…', 'Static', ['Irregular', 'Syncopated', 'Compound'], 'No change = <b>static</b> harmony.'],
    ['Chords I, IV and V are called the…', 'Primary chords', ['Secondary chords', 'Passing chords', 'Broken chords'], 'I, IV and V (i, iv, V in minor) are the <b>primary chords</b>.'],
    ['Another word for chord progression is…', 'Harmony', ['Melody', 'Tempo', 'Form'], 'The workbook says <b>chord progression</b> and <b>harmony</b> mean the same thing.'],
    ['Why do composers rarely write lots of low root-position chords spaced closely?', 'They sound heavy and muddy', ['They are too quiet', 'They are against the rules of rhythm', 'They cannot be played'], 'Close chords low down sound <b>heavy</b>; they also risk parallel 5ths.']
  ]);

  // =====================================================================
  // 5. Setting words to a rhythm
  // [words with syllables split by '-', stressed syllable indexes]
  const PHRASES = [
    ['The / win-ter / wind / is / blow-ing / cold', ['win', 'wind', 'blow', 'cold']],
    ['Row / the / boat / a-cross / the / bay', ['Row', 'boat', 'cross', 'bay']],
    ['Light / the / lamps / a-long / the / lane', ['Light', 'lamps', 'long', 'lane']],
    ['Sing / a / song / of / sum-mer / days', ['Sing', 'song', 'sum', 'days']],
    ['The / clouds / are / dan-cing / o-ver / hills', ['clouds', 'dan', 'o', 'hills']],
    ['A / fox / ran / through / the / sil-ver / wood', ['fox', 'through', 'sil', 'wood']]
  ];
  function syllables(s) { return s.split(' / ').flatMap(w => w.split('-').map((x, i, a) => x + (i < a.length - 1 ? '-' : ''))); }
  G['word-stress'] = () => {
    const [ph, stress] = pick(PHRASES);
    const words = ph.replace(/ \/ /g, ' ').replace(/-/g, '-');
    const correct = stress.join(', ');
    const sy = syllables(ph).map(x => x.replace('-', ''));
    const unstressed = sy.filter(x => !stress.includes(x));
    const w1 = unstressed.slice(0, 4).join(', ');
    const w2 = sy.slice(0, 4).join(', ');
    const w3 = shuffle(stress).slice(0, 2).concat(unstressed.slice(0, 2)).join(', ');
    return mc(`Read this line aloud: <b>“${words}”</b>. Which syllables are the <b>important (stressed)</b> ones that should fall on strong beats?`, correct, [w1, w2, w3], {
      explain: `Say it out loud and tap: <b>${sy.map(x => stress.includes(x) ? '<u>' + x.toUpperCase() + '</u>' : x).join(' ')}</b>. The stressed syllables go on the <b>main beats</b> of the bar.`
    });
  };
  G['word-rhythm'] = () => {
    // which setting puts the stresses on the strong beats?
    const cases = [
      { words: ['Row', 'the', 'boat', 'a-', 'cross', 'the', 'bay'], time: '2/4', good: 'b4/q b4/q | b4/q b4/q | b4/q b4/q | b4/h', bad: 'b4/q | b4/q b4/q | b4/q b4/q | b4/q b4/q' },
      { words: ['The', 'win-', 'ter', 'wind', 'is', 'blow-', 'ing', 'cold'], time: '4/4', good: 'b4/q | b4/q b4/q b4/q b4/q | b4/q b4/q b4/h', bad: 'b4/q b4/q b4/q b4/q | b4/q b4/q b4/q b4/q' },
      { words: ['Sing', 'a', 'song', 'of', 'sum-', 'mer', 'days'], time: '3/4', good: 'b4/h b4/q | b4/h b4/q | b4/h b4/q | b4/hd', bad: 'b4/q | b4/h b4/q | b4/h b4/q | b4/h b4/q | b4/h' },
      { words: ['A', 'fox', 'ran', 'through', 'the', 'sil-', 'ver', 'wood'], time: '6/8', good: 'b4/8 | b4/q b4/8 b4/q b4/8 | b4/q b4/8 b4/qd', bad: 'b4/q b4/8 b4/q b4/8 | b4/q b4/8 b4/q b4/8 |' }
    ];
    const c = pick(cases);
    const lyr = (rhythm) => {
      let i = 0;
      return rhythm.split(' ').map(t => t.includes('/') ? t + (c.words[i] ? '@' + c.words[i++].replace(/ /g, '~') : '') : t).join(' ');
    };
    return mcStaff(`Which setting of <b>“${c.words.join(' ').replace(/- /g, '')}”</b> puts the important syllables on the <b>strong beats</b>?`,
      { clef: 'none', time: c.time, notes: lyr(c.good) + ' |' }, [{ clef: 'none', time: c.time, notes: lyr(c.bad) + ' |' }], {
        optionClass: 'wide',
        explain: 'Tap the beat and say the words. In the right setting the stressed syllables land on the <b>first (strong) beat</b> of the bar or main beats. An <b>anacrusis</b> (upbeat) is used when the first syllable is unimportant, like “The” or “A”.'
      });
  };
  G['word-facts'] = fact([
    ['When setting words, the important syllables should go…', 'On the main (strong) beats of the bar', ['On the weak beats', 'On rests', 'At the end of each bar only'], 'Put stressed words and syllables on <b>strong beats</b>, so the words sound natural.'],
    ['A syllable is…', 'Part of a word, like mu- in “music”', ['A whole sentence', 'A type of rest', 'A kind of beam'], '“Mu-sic” has two <b>syllables</b>.'],
    ['Hyphens under the music show…', 'Which syllable to sing on which note', ['Where to breathe', 'Staccato notes', 'Ties'], 'Hyphens split a word into syllables, one per note.'],
    ['If the first word is not important (e.g. “The”), you can start with…', 'An anacrusis (upbeat)', ['A pause', 'A double bar line', 'A rest of a whole bar'], 'An <b>anacrusis</b> lets the first important syllable land on beat 1.'],
    ['Strong beat is another name for…', 'Stress or down-beat', ['Upbeat', 'Rest', 'Tie'], 'The workbook gives <b>stress</b> and <b>down-beat</b> as other names for a strong beat.'],
    ['Why do composers often use separate tails (not beams) for quavers in songs?', 'To make each syllable clear for the singer', ['To make the notes louder', 'Because beams are not allowed in songs', 'To show staccato'], 'Separate tails show <b>one syllable per note</b>. (Modern music often beams anyway.)'],
    ['In a song, sections labelled verse and chorus show the…', 'Form', ['Key', 'Tempo', 'Dynamics'], 'Verse and chorus (or refrain) are <b>sections</b>: they show the form.'],
    ['Sections of a piece are often shown by…', 'Repeat marks or a perfect cadence', ['A key signature', 'A clef', 'A tie'], 'Sections often end at a <b>perfect cadence</b> or are marked with <b>repeat marks</b>.'],
    ['A piece with a verse and a chorus has how many sections?', '2', ['1', '3', '4'], 'Verse + chorus = <b>two sections</b>.']
  ]);

  // =====================================================================
  // 6. Enharmonic equivalents
  const ENH_POOL = ['c#4', 'db4', 'd#4', 'eb4', 'f#4', 'gb4', 'g#4', 'ab4', 'a#4', 'bb4', 'e#4', 'fb4', 'b#3', 'cb5', 'e4', 'f4', 'b4', 'c5'];
  G['enharmonic-name'] = () => {
    const n = pick(ENH_POOL.slice(0, 12).concat(pick([['e#4'], ['cb5'], ['fb4'], ['b#3']])));
    const eq = M.enharmonics(n).filter(x => x !== n);
    const correct = pick(eq.filter(x => M.parse(x).acc !== '' || eq.length === 1).length ? eq.filter(x => M.parse(x).acc !== '' || eq.length === 1) : eq);
    const idx = M.dIndex(n);
    const wrongs = [];
    [-1, 1, 0].forEach(d => ['', '#', 'b'].forEach(a => { const t = M.fromIndex(idx + d); const c = t.l + a + t.o; if (M.midi(c) !== M.midi(n) && Math.abs(M.midi(c) - M.midi(n)) <= 2) wrongs.push(M.words(c)); }));
    const clef = pick(['treble', 'bass', 'alto']);
    const shift = clef === 'bass' ? -7 : 0;
    const shown = M.str(Object.assign(M.fromIndex(idx + shift), { acc: M.parse(n).acc }));
    return mc('Which note is the <b>enharmonic equivalent</b> of this note?', M.words(correct), shuffle(uniq(wrongs)), {
      visual: { staff: { clef, notes: shown + '/w', width: 170, play: true } },
      explain: `${M.words(n)} and <b>${M.words(correct)}</b> are played with the same key on the piano: same sound, different name.`,
      explainVisual: { kb: { start: 'c4', whites: 15, labels: 'all', marks: { [kbName(n)]: { color: '#86efac' } } } }
    });
  };
  G['enharmonic-pair'] = () => {
    const pairs = [['F♯', 'G♭'], ['C♯', 'D♭'], ['D♯', 'E♭'], ['G♯', 'A♭'], ['A♯', 'B♭'], ['E♯', 'F'], ['B♯', 'C'], ['C♭', 'B'], ['F♭', 'E']];
    const notPairs = [['F♯', 'G♯'], ['E♭', 'D'], ['C♯', 'C♭'], ['A♭', 'A♯'], ['B♭', 'B'], ['E', 'F'], ['G♭', 'F'], ['D♯', 'D♭']];
    const p = pick(pairs);
    return mc('Which pair of notes is <b>enharmonically equivalent</b>?', p.join(' and '), shuffle(notPairs).map(x => x.join(' and ')), {
      explain: `<b>${p.join(' and ')}</b> sound the same: they are one piano key with two names.`
    });
  };
  G['enh-facts'] = fact([
    ['Enharmonic equivalents are notes that…', 'Sound the same but are written differently', ['Are an octave apart', 'Are in different clefs', 'Are always tied'], 'Same sound, different name, e.g. <b>B♭ and A♯</b>.'],
    ['The enharmonic equivalent of E♯ is…', 'F', ['E', 'F♯', 'D♯'], 'E to F is a semitone, so <b>E♯ = F</b>.'],
    ['The enharmonic equivalent of C♭ is…', 'B', ['C', 'B♭', 'D♭'], 'C to B is a semitone down, so <b>C♭ = B</b>.'],
    ['The enharmonic equivalent of G♭ is…', 'F♯', ['G♯', 'F', 'A♭'], '<b>G♭ = F♯</b>.'],
    ['An augmented 4th and a diminished 5th…', 'Sound the same on the piano', ['Are always different sounds', 'Are both perfect', 'Only exist in minor keys'], 'C–F♯ and C–G♭ sound the same, because <b>F♯ and G♭ are enharmonic</b>.'],
    ['Some whole keys are enharmonic, e.g. F♯ major and…', 'G♭ major', ['F major', 'G major', 'E♭ minor only'], '<b>F♯ major and G♭ major</b> sound the same (you don\'t need these keys yet).']
  ]);

  // =====================================================================
  // 7. The chromatic scale
  function chromaticRun(start, len, up) {
    let m = M.midi(start);
    const out = [];
    let cur = start;
    for (let i = 0; i < len; i++) {
      out.push(cur);
      m += up ? 1 : -1;
      // spell: sharps going up, flats going down
      const names = up ? ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'] : ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'];
      const nm = names[((m % 12) + 12) % 12];
      cur = nm + (Math.floor(m / 12) - 1);
    }
    return out;
  }
  G['chromatic-spot'] = () => {
    const up = Math.random() < 0.5;
    const start = up ? pick(['c4', 'd4', 'e4', 'f4', 'g4']) : pick(['c5', 'e5', 'g5', 'a5', 'f5']);
    const run = chromaticRun(start, 6, up);
    const fmt = arr => `[${arr.slice(0, 4).map(n => n + '/16').join(' ')}] [${arr.slice(4).map(n => n + '/8').join(' ')}] |`;
    // wrongs: a major scale run, a whole-tone run, a minor scale run
    const key = pick(['C', 'G', 'F', 'D']);
    const sc = M.scaleNotes(key, 'natural', start, 'c6').slice(0, 6);
    const desc = M.scaleNotes(key, 'natural', 'c4', start).slice(-6).reverse();
    const sRun = up ? sc : desc;
    const whole = []; let m = M.midi(start);
    const names = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
    for (let i = 0; i < 6; i++) { whole.push(names[m % 12] + (Math.floor(m / 12) - 1)); m += up ? 2 : -2; }
    const wrongs = [sRun, whole].filter(x => x.length === 6).map(x => ({ clef: 'treble', time: '2/4', notes: fmt(x) }));
    return mcStaff('Which of these is a <b>chromatic</b> passage (moving by semitones)?', { clef: 'treble', time: '2/4', notes: fmt(run) }, wrongs, {
      explain: `A chromatic passage moves by <b>semitones</b>: ${notesOf(run)}. Every note is next door to the one before on the piano.`,
      explainVisual: { staff: { clef: 'treble', time: '2/4', notes: fmt(run), play: true } }
    });
  };
  G['chromatic-facts'] = fact([
    ['In a chromatic scale, every step is a…', 'Semitone', ['Tone', 'Minor 3rd', 'Perfect 4th'], 'Every step of a chromatic scale is a <b>semitone</b>.'],
    ['How many different notes are in one octave of a chromatic scale?', '12', ['7', '8', '13'], 'Play every white and black key in an octave: <b>12</b> different notes (13 if you count the top note again).'],
    ['To play a chromatic scale on the piano you play…', 'Every white and black key in turn', ['Only the white keys', 'Only the black keys', 'Every other key'], 'Just play <b>every key</b>, white and black, from C to C (or any note to the same note).'],
    ['Is there only one correct way to write a chromatic scale?', 'No, notes can be spelled enharmonically', ['Yes, always with sharps', 'Yes, always with flats', 'Only in C major'], 'Because notes can be named enharmonically, there is <b>more than one</b> correct way.'],
    ['For Grade 4, you need to…', 'Recognise a chromatic scale or passage', ['Write a chromatic scale from memory in every key', 'Play it at ♩ = 200', 'Name its relative minor'], 'At Grade 4 you need to <b>recognise</b> chromatic scales and passages, not write them.'],
    ['A chromatic passage is…', 'Part of a piece that moves up or down in semitones', ['A piece with no accidentals', 'A passage of repeated notes', 'Part of a piece in a new key'], 'A <b>chromatic passage</b> moves by semitones.']
  ]);

  // =====================================================================
  // 8 & 9. Keys up to 3 sharps / flats, new keys A, E♭, F♯ minor, C minor
  function scaleSpec(key, form, opts) {
    opts = opts || {};
    const clef = opts.clef || pick(['treble', 'bass', 'alto']);
    const oct = scaleOct(key, clef);
    let notes = M.scale(key, oct, form);
    if (opts.down) notes = form === 'melodic' ? M.scale(key, oct, 'natural').slice().reverse() : notes.slice().reverse();
    const useSig = opts.sig !== undefined ? opts.sig : Math.random() < 0.5;
    const tokens = notes.map((n, i) => {
      const w = useSig ? M.written(n, key) : M.plain(n);
      return `${w}/q${opts.mark === i ? '!' : ''}`;
    });
    return { spec: { clef, key: useSig ? key : undefined, notes: tokens.join(' '), play: true, spacing: 32 }, notes, useSig, clef };
  }
  G['keysig-major4'] = () => {
    const key = pick(['A', 'Eb', 'A', 'Eb', 'D', 'Bb', 'G', 'F']);
    const clef = pick(['treble', 'bass', 'alto']);
    return mc(`Which <b>major</b> key has this key signature?`, keyName(key), M.MAJORS.filter(k => k !== key).map(keyName), {
      visual: { staff: { clef, key, notes: '', width: 160 } },
      explain: `${KEYS[key].sigText.charAt(0).toUpperCase() + KEYS[key].sigText.slice(1)} = <b>${keyName(key)}</b>.` + (KEYS[key].count > 0 ? ' 💡 The last sharp is the 7th note, so go up a semitone to find the tonic.' : KEYS[key].count < -1 ? ' 💡 The second-last flat is the tonic.' : '')
    });
  };
  G['minor-keysig4'] = () => {
    const key = pick(['F#m', 'Cm', 'F#m', 'Cm', 'Bm', 'Gm', 'Em', 'Dm']);
    const clef = pick(['treble', 'bass', 'alto']);
    return mc(`Which <b>minor</b> key has this key signature?`, keyName(key), M.MINORS.filter(k => k !== key).map(keyName), {
      visual: { staff: { clef, key, notes: '', width: 160 } },
      explain: `${KEYS[key].sigText.charAt(0).toUpperCase() + KEYS[key].sigText.slice(1)} belongs to ${keyName(KEYS[key].rel)} and its relative minor, <b>${keyName(key)}</b>.`
    });
  };
  G['major-scale-spot4'] = () => {
    const key = pick(['A', 'Eb', 'A', 'Eb', 'D', 'Bb']);
    const clef = pick(['treble', 'bass']);
    const oct = scaleOct(key, clef);
    const good = M.scale(key, oct, 'natural');
    const build = notes => ({ clef, notes: noSig(notes).map(n => n + '/q').join(' '), spacing: 24 });
    // wrong 1: one note missing its accidental; wrong 2: an extra accidental on the 4th
    const w1 = good.slice(); const i1 = good.findIndex((n, i) => i > 0 && i < 7 && i !== 3 && i !== 6 && M.parse(n).acc);
    if (i1 >= 0) w1[i1] = M.parse(w1[i1]).l + M.parse(w1[i1]).o;
    else { const p2 = M.parse(w1[1]); w1[1] = p2.l + (p2.acc ? '' : (KEYS[key].count < 0 ? 'b' : '#')) + p2.o; }
    const w2 = good.slice(); const p4 = M.parse(w2[3]); w2[3] = p4.l + (p4.acc === 'b' ? '' : '#') + p4.o;
    const w3 = good.slice(); const p7 = M.parse(w3[6]); w3[6] = p7.l + (p7.acc === '#' ? '' : 'b') + p7.o;
    return mcStaff(`Which is the scale of <b>${keyName(key)}</b> (written with accidentals)?`, build(good), [build(w1), build(w2), build(w3)], {
      explain: `${keyName(key)}: ${notesOf(good)}. Semitones between notes <b>3–4</b> and <b>7–8</b>.`,
      explainVisual: { staff: Object.assign(build(good), { play: true }) }
    });
  };
  G['minor-form4'] = () => {
    const key = pick(M.MINORS.concat(['F#m', 'Cm', 'F#m', 'Cm']));
    const form = pick(['natural', 'harmonic', 'melodic']);
    const { spec } = scaleSpec(key, form, { down: false });
    const r7 = nice(KEYS[key].raised + '4'), r6 = nice(M.raise(M.scale(key, 4, 'natural')[5]), true);
    return mc(`This is a scale of <b>${keyName(key)}</b> going up. Which kind?`, { natural: 'Natural minor', harmonic: 'Harmonic minor', melodic: 'Melodic minor' }[form], ['Natural minor', 'Harmonic minor', 'Melodic minor', 'Major'], {
      visual: { staff: spec },
      explain: form === 'harmonic' ? `Only the 7th note is raised (to <b>${r7}</b>): <b>harmonic minor</b>.` :
        form === 'melodic' ? `Both the 6th and 7th notes are raised going up (<b>${r6}</b> and <b>${r7}</b>): <b>melodic minor</b>.` :
          `No notes are raised: it uses just the key signature, so it is the <b>natural minor</b> (Aeolian mode).`
    });
  };
  G['raised-notes4'] = () => {
    const key = pick(['F#m', 'Cm', 'F#m', 'Cm', 'Bm', 'Gm', 'Em', 'Dm', 'Am']);
    const form = pick(['harmonic', 'melodic']);
    const nat = M.scale(key, 4, 'natural');
    const r7 = nice(M.raise(nat[6]), true), r6 = nice(M.raise(nat[5]), true);
    const correct = form === 'harmonic' ? `${r7} only` : `${r6} and ${r7}`;
    const wrongs = form === 'harmonic' ? [`${r6} and ${r7}`, `${nice(nat[6], true)} only`, `${nice(M.raise(nat[2]), true)} only`] : [`${r7} only`, `${nice(nat[5], true)} and ${nice(nat[6], true)}`, `${nice(M.raise(nat[2]), true)} and ${r7}`];
    return mc(`In the <b>${form} minor</b> scale of <b>${keyName(key)}</b> going up, which notes are raised?`, correct, wrongs, {
      explain: `${keyName(key)} ${form}: ${notesOf(M.scale(key, 4, form))}.` + (form === 'melodic' ? ' Going <b>down</b>, the melodic minor uses the natural minor (the 6th and 7th go back down).' : ' The raised 7th is the same going up and down.')
    });
  };
  G['melodic-facts'] = fact([
    ['The melodic minor scale raises the 6th and 7th notes…', 'Going up only', ['Going down only', 'Both ways', 'Never'], 'Going up: 6th and 7th raised. Going <b>down</b> it is the same as the natural minor.'],
    ['Going down, the melodic minor is the same as the…', 'Natural minor', ['Harmonic minor', 'Major scale', 'Chromatic scale'], 'Coming down, the raised notes go back: it sounds like the <b>natural minor</b>.'],
    ['In F♯ harmonic minor, the 7th note is…', 'E♯', ['E', 'F', 'D♯'], 'The 7th of F♯ minor is E, raised to <b>E♯</b> (the same key as F on a piano).'],
    ['In C harmonic minor, the 7th note is…', 'B♮', ['B♭', 'C♯', 'A♮'], 'The key signature makes B flat; raise it to <b>B♮</b>.'],
    ['In C melodic minor going up, the raised notes are…', 'A♮ and B♮', ['A♭ and B♭', 'B♮ only', 'E♮ and B♮'], 'C melodic minor up: C D E♭ F G <b>A♮ B♮</b> C.'],
    ['In F♯ melodic minor going up, the raised notes are…', 'D♯ and E♯', ['E♯ only', 'D and E', 'C♯ and D♯'], 'F♯ melodic minor up: F♯ G♯ A B C♯ <b>D♯ E♯</b> F♯.'],
    ['Which key has three flats?', 'E♭ major / C minor', ['A major / F♯ minor', 'B♭ major / G minor', 'A♭ major / F minor'], 'Three flats (B♭ E♭ A♭) = <b>E♭ major</b> and its relative <b>C minor</b>.'],
    ['Which key has three sharps?', 'A major / F♯ minor', ['E♭ major / C minor', 'D major / B minor', 'E major / C♯ minor'], 'Three sharps (F♯ C♯ G♯) = <b>A major</b> and its relative <b>F♯ minor</b>.'],
    ['The natural minor scale is also called the…', 'Aeolian mode', ['Melodic minor', 'Chromatic scale', 'Dorian mode'], 'Natural minor = <b>Aeolian mode</b>.']
  ]);

  // =====================================================================
  // 10. Circle of 5ths & relative keys up to 3 sharps / flats
  G['relative4'] = () => {
    const k = pick(M.ALL_KEYS);
    const rel = KEYS[k].rel;
    const toMinor = !isMinor(k);
    const pool = (toMinor ? M.MINORS : M.MAJORS).filter(x => x !== rel);
    return mc(`What is the <b>relative ${toMinor ? 'minor' : 'major'}</b> of <b>${keyName(k)}</b>?`, keyName(rel), shuffle(pool).map(keyName), {
      explain: `${keyName(k)} and ${keyName(rel)} share the key signature: <b>${KEYS[k].sigText}</b>. ` +
        (toMinor ? 'The relative minor starts on the <b>6th note</b> of the major scale (3 semitones down).' : 'The relative major starts on the <b>3rd note</b> of the minor scale (3 semitones up).')
    });
  };
  const SIG_Q = [
    ['Which minor key has three flats in its key signature?', 'C minor', ['G minor', 'F minor', 'D minor']],
    ['Which major key has two sharps in its key signature?', 'D major', ['A major', 'G major', 'E major']],
    ['Which minor key has three sharps in its key signature?', 'F♯ minor', ['B minor', 'C♯ minor', 'E minor']],
    ['Which major key has three sharps in its key signature?', 'A major', ['D major', 'E major', 'E♭ major']],
    ['Which minor key has two flats in its key signature?', 'G minor', ['C minor', 'D minor', 'B♭ minor']],
    ['Which minor key has one sharp in its key signature?', 'E minor', ['B minor', 'A minor', 'F♯ minor']],
    ['Which major key has no flats or sharps?', 'C major', ['A major', 'G major', 'F major']],
    ['Which major key has three flats in its key signature?', 'E♭ major', ['B♭ major', 'A♭ major', 'C minor']],
    ['Which minor key has two sharps in its key signature?', 'B minor', ['F♯ minor', 'E minor', 'D minor']],
    ['Going clockwise round the circle of 5ths from D major, the next key is…', 'A major', ['G major', 'E major', 'B♭ major']],
    ['Going anticlockwise round the circle of 5ths from B♭ major, the next key is…', 'E♭ major', ['F major', 'C major', 'A♭ major']],
    ['Going clockwise from B minor on the circle of 5ths, you reach…', 'F♯ minor', ['E minor', 'C♯ minor', 'G minor']],
    ['Going anticlockwise from G minor on the circle of 5ths, you reach…', 'C minor', ['D minor', 'F minor', 'E♭ minor']],
    ['Each step clockwise round the circle of 5ths goes…', 'Up a perfect 5th and adds a sharp', ['Up a 4th and adds a sharp', 'Down a 5th and adds a sharp', 'Up a semitone'], ''],
    ['Each step anticlockwise round the circle of 5ths goes…', 'Down a perfect 5th and adds a flat', ['Up a 5th and adds a flat', 'Down a 3rd', 'Up a semitone and adds a flat'], '']
  ];
  G['circle-facts4'] = () => {
    const [p, c, w, e] = pick(SIG_Q);
    return mc(p, c, shuffle(w), { explain: e || `The answer is <b>${c}</b>. Use the circle of 5ths: sharps go clockwise, flats anticlockwise, and each major key has its relative minor beside it.`, explainVisual: { html: 'circle' } });
  };

  // =====================================================================
  // 11. Labelling scales & degree names
  G['label-scale'] = () => {
    const key = pick(M.ALL_KEYS);
    const minor = isMinor(key);
    const form = minor ? pick(['natural', 'harmonic', 'melodic']) : 'major';
    const down = Math.random() < 0.45;
    const { spec } = scaleSpec(key, minor ? form : 'natural', { down, sig: Math.random() < 0.6 });
    const dir = down ? 'going down' : 'going up';
    let label;
    if (!minor) label = `${keyName(key)} ${dir}`;
    else if (down && (form === 'natural' || form === 'melodic')) label = `${keyName(key).replace(' minor', '')} natural or melodic minor ${dir}`;
    else label = `${keyName(key).replace(' minor', '')} ${form} minor ${dir}`;
    const rel = KEYS[key].rel;
    const other = minor ? [`${keyName(rel)} ${dir}`, `${keyName(key).replace(' minor', '')} harmonic minor ${down ? 'going up' : 'going down'}`, `${keyName(key).replace(' minor', '')} ${form === 'harmonic' ? 'melodic' : 'harmonic'} minor ${dir}`]
      : [`${keyName(rel).replace(' minor', '')} natural minor ${dir}`, `${keyName(key)} ${down ? 'going up' : 'going down'}`, `${keyName(pick(M.MAJORS.filter(k => k !== key)))} ${dir}`];
    return mc('Label this scale:', label, other, {
      visual: { staff: spec },
      explain: (minor ? (down && form !== 'harmonic' ? `No raised 7th going down: the <b>natural</b> and <b>melodic</b> minor are the same coming down, so either label is right. ` : form === 'harmonic' ? `Only the 7th is raised: harmonic minor. ` : form === 'melodic' ? `The 6th and 7th are raised going up: melodic minor. ` : 'No raised notes: natural minor. ') : 'The semitones fall between notes 3–4 and 7–8, so it is a major scale. ') +
        `Answer: <b>${label}</b>.`
    });
  };
  G['degree-name4'] = () => {
    const key = pick(M.ALL_KEYS);
    const which = pick([['subdominant', 3], ['dominant', 4], ['tonic', 0]]);
    const s = M.scale(key, 4, 'natural');
    const correct = nice(s[which[1]]);
    return mc(`Which note is the <b>${which[0]}</b> of <b>${keyName(key)}</b>?`, correct, shuffle(uniq([nice(s[1]), nice(s[2]), nice(s[3]), nice(s[4]), nice(s[5]), nice(s[0])])), {
      explain: `${keyName(key)}: ${notesOf(s.slice(0, 7))}. The ${which[0]} is the <b>${ORD[which[1] + 1]}</b> note: <b>${correct}</b>.` + (which[0] === 'subdominant' && !isMinor(key) ? ' In sol-fa it is <b>fa</b>.' : '')
    });
  };

  // =====================================================================
  // 12. Tonic triads and their inversions
  function triadNotes(key, inv, clef) {
    const oct = clef === 'treble' ? 4 : clef === 'alto' ? 3 : (['g', 'a', 'b'].includes(KEYS[key].tonic[0]) ? 2 : 3);
    return inv === 2 ? M.secondInversion(key, oct) : inv === 1 ? M.firstInversion(key, oct) : M.triad(key, oct);
  }
  G['inversion-id4'] = () => {
    const key = pick(M.ALL_KEYS);
    const inv = rand(0, 2);
    const clef = pick(['treble', 'bass', 'alto']);
    const t = triadNotes(key, inv, clef);
    const names = ['Root position', 'First inversion', 'Second inversion'];
    return mc(`This is the tonic triad of <b>${keyName(key)}</b>. Which position is it in?`, names[inv], names, {
      visual: { staff: { clef, key, notes: wr(t, key).join('.') + '/w', width: 180, play: true } },
      explain: `The bottom note is <b>${nice(t[0])}</b>, the ${['root', '3rd', '5th'][inv]} of the chord, so it is in <b>${names[inv].toLowerCase()}</b>. Root at the bottom = root position, 3rd at the bottom = first inversion, 5th at the bottom = second inversion.`
    });
  };
  G['inv-label'] = () => {
    const key = pick(M.ALL_KEYS);
    const inv = rand(0, 2);
    const clef = pick(['treble', 'bass']);
    const t = triadNotes(key, inv, clef);
    const sym = Math.random() < 0.5;
    const correct = sym ? M.chordSymbol(key, 'I', inv) : M.roman(key, 'I', inv);
    const wrongs = sym ? [0, 1, 2].filter(i => i !== inv).map(i => M.chordSymbol(key, 'I', i)).concat([M.chordSymbol(KEYS[key].rel, 'I', inv)])
      : [0, 1, 2].filter(i => i !== inv).map(i => M.roman(key, 'I', i)).concat([isMinor(key) ? 'I' + ['', 'b', 'c'][inv] : 'i' + ['', 'b', 'c'][inv]]);
    return mc(`This triad is in <b>${keyName(key)}</b>. Which ${sym ? '<b>chord symbol</b> fits above it' : '<b>Roman numeral</b> fits below it'}?`, correct, wrongs, {
      visual: { staff: { clef, key, notes: wr(t, key).join('.') + '/w', width: 180, play: true } },
      explain: sym ? `It is the ${keyName(key)} tonic chord with <b>${nice(t[0])}</b> in the bass. A chord symbol shows an inversion by adding the bass note after a slash: <b>${correct}</b>.` :
        `Root position = ${M.roman(key, 'I', 0)}, first inversion = ${M.roman(key, 'I', 1)}, second inversion = ${M.roman(key, 'I', 2)}. ${isMinor(key) ? 'Minor keys use small letters.' : 'Major keys use capitals.'} So it is <b>${correct}</b>.`
    });
  };
  G['triad-notes4'] = () => {
    const key = pick(M.ALL_KEYS);
    const inv = rand(0, 2);
    const t = triadNotes(key, inv, 'treble');
    const fmt = arr => arr.map(n => nice(n)).join(' ');
    const wrongs = [0, 1, 2].filter(i => i !== inv).map(i => fmt(triadNotes(key, i, 'treble')));
    const rel = triadNotes(KEYS[key].rel, inv, 'treble');
    wrongs.push(fmt(rel));
    const names = ['root position', 'first inversion', 'second inversion'];
    return mc(`Which notes (bottom to top) make the tonic triad of <b>${keyName(key)}</b> in <b>${names[inv]}</b>?`, fmt(t), wrongs, {
      explain: `The tonic triad is <b>${fmt(M.triad(key, 4))}</b>. In ${names[inv]} the ${['root', '3rd', '5th'][inv]} is at the bottom: <b>${fmt(t)}</b>.`,
      explainVisual: { staff: { clef: 'treble', notes: t.map(M.plain).join('.') + '/w', width: 170, play: true } }
    });
  };
  G['inv-facts'] = fact([
    ['A triad in second inversion has which note at the bottom?', 'The 5th', ['The root', 'The 3rd', 'The 7th'], 'Second inversion: the <b>5th</b> is in the bass.'],
    ['The Roman numeral Ic means…', 'Tonic chord in second inversion (major key)', ['Chord I played three times', 'Tonic chord in first inversion', 'Chord 1 in C major only'], '<b>c</b> = second inversion; <b>b</b> = first inversion.'],
    ['The chord symbol C/E means…', 'A C major chord with E in the bass', ['C then E', 'C major or E major', 'A C chord with no E'], 'The letter after the slash is the <b>bass note</b>: C/E is first inversion.'],
    ['In A minor, the tonic chord in second inversion is labelled…', 'ic or Am/E', ['Ic or A/E', 'ib or Am/C', 'iii or C'], 'Minor key: small <b>ic</b>; chord symbol <b>Am/E</b>.'],
    ['In figured bass, 6/4 under a note means…', 'Second inversion', ['First inversion', 'Root position', 'A dominant 7th'], 'Figured bass: 5/3 root, 6/3 first inversion, <b>6/4 second inversion</b>. (Just for interest!)']
  ]);

  // =====================================================================
  // 13. Arpeggios & broken chords
  G['arp-name4'] = () => {
    const key = pick(M.ALL_KEYS);
    const clef = pick(['treble', 'bass', 'alto']);
    const oct = scaleOct(key, clef);
    const up = Math.random() < 0.6;
    let a = M.arpeggio(key, oct);
    if (!up) a = a.slice().reverse();
    const useSig = Math.random() < 0.6;
    const notes = a.map(n => (useSig ? M.written(n, key) : M.plain(n)) + '/q').join(' ') + ' |';
    const dir = up ? 'going up' : 'going down';
    const rel = KEYS[key].rel;
    return mc('Name this arpeggio:', `${keyName(key)} arpeggio ${dir}`, [`${keyName(key)} arpeggio ${up ? 'going down' : 'going up'}`, `${keyName(rel)} arpeggio ${dir}`, `${keyName(pick(M.ALL_KEYS.filter(k => k !== key && k !== rel)))} arpeggio ${dir}`], {
      visual: { staff: { clef, key: useSig ? key : undefined, time: '4/4', notes, play: true } },
      explain: `The notes are ${notesOf(a)}: notes 1-3-5-8 of <b>${keyName(key)}</b>, ${dir}.`
    });
  };
  G['broken-chord4'] = () => {
    const key = pick(M.ALL_KEYS);
    const t = M.triad(key, 4);
    const letters = t.map(n => M.parse(n).l);
    const chordNotes = M.scaleNotes(key, 'natural', 'g3', 'g5').filter(n => letters.includes(M.parse(n).l));
    const down = Math.random() < 0.5;
    const start = down ? rand(5, chordNotes.length - 1) : rand(0, chordNotes.length - 6);
    const groups = [];
    for (let g = 0; g < 4; g++) {
      const base = down ? start - g : start + g;
      const tri = down ? [base, base - 1, base - 2] : [base, base + 1, base + 2];
      if (tri.some(i => i < 0 || i >= chordNotes.length)) break;
      groups.push('[' + tri.map(i => M.written(chordNotes[i], key) + '/8t').join(' ') + ']');
    }
    const rel = KEYS[key].rel;
    return mc('This broken chord uses triplet quavers. Which key\'s tonic triad is it made from?', keyName(key), [keyName(rel)].concat(shuffle(M.ALL_KEYS.filter(k => k !== key && k !== rel)).slice(0, 2).map(keyName)), {
      visual: { staff: { clef: 'treble', key, time: '4/4', notes: groups.join(' ') + ' |', play: true, spacing: 26 } },
      explain: `It uses only <b>${t.map(n => nice(n)).join(', ')}</b>, the tonic triad of <b>${keyName(key)}</b>, in patterns of three notes (triplets: 3 quavers in the time of 2).`
    });
  };
  G['arp-facts4'] = fact([
    ['Triplet quavers fit…', 'Three quavers in the time of two', ['Two quavers in the time of three', 'Three quavers in a dotted crotchet only', 'Four in the time of three'], 'A triplet squeezes <b>3 quavers into the time of 2</b> (one crotchet beat).'],
    ['Do you need a bracket for a group of three beamed triplet quavers?', 'No, just the little 3', ['Yes, always', 'Only in minor keys', 'Only going down'], 'The workbook says you need not bracket three beamed triplet quavers; other groupings need a bracket.'],
    ['A minor arpeggio uses which notes of the scale?', '1, 3, 5 and 8', ['1, 2, 3 and 4', '1, 3, 5 and the raised 7th', '1, 4, 5 and 8'], 'Arpeggios use the tonic triad notes <b>1-3-5-8</b>; no raised 7th.'],
    ['The arpeggio of E♭ major uses…', 'E♭ G B♭ E♭', ['E♭ G♭ B♭ E♭', 'E G B E', 'E♭ G A♭ E♭'], 'E♭ major tonic triad: <b>E♭ G B♭</b>.'],
    ['The arpeggio of F♯ minor uses…', 'F♯ A C♯ F♯', ['F♯ A♯ C♯ F♯', 'F A C F', 'F♯ A C F♯'], 'F♯ minor tonic triad: <b>F♯ A C♯</b>.']
  ]);

  // =====================================================================
  // 14. Working out the key of a piece
  function makeTune(key) {
    const minor = isMinor(key);
    const s = M.scaleNotes(key, 'harmonic', 'b3', 'e5');
    const tonicIdx = s.findIndex(n => M.parse(n).l === KEYS[key].tonic[0] && M.dIndex(n) >= M.dIndex('c4'));
    const at = d => s[Math.max(0, Math.min(s.length - 1, tonicIdx + d))];
    const degs = [pick([0, 2, 4])];
    while (degs.length < 4) {
      let nx = degs[degs.length - 1] + pick([-2, -1, 1, 1, 2]);
      nx = Math.max(0, Math.min(5, nx));
      degs.push(nx);
    }
    degs.push(pick([4, 2]), -1, 0);
    let real = degs.map(at);
    if (!minor) real = real.map((n, i) => degs[i] === -1 ? M.scaleNotes(key, 'natural', 'b2', 'e6').find(x => M.dIndex(x) === M.dIndex(n)) : n);
    const toks = real.map((n, i) => M.written(n, key) + (i === 6 ? '/h' : '/q'));
    return { real, notes: `${toks.slice(0, 4).join(' ')} | ${toks.slice(4).join(' ')} |]` };
  }
  G['key-of-tune4'] = () => {
    const key = pick(M.ALL_KEYS.concat(M.NEW_KEYS));
    const t = makeTune(key);
    const rel = KEYS[key].rel;
    const minor = isMinor(key);
    return mc('Which key is this tune in? 🔑', keyName(key), [keyName(rel)].concat(shuffle(M.ALL_KEYS.filter(k => k !== key && k !== rel)).slice(0, 2).map(keyName)), {
      visual: { staff: { clef: 'treble', key, time: '4/4', notes: t.notes, play: true, spacing: 32 } },
      explain: `The key signature (${KEYS[key].sigText}) fits <b>${keyName(minor ? rel : key)}</b> or <b>${keyName(minor ? key : rel)}</b>. ` +
        (minor ? `The <b>${nice(KEYS[key].raised + '4', true)}</b> (raised 7th of ${keyName(key)}) and the ending on <b>${M.tonicNice(key)}</b> show it is <b>${keyName(key)}</b>.` :
          `There is no raised 7th for ${keyName(rel)}, and the tune ends on <b>${M.tonicNice(key)}</b>, so it is <b>${keyName(key)}</b>.`)
    });
  };
  G['key-detect-facts4'] = fact([
    ['A piece has three sharps and lots of E♯s. It is probably in…', 'F♯ minor', ['A major', 'E major', 'C♯ minor'], 'Three sharps = A major or F♯ minor. <b>E♯</b> is the raised 7th of F♯ minor.'],
    ['A piece has three flats and lots of B♮s. It is probably in…', 'C minor', ['E♭ major', 'B♭ major', 'G minor'], 'Three flats = E♭ major or C minor. <b>B♮</b> is the raised 7th of C minor.'],
    ['A piece has three flats, no B♮s, and ends on E♭. It is in…', 'E♭ major', ['C minor', 'B♭ major', 'A♭ major'], 'No raised 7th for C minor, ending on E♭: <b>E♭ major</b>.'],
    ['A piece has two sharps and some A♯s. It is probably in…', 'B minor', ['D major', 'F♯ minor', 'A major'], 'Two sharps = D major or B minor; <b>A♯</b> is B minor\'s raised 7th.'],
    ['A piece has two flats and some F♯s. It is probably in…', 'G minor', ['B♭ major', 'D minor', 'C minor'], 'Two flats = B♭ major or G minor; <b>F♯</b> is G minor\'s raised 7th.'],
    ['Which two clues help you choose between a major key and its relative minor?', 'Raised 7th accidentals and the last note', ['The clef and the tempo', 'The dynamics and the time signature', 'The title and the composer'], 'Look for the <b>raised 7th</b> of the minor key, and check the <b>final note / chord</b>.']
  ]);

  // =====================================================================
  // 15. Subdominant triads; 16. primary chords and progressions
  G['subdom-chord'] = () => {
    const key = pick(M.ALL_KEYS);
    const minor = isMinor(key);
    const raised6 = minor && Math.random() < 0.25;
    const c = M.chord(key, 'IV', 4, { raised6 });
    const fmt = arr => arr.map(n => nice(n)).join(' ');
    const wrongs = [fmt(M.chord(key, 'V', 4)), fmt(M.chord(key, 'I', 4)), fmt(M.chord(key, 'IV', 4, { raised6: !raised6 && minor })), fmt([c[0], M.raise(c[1]), c[2]])];
    return mc(`Which notes make the <b>subdominant</b> triad of <b>${keyName(key)}</b>${raised6 ? ' using the <b>raised 6th</b> (melodic minor)' : ''}?`, fmt(c), wrongs, {
      explain: `The subdominant is the <b>4th</b> note of the scale, ${nice(c[0])}. Build a triad on it (every other note): <b>${fmt(c)}</b>.` + (minor ? (raised6 ? ' With the raised 6th the chord becomes major: <b>IV</b>.' : ' In a minor key it is a minor chord: <b>iv</b>.') : ' In a major key it is a major chord: <b>IV</b>.'),
      explainVisual: { staff: { clef: 'treble', key, notes: wr(c, key).join('.') + '/w', width: 170, play: true } }
    });
  };
  G['subdom-label'] = () => {
    const key = pick(M.ALL_KEYS);
    const minor = isMinor(key);
    const raised6 = minor && Math.random() < 0.3;
    const sym = Math.random() < 0.5;
    const c = M.chord(key, 'IV', 4, { raised6 });
    const correct = sym ? M.chordSymbol(key, 'IV', 0, { raised6 }) : M.roman(key, 'IV', 0, { raised6 });
    const wrongs = sym ? [M.chordSymbol(key, 'V'), M.chordSymbol(key, 'I'), minor ? M.chordSymbol(key, 'IV', 0, { raised6: !raised6 }) : M.chordSymbol(key, 'IV') + 'm']
      : ['V', minor ? 'i' : 'I', raised6 ? 'iv' : 'IV', 'iii'].filter(x => x !== correct);
    return mc(`This is the subdominant triad of <b>${keyName(key)}</b>. Which ${sym ? '<b>chord symbol</b>' : '<b>Roman numeral</b>'} fits?`, correct, wrongs, {
      visual: { staff: { clef: pick(['treble', 'bass']) === 'treble' ? 'treble' : 'treble', key, notes: wr(c, key).join('.') + '/w', width: 180, play: true } },
      explain: `The chord is ${notesOf(c)}. Its bottom interval is a <b>${M.chordQuality(key, 'IV', { raised6 })} 3rd</b>, so it is ${M.chordQuality(key, 'IV', { raised6 }) === 'minor' ? 'a minor chord' : 'a major chord'}: <b>${correct}</b>.`
    });
  };
  G['chord-func'] = () => {
    const key = pick(M.ALL_KEYS);
    const f = pick(['I', 'IV', 'V']);
    const clef = pick(['treble', 'bass']);
    const oct = clef === 'treble' ? 4 : 3;
    let c = M.chord(key, f, oct);
    if (clef === 'treble' && M.dIndex(c[2]) > M.dIndex('a5')) c = M.chord(key, f, 3);
    if (clef === 'bass' && M.dIndex(c[2]) > M.dIndex('c4')) c = M.chord(key, f, 2);
    const correct = M.roman(key, f);
    return mc(`In <b>${keyName(key)}</b>, which chord is this?`, correct, uniq(['I', 'IV', 'V', 'i', 'iv', 'ii'].filter(x => x !== correct && x.toLowerCase() !== correct.toLowerCase()).concat(isMinor(key) ? [] : [])), {
      visual: { staff: { clef, key, notes: wr(c, key).join('.') + '/w', width: 180, play: true } },
      explain: `The root (bottom note) is <b>${nice(c[0])}</b>, the ${{ I: '1st (tonic)', IV: '4th (subdominant)', V: '5th (dominant)' }[f]} note of ${keyName(key)}, so it is <b>${correct}</b>.` + (f === 'V' && isMinor(key) ? ` The raised 7th (${nice(c[1], true)}) makes it a major chord, V.` : '')
    });
  };
  G['progression-label'] = () => {
    const key = pick(M.ALL_KEYS);
    const prog = pick([['I', 'IV', 'V', 'I'], ['I', 'V', 'I', 'IV'], ['I', 'IV', 'I', 'V'], ['IV', 'V', 'I', 'I'], ['I', 'V', 'IV', 'I']]);
    const clef = pick(['treble', 'bass']);
    const notes = prog.map(f => {
      let c = M.chord(key, f, clef === 'treble' ? 4 : 3);
      if (clef === 'treble' && M.dIndex(c[2]) > M.dIndex('a5')) c = M.chord(key, f, 3);
      if (clef === 'bass' && M.dIndex(c[2]) > M.dIndex('c4')) c = M.chord(key, f, 2);
      return wr(c, key).join('.') + '/h';
    }).join(' | ') + ' |]';
    const lab = arr => arr.map(f => M.roman(key, f)).join(' – ');
    const others = shuffle([['I', 'IV', 'V', 'I'], ['I', 'V', 'I', 'IV'], ['I', 'IV', 'I', 'V'], ['IV', 'V', 'I', 'I'], ['I', 'V', 'IV', 'I'], ['V', 'IV', 'I', 'I']].filter(x => x.join() !== prog.join())).slice(0, 3);
    return mc(`These chords are in <b>${keyName(key)}</b>. Which Roman numerals label them?`, lab(prog), others.map(lab), {
      visual: { staff: { clef, key, time: '2/4', notes, play: true, bpm: 70, spacing: 40 } },
      explain: `Find each chord's root (bottom note): ${prog.map(f => nice(M.chord(key, f, 4)[0])).join(', ')}. In ${keyName(key)} those are <b>${lab(prog)}</b>.`
    });
  };
  G['primary-facts'] = fact([
    ['The 4th degree of the scale is called the…', 'Subdominant', ['Dominant', 'Mediant', 'Leading note'], 'Degree 4 = <b>subdominant</b> (fa).'],
    ['In sol-fa, the subdominant of a major key is…', 'Fa', ['Soh', 'Doh', 'Te'], 'Doh re mi <b>fa</b>: the 4th note.'],
    ['The subdominant chord in C major is…', 'F (IV)', ['G (V)', 'Dm (ii)', 'C (I)'], 'F A C = <b>F</b>, Roman numeral <b>IV</b>.'],
    ['The subdominant chord in A minor is usually…', 'Dm (iv)', ['D (IV) always', 'E (V)', 'Am (i)'], 'D F A = <b>Dm, iv</b>. With the melodic minor\'s raised 6th (F♯) it becomes D (IV).'],
    ['Why is the subdominant in A minor written iv (small)?', 'Its bottom interval is a minor 3rd', ['It is a quiet chord', 'It is in second inversion', 'It has no 5th'], 'D to F is a <b>minor 3rd</b>, so it is a minor chord: small letters.'],
    ['In a minor key, the dominant chord (V) uses…', 'The raised 7th', ['The natural 7th', 'The raised 6th only', 'No accidentals ever'], 'V in minor includes the <b>raised 7th</b>, making it a major chord (e.g. E G♯ B in A minor).'],
    ['The primary chords in a major key are…', 'I, IV and V', ['I, II and III', 'II, V and VI', 'I, III and V'], 'Tonic, subdominant and dominant: <b>I, IV, V</b>.']
  ]);

  // =====================================================================
  // 17. Cadences (perfect and plagal)
  // SATB voicing helpers -------------------------------------------------
  const VR = { s: ['c4', 'g5'], a: ['g3', 'd5'], t: ['c3', 'g4'], b: ['e2', 'd4'] };
  const inR = (n, r) => M.dIndex(n) >= M.dIndex(r[0]) && M.dIndex(n) <= M.dIndex(r[1]);
  // all root-position voicings of a chord with the root doubled (bass = root)
  function voicings(key, func, opts) {
    const c = M.chord(key, func, 4, opts);
    const letters = c.map(n => M.parse(n).l);
    const form = func === 'IV' && isMinor(key) && opts && opts.raised6 ? 'melodic' : (func === 'V' || func === 'V7') ? 'harmonic' : 'natural';
    const pool = M.scaleNotes(key, form, 'e2', 'g5').filter(n => letters.includes(M.parse(n).l));
    const roots = pool.filter(n => M.parse(n).l === letters[0]);
    const out = [];
    roots.filter(n => inR(n, ['e2', 'd3'])).forEach(b => {
      pool.filter(n => inR(n, VR.t) && M.midi(n) > M.midi(b)).forEach(t => {
        pool.filter(n => inR(n, VR.a) && M.midi(n) > M.midi(t) && M.midi(n) - M.midi(t) <= 12).forEach(a => {
          pool.filter(n => inR(n, VR.s) && M.midi(n) > M.midi(a) && M.midi(n) - M.midi(a) <= 12).forEach(s => {
            const ls = [s, a, t].map(n => M.parse(n).l);
            const need = func === 'V7' ? letters.slice(1) : letters; // V7: 3rd, 5th, 7th above the root
            if (need.every(l => ls.includes(l)) && (func === 'V7' || ls.filter(l => l === letters[0]).length === 1)) out.push({ s, a, t, b });
          });
        });
      });
    });
    return out;
  }
  const vDist = (x, y) => ['s', 'a', 't', 'b'].reduce((acc, v) => acc + Math.abs(M.midi(x[v]) - M.midi(y[v])), 0);
  function grandFor(key, chords, extra) {
    // chords: [{s,a,t,b, label?, sym?}] ; durations: semibreves
    const w = (n) => M.written(n, key);
    const tre1 = chords.map(c => `${w(c.s)}/w${c.sym ? '^' + c.sym : ''}`).join(' | ') + ' |]';
    const tre2 = chords.map(c => `${w(c.a)}/w`).join(' | ') + ' |]';
    const bas1 = chords.map(c => `${w(c.t)}/w`).join(' | ') + ' |]';
    const bas2 = chords.map(c => `${w(c.b)}/w${c.label ? '@' + c.label : ''}`).join(' | ') + ' |]';
    return Object.assign({ key, treble: [tre1, tre2], bass: [bas1, bas2], play: true, bpm: 70, spacing: 60 }, extra || {});
  }
  function cadencePair(key, type) {
    const f1 = type === 'plagal' ? 'IV' : 'V';
    const v1 = pick(voicings(key, f1));
    const ok = voicings(key, 'I').filter(v => !parallels(v1, v));
    const pool = ok.length ? ok : voicings(key, 'I');
    const v2 = pool.sort((a, b) => vDist(v1, a) - vDist(v1, b))[0];
    return [v1, v2];
  }
  // parallel 5ths / octaves between any two parts
  function parallels(x, y) {
    const parts = ['s', 'a', 't', 'b'];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const p = parts[i], q = parts[j];
      const i1 = ((M.midi(x[p]) - M.midi(x[q])) % 12 + 12) % 12, i2 = ((M.midi(y[p]) - M.midi(y[q])) % 12 + 12) % 12;
      const moved = x[p] !== y[p] && x[q] !== y[q];
      if (moved && i1 === i2 && (i1 === 7 || i1 === 0)) return true;
    }
    return false;
  }
  G['cadence-id'] = () => {
    const key = pick(M.ALL_KEYS);
    const type = pick(['perfect', 'plagal']);
    const [a, b] = cadencePair(key, type);
    const name = t => `${t === 'perfect' ? 'Perfect' : 'Plagal'} cadence in ${keyName(key)}`;
    const rel = KEYS[key].rel;
    return mc('Name this cadence:', name(type), [name(type === 'perfect' ? 'plagal' : 'perfect'), `${type === 'perfect' ? 'Perfect' : 'Plagal'} cadence in ${keyName(rel)}`, `${type === 'perfect' ? 'Plagal' : 'Perfect'} cadence in ${keyName(rel)}`], {
      visual: { grand: grandFor(key, [a, b]) },
      explain: `The last chord is ${M.chordSymbol(key, 'I')} (the tonic of ${keyName(key)}${isMinor(key) ? `; the raised 7th ${nice(KEYS[key].raised + '4', true)} ${type === 'perfect' ? 'in the V chord also shows the minor key' : ''}` : ''}). ` +
        (type === 'perfect' ? `The chords are <b>${M.roman(key, 'V')} – ${M.roman(key, 'I')}</b> (dominant to tonic): a <b>perfect cadence</b>, also called a full close.` :
          `The chords are <b>${M.roman(key, 'IV')} – ${M.roman(key, 'I')}</b> (subdominant to tonic): a <b>plagal cadence</b>, the “Amen” cadence.`),
      explainVisual: { grand: grandFor(key, [Object.assign({}, a, { label: M.roman(key, type === 'perfect' ? 'V' : 'IV') }), Object.assign({}, b, { label: M.roman(key, 'I') })]) }
    });
  };
  G['cadence-facts'] = fact([
    ['A plagal cadence is the chord progression…', 'IV – I (or iv – i)', ['V – I', 'I – V', 'I – IV'], 'Plagal = <b>subdominant to tonic</b>.'],
    ['A perfect cadence is the chord progression…', 'V – I (or V – i)', ['IV – I', 'I – V', 'V – IV'], 'Perfect = <b>dominant to tonic</b>.'],
    ['A plagal cadence is sometimes called…', 'The Amen cadence', ['The full close', 'The half close', 'The interrupted cadence'], 'It is often sung to “A-men” at the end of hymns: the <b>Amen cadence</b> (or church cadence).'],
    ['Compared with a perfect cadence, a plagal cadence sounds…', 'Calmer', ['More final and stronger', 'Unfinished', 'Faster'], 'The plagal cadence sounds <b>calmer</b> and gentler.'],
    ['Cadences work in music rather like…', 'Punctuation in sentences', ['Bar lines', 'Key signatures', 'Tempo marks'], 'Cadences are musical <b>punctuation</b>: they end phrases.'],
    ['In a minor key, a plagal cadence is…', 'iv – i', ['V – i', 'IV – I always', 'i – iv'], 'In minor: <b>iv – i</b> (or IV – i if the 6th is raised).'],
    ['Another name for a perfect cadence is…', 'Full close', ['Half close', 'Amen cadence', 'Church cadence'], 'Perfect cadence = <b>full close</b>.'],
    ['A perfect cadence can also be V⁷ – I. Is it still called perfect?', 'Yes', ['No, it becomes plagal', 'No, it becomes imperfect', 'Only in minor keys'], 'V⁷ – I is still a <b>perfect cadence</b>.']
  ]);

  // =====================================================================
  // 18. Dominant 7th
  G['dom7-notes'] = () => {
    const key = pick(M.ALL_KEYS);
    const c = M.chord(key, 'V7', 4);
    const fmt = arr => arr.map(n => nice(n, true)).join(' ');
    const v = M.chord(key, 'V', 4);
    const wrongs = [fmt(v), fmt(c.slice(0, 3).concat([M.raise(c[3])])), fmt(M.chord(key, 'I', 4).concat([M.scale(key, 4, 'natural')[6]]))];
    if (isMinor(key)) wrongs.push(fmt([c[0], M.scale(key, 4, 'natural')[6], c[2], c[3]]));
    return mc(`Which notes make the <b>dominant 7th</b> chord of <b>${keyName(key)}</b>?`, fmt(c), shuffle(wrongs), {
      explain: `Start on the dominant (5th note), <b>${nice(c[0])}</b>, and stack 3rds: root, 3rd, 5th <b>and 7th</b>: <b>${fmt(c)}</b>.` + (isMinor(key) ? ` In a minor key the 3rd of the chord is the raised 7th of the scale (${nice(c[1], true)}).` : ''),
      explainVisual: { staff: { clef: 'treble', key, notes: wr(c, key).join('.') + '/w', width: 170, play: true } }
    });
  };
  G['dom7-label'] = () => {
    const key = pick(M.ALL_KEYS);
    const sym = Math.random() < 0.5;
    const c = M.chord(key, 'V7', 3);
    const correct = sym ? M.chordSymbol(key, 'V7') : 'V⁷';
    const wrongs = sym ? [M.chordSymbol(key, 'V'), M.chordSymbol(key, 'I') + '⁷', M.chordSymbol(key, 'IV') + '⁷', nice(c[0]) + 'm⁷'] : ['V', 'I⁷', 'IV⁷', 'v⁷'];
    const clef = pick(['treble', 'bass']);
    const notes = clef === 'treble' ? M.chord(key, 'V7', 4) : c;
    const ok = clef === 'treble' ? (M.dIndex(notes[3]) > M.dIndex('a5') ? M.chord(key, 'V7', 3) : notes) : (M.dIndex(c[3]) > M.dIndex('d4') ? M.chord(key, 'V7', 2) : c);
    return mc(`This chord is in <b>${keyName(key)}</b>. Which ${sym ? '<b>chord symbol</b>' : '<b>Roman numeral</b>'} fits?`, correct, wrongs, {
      visual: { staff: { clef, key, notes: wr(ok, key).join('.') + '/w', width: 180, play: true } },
      explain: `Four notes stacked in 3rds on the dominant (${nice(ok[0])}): the <b>dominant 7th</b>. Chord symbol <b>${M.chordSymbol(key, 'V7')}</b>, Roman numeral <b>V⁷</b> (the little 7 goes just after).`
    });
  };
  G['dom7-resolve'] = () => {
    const key = pick(M.ALL_KEYS);
    const c = M.chord(key, 'V7', 4), t = M.chord(key, 'I', 4);
    const which = pick(['lead', 'seventh']);
    if (which === 'lead') return mc(`In <b>${keyName(key)}</b>, the leading note in the V⁷ chord (${nice(c[1], true)}) usually moves to…`, `${M.tonicNice(key)} (the tonic), up a semitone`, [`${nice(c[3])}, down`, `${nice(t[1])} (the 3rd), down`, `${nice(c[0])}, it stays still`], {
      explain: `The leading note <b>rises</b> to the tonic. In ${keyName(key)}: ${nice(c[1], true)} → <b>${M.tonicNice(key)}</b>.`
    });
    return mc(`In <b>${keyName(key)}</b>, the 7th of the V⁷ chord (${nice(c[3])}) usually moves to…`, `${nice(t[1])} (the 3rd of the tonic chord), down a step`, [`${M.tonicNice(key)}, up a step`, `${nice(c[0])}, down a 3rd`, `${nice(c[3])}, it stays the same`], {
      explain: `The 7th <b>falls</b> by step to the 3rd of the tonic chord: ${nice(c[3])} → <b>${nice(t[1])}</b>. Together with the rising leading note, the diminished 5th inside V⁷ resolves.`
    });
  };
  G['dom7-facts'] = fact([
    ['A dominant 7th chord is built on…', 'The 5th degree of the scale', ['The 7th degree', 'The tonic', 'The 4th degree'], 'It is the dominant triad plus a 7th above the root: built on <b>degree 5</b>.'],
    ['How many different notes are in a dominant 7th chord?', '4', ['3', '5', '7'], 'Root, 3rd, 5th and <b>7th</b>: four notes.'],
    ['In C major the dominant 7th chord is…', 'G B D F (G⁷)', ['C E G B', 'G B D F♯', 'F A C E'], 'G⁷ = <b>G B D F</b>.'],
    ['In A minor the dominant 7th chord is…', 'E G♯ B D (E⁷)', ['E G B D', 'A C E G', 'E G♯ B D♯'], 'Use the raised 7th: <b>E G♯ B D</b>.'],
    ['Inside a root-position dominant 7th there is always a…', 'Diminished 5th', ['Augmented 4th only', 'Perfect octave', 'Minor 2nd'], 'From the 3rd up to the 7th (e.g. B–F in G⁷) is a <b>diminished 5th</b>, which gives the chord its restless feel.'],
    ['C⁷ can also be written…', 'Cdom⁷', ['Cmaj⁷', 'Cm⁷', 'C/7'], 'The workbook gives <b>Cdom⁷</b> as another way of writing C⁷.'],
    ['Which note of a dominant 7th is most often left out?', 'The 5th', ['The root', 'The 3rd', 'The 7th'], 'Composers sometimes leave out the <b>5th</b>; hardly ever the root or the 3rd.'],
    ['The dominant 7th feels as if it wants to…', 'Resolve to the tonic chord', ['Stay where it is', 'Move to the subdominant', 'Get louder'], 'It is magnetically attracted to the <b>tonic chord</b>.']
  ]);

  // =====================================================================
  // 19. Intervals: augmented 4ths, diminished 5ths (and all intervals so far)
  const INTERVALS4 = ['Minor 2nd', 'Major 2nd', 'Minor 3rd', 'Major 3rd', 'Perfect 4th', 'Augmented 4th', 'Diminished 5th', 'Perfect 5th', 'Minor 6th', 'Major 6th', 'Minor 7th', 'Major 7th', 'Perfect octave'];
  function intervalSpec(a, b, clef, harmonic, key) {
    const w = n => key ? M.written(n, key) : M.plain(n);
    return { clef, key, notes: harmonic && a !== b ? `${w(a)}.${w(b)}/w` : `${w(a)}/h ${w(b)}/h`, play: true, width: 200 };
  }
  // a random pair for a given interval name: [letter steps, semitones]
  const INT_DEF = {
    'Minor 2nd': [1, 1], 'Major 2nd': [1, 2], 'Minor 3rd': [2, 3], 'Major 3rd': [2, 4], 'Perfect 4th': [3, 5], 'Augmented 4th': [3, 6],
    'Diminished 5th': [4, 6], 'Perfect 5th': [4, 7], 'Minor 6th': [5, 8], 'Major 6th': [5, 9], 'Minor 7th': [6, 10], 'Major 7th': [6, 11], 'Perfect octave': [7, 12]
  };
  const ODD = /^(e#|b#|fb|cb)/;
  function pairFor(name, clef) {
    const lows = clef === 'bass' ? M.rangeNotes('e2', 'd3') : clef === 'alto' ? M.rangeNotes('f3', 'd4') : M.rangeNotes('c4', 'b4');
    const [l, st] = INT_DEF[name];
    for (let tries = 0; tries < 300; tries++) {
      const base = M.parse(pick(lows));
      const a = base.l + pick(['', '', '#', 'b']) + base.o;
      if (ODD.test(a)) continue;
      const b = M.moveBy(a, l, st);
      if (!b || ODD.test(b)) continue;
      return [a, b];
    }
    const a = { bass: 'c3', alto: 'g3' }[clef] || 'c4';
    return [a, M.moveBy(a, l, st)];
  }
  G['interval4'] = () => {
    const name = pick(['Augmented 4th', 'Diminished 5th', 'Augmented 4th', 'Diminished 5th', 'Perfect 4th', 'Perfect 5th', 'Major 6th', 'Minor 6th', 'Major 7th', 'Minor 7th', 'Major 3rd', 'Minor 3rd', 'Major 2nd', 'Minor 2nd']);
    const clef = pick(['treble', 'bass', 'alto']);
    const pr = pairFor(name, clef);
    const [a, b] = pr;
    const num = M.intervalNumber(a, b);
    const semis = M.midi(M.plain(b)) - M.midi(M.plain(a));
    const near = INTERVALS4.filter(x => x !== name && (x.includes(name.split(' ')[1]) || (num === 4 && x === 'Diminished 5th') || (num === 5 && x === 'Augmented 4th')));
    return mc('Name this interval:', name, shuffle(near).concat(shuffle(INTERVALS4)), {
      visual: { staff: intervalSpec(a, b, clef, Math.random() < 0.5) },
      explain: `Count the letters ${M.letterName(a)} → ${M.letterName(b)}: a <b>${ORD[num]}</b>. ${nice(a)} up to ${nice(b)} is <b>${semis} semitones</b>, so it is a <b>${name.toLowerCase()}</b>.` +
        (num === 4 ? ' (Perfect 4th = 5 semitones, augmented 4th = 6.)' : num === 5 ? ' (Perfect 5th = 7 semitones, diminished 5th = 6.)' : ''),
      explainVisual: { kb: { start: clef === 'bass' ? 'c2' : clef === 'alto' ? 'c3' : 'c4', whites: 15, labels: 'all', marks: { [kbName(a)]: { color: '#fde047' }, [kbName(b)]: { color: '#86efac' } } } }
    });
  };
  G['augdim-spot'] = () => {
    const name = pick(['Augmented 4th', 'Diminished 5th']);
    const good = pairFor(name, 'treble');
    const others = [name === 'Augmented 4th' ? 'Perfect 4th' : 'Perfect 5th', name === 'Augmented 4th' ? 'Perfect 5th' : 'Perfect 4th', name === 'Augmented 4th' ? 'Major 3rd' : 'Minor 6th'].map(n => pairFor(n, 'treble'));
    const spec = pr => ({ clef: 'treble', notes: `${M.plain(pr[0])}/h ${M.plain(pr[1])}/h` });
    return mcStaff(`Which one is an <b>${name.toLowerCase()}</b>?`, spec(good), others.map(spec), {
      explain: `${nice(good[0])} up to ${nice(good[1])} is a ${name === 'Augmented 4th' ? '4th' : '5th'} with <b>6 semitones</b>: ${name === 'Augmented 4th' ? 'one semitone bigger than a perfect 4th' : 'one semitone smaller than a perfect 5th'}.`,
      explainVisual: { staff: Object.assign(spec(good), { play: true, width: 200 }) }
    });
  };
  G['augdim-facts'] = fact([
    ['An augmented 4th is…', 'One semitone larger than a perfect 4th', ['One semitone smaller than a perfect 4th', 'The same as a perfect 5th', 'An octave plus a 4th'], 'Augment = make bigger: <b>6 semitones</b>.'],
    ['A diminished 5th is…', 'One semitone smaller than a perfect 5th', ['One semitone larger than a perfect 5th', 'The same as a major 3rd', 'Two 3rds'], 'Diminish = make smaller: <b>6 semitones</b>.'],
    ['Is a perfect 4th larger or smaller than an augmented 4th?', 'Smaller', ['Larger', 'The same', 'It depends on the clef'], 'Perfect 4th = 5 semitones, augmented 4th = 6: the perfect 4th is <b>smaller</b>.'],
    ['Is a perfect 5th larger or smaller than a diminished 5th?', 'Larger', ['Smaller', 'The same', 'It depends on the key'], 'Perfect 5th = 7, diminished 5th = 6: the perfect 5th is <b>larger</b>.'],
    ['Augmented 4ths and diminished 5ths are also called…', 'Tritones', ['Semitones', 'Unisons', 'Octaves'], 'They span three whole tones: a <b>tritone</b>.'],
    ['How many semitones are in an augmented 4th?', '6', ['5', '7', '4'], 'Exactly half an octave: <b>6 semitones</b>.'],
    ['C up to F♯ is an augmented 4th. C up to G♭ is…', 'A diminished 5th', ['An augmented 4th', 'A perfect 5th', 'A minor 6th'], 'C to G is a 5th (letters C D E F G); with G♭ it is a <b>diminished 5th</b>, the same sound as C–F♯.'],
    ['In major and minor keys, degrees 1 to 4 always make a…', 'Perfect 4th', ['Augmented 4th', 'Diminished 4th', 'Major 4th'], 'From the tonic up to the 4th degree is always a <b>perfect 4th</b>.'],
    ['Which interval is F up to B?', 'Augmented 4th', ['Perfect 4th', 'Diminished 5th', 'Perfect 5th'], 'F G A B = a 4th, and it is 6 semitones: <b>augmented 4th</b>.'],
    ['Which interval is B up to F?', 'Diminished 5th', ['Perfect 5th', 'Augmented 4th', 'Minor 6th'], 'B C D E F = a 5th of 6 semitones: <b>diminished 5th</b>.']
  ]);

  // =====================================================================
  // 20. Compound intervals; parallel 5ths and octaves
  G['compound-name'] = () => {
    const simple = pick(['Major 3rd', 'Minor 3rd', 'Perfect 5th', 'Perfect 4th', 'Major 6th', 'Diminished 5th', 'Major 2nd']);
    const pr = pairFor(simple, 'bass');
    const a = pr[0];
    const b = M.str(Object.assign(M.fromIndex(M.dIndex(pr[1]) + 7), { acc: M.parse(pr[1]).acc }));
    const name = M.intervalName(a, b);
    const n = M.intervalNumber(a, b);
    const wrongs = ['Compound ' + simple.toLowerCase().replace(/(major|minor) 3rd/, x => x.startsWith('major') ? 'minor 3rd' : 'major 3rd'), simple, 'Perfect octave', 'Compound ' + pick(['perfect 4th', 'major 2nd', 'minor 7th', 'perfect 5th', 'major 6th'])];
    return mc('Name this interval:', name, wrongs, {
      visual: { grand: { treble: M.plain(b) + '/w', bass: M.plain(a) + '/w', play: true, width: 120 } },
      explain: `It is bigger than an octave (${n} letters: a ${n}th), so it is a <b>compound</b> interval. Take away an octave and it is a ${simple.toLowerCase()}: <b>${name.toLowerCase()}</b>.`
    });
  };
  function partPair(kind) {
    // two-part writing: lower part in bass, upper in treble; two notes each
    for (let tries = 0; tries < 200; tries++) {
      const key = pick(['C', 'G', 'F', 'D']);
      const s = M.scaleNotes(key, 'natural', 'c2', 'c6');
      const li = rand(s.findIndex(n => n === M.scaleNotes(key, 'natural', 'g2', 'c6')[0]), s.findIndex(n => M.dIndex(n) >= M.dIndex('d3')));
      const step = pick([1, -1, 2, -2]);
      const l1 = s[li], l2 = s[li + step];
      if (!l2) continue;
      let u1, u2;
      if (kind === '5ths') { u1 = M.moveBy(l1, 11, 19); u2 = M.moveBy(l2, 11, 19); }
      else if (kind === '8ves') { u1 = M.moveBy(l1, 14, 24); u2 = M.moveBy(l2, 14, 24); }
      else { // contrary motion: upper moves the other way to a chord note
        u1 = s.find(n => M.dIndex(n) === M.dIndex(l1) + 9) || null; // a compound 3rd
        u2 = s.find(n => M.dIndex(n) === M.dIndex(u1 || 'c4') - step) || null;
      }
      if (!u1 || !u2) continue;
      if (![u1, u2].every(u => s.includes(u))) continue;
      if (!inR(u1, ['c4', 'g5']) || !inR(u2, ['c4', 'g5'])) continue;
      if (kind === 'contrary' && (M.intervalName(l2, u2) || '').match(/Perfect 5th|octave|Compound perfect/)) continue;
      return { key, l1, l2, u1, u2 };
    }
    return null;
  }
  G['parallel-spot'] = () => {
    const kind = pick(['5ths', '8ves', 'contrary']);
    const p = partPair(kind);
    const ans = { '5ths': 'Parallel (consecutive) 5ths', '8ves': 'Parallel (consecutive) octaves', contrary: 'Contrary motion: no parallels' }[kind];
    return mc('Look at how the two parts move. What do you see?', ans, ['Parallel (consecutive) 5ths', 'Parallel (consecutive) octaves', 'Contrary motion: no parallels'], {
      visual: { grand: { key: p.key, treble: `${M.written(p.u1, p.key)}/h ${M.written(p.u2, p.key)}/h |`, bass: `${M.written(p.l1, p.key)}/h ${M.written(p.l2, p.key)}/h |`, play: true, width: 160 } },
      explain: kind === 'contrary' ? 'The parts move in <b>opposite directions</b> (contrary motion), which keeps them independent. 👍' :
        `Both parts move the same way and stay a ${kind === '5ths' ? '(compound) perfect 5th' : '(compound) octave'} apart: <b>${ans.toLowerCase()}</b>. These sound weak, so avoid them in your own writing.`
    });
  };
  G['parallel-facts'] = fact([
    ['Intervals larger than an octave are called…', 'Compound intervals', ['Augmented intervals', 'Perfect intervals', 'Chromatic intervals'], 'Bigger than an octave = <b>compound</b>.'],
    ['An octave plus a 3rd is a…', 'Compound 3rd (a 10th)', ['A 9th', 'An 11th', 'A 4th'], 'Octave + 3rd = <b>10th</b>, a compound 3rd.'],
    ['An octave plus a perfect 5th is called a compound perfect 5th, or a…', '12th', ['13th', '9th', '15th'], 'Count from the bottom: 5 + 7 = <b>12th</b>.'],
    ['Parallel 5ths happen when two parts…', 'Move in the same direction a perfect 5th apart', ['Move in opposite directions', 'Stay on the same note', 'Are a 3rd apart'], 'Two parts a perfect 5th apart moving the <b>same way</b> = parallel 5ths.'],
    ['Another word for parallel 5ths and octaves is…', 'Consecutive', ['Contrary', 'Compound', 'Chromatic'], '<b>Consecutive</b> 5ths and octaves = parallel 5ths and octaves.'],
    ['Why should you avoid parallel 5ths and octaves in a bass line?', 'They sound weak and lose you marks', ['They are too loud', 'They are impossible to play', 'They change the key'], 'They make the parts sound <b>weak</b>, like one part instead of two.'],
    ['A strong bass line often moves in…', 'Contrary motion to the tune', ['Parallel octaves with the tune', 'The same rhythm and direction', 'Only repeated notes'], '<b>Contrary motion</b> (opposite directions) gives a strong bass line.']
  ]);

  // =====================================================================
  // 21. 4-part chords for SATB
  function badVoicing(key, func, kind) {
    const good = pick(voicings(key, func));
    const c = M.chord(key, func, 4);
    const v = Object.assign({}, good);
    if (kind === 'third') { // double the 3rd instead of the root: replace the upper root with the 3rd
      const part = ['s', 'a', 't'].find(p => M.parse(v[p]).l === M.parse(c[0]).l);
      const third = M.scaleNotes(key, func === 'V' ? 'harmonic' : 'natural', 'c3', 'g5').filter(n => M.parse(n).l === M.parse(c[1]).l);
      const cand = third.filter(n => Math.abs(M.dIndex(n) - M.dIndex(v[part])) <= 2);
      if (!cand.length) return null;
      v[part] = cand[0];
      if (!(M.midi(v.s) > M.midi(v.a) && M.midi(v.a) > M.midi(v.t))) return null;
      return v;
    }
    if (kind === 'accidental') { // minor V without its raised 7th, or a major key chord with a wrong accidental
      const third = ['s', 'a', 't'].find(p => M.parse(v[p]).l === M.parse(c[1]).l);
      if (!third) return null;
      const p = M.parse(v[third]);
      v[third] = p.l + (p.acc === '#' ? '' : p.acc === 'b' ? '' : (KEYS[key].acc[p.l] === '#' ? '' : 'b')) + p.o;
      if (v[third] === good[third]) return null;
      return v;
    }
    if (kind === 'spacing') { // soprano more than an octave above alto
      const s2 = M.scaleNotes(key, 'harmonic', 'c4', 'c6').filter(n => M.parse(n).l === M.parse(v.s).l && M.midi(n) - M.midi(v.a) > 12 && M.dIndex(n) <= M.dIndex('a5'));
      if (!s2.length) return null;
      v.s = s2[0];
      return v;
    }
    return null;
  }
  G['satb-pick'] = () => {
    for (let tries = 0; tries < 30; tries++) {
      const key = pick(M.ALL_KEYS);
      const func = pick(['IV', 'V', 'I']);
      const good = pick(voicings(key, func));
      const bads = ['third', 'accidental', 'spacing'].map(k => badVoicing(key, func, k)).filter(Boolean);
      if (bads.length < 2) continue;
      const lbl = M.roman(key, func);
      return mcGrand(`Which is the best 4-part (SATB) chord for <b>${lbl}</b> in <b>${keyName(key)}</b>, in root position with the root doubled?`, grandFor(key, [good], { play: false, width: 100 }), bads.map(b => grandFor(key, [b], { play: false, width: 100 })), {
        explain: `${lbl} in ${keyName(key)} is <b>${notesOf(M.chord(key, func, 4))}</b>. The right answer has the root ${nice(good.b)} in the bass, the root doubled, all the notes correct (with accidentals) and no gap bigger than an octave between soprano and alto or alto and tenor.`,
        explainVisual: { grand: grandFor(key, [Object.assign({}, good, { label: lbl })], { width: 120 }) }
      });
    }
    return G['satb-facts']();
  };
  G['satb-root'] = () => {
    const key = pick(M.ALL_KEYS);
    const func = pick(['I', 'IV', 'V']);
    const v = pick(voicings(key, func));
    const c = M.chord(key, func, 4);
    return mc(`This chord is <b>${M.roman(key, func)}</b> in <b>${keyName(key)}</b>. Which note is <b>doubled</b> (appears twice)?`, `${nice(c[0], true)} (the root)`, [`${nice(c[1], true)} (the 3rd)`, `${nice(c[2], true)} (the 5th)`, 'No note is doubled'], {
      visual: { grand: grandFor(key, [v], { width: 110 }) },
      explain: `In a root-position chord for SATB, double the <b>root</b>: here ${nice(c[0], true)} is in the bass and again higher up.`
    });
  };
  G['satb-facts'] = fact([
    ['SATB stands for…', 'Soprano, alto, tenor, bass', ['Strings, alto, timpani, brass', 'Soprano, alto, treble, baritone', 'Slow, allegro, tempo, beat'], 'The four voices, high to low: <b>soprano, alto, tenor, bass</b>.'],
    ['In 4-part writing for SATB, which voices go on the treble stave?', 'Soprano and alto', ['Tenor and bass', 'Alto and tenor', 'Only the soprano'], '<b>Soprano and alto</b> on the treble stave; tenor and bass on the bass stave.'],
    ['On the treble stave, the soprano\'s stems go…', 'Up, and the alto\'s stems go down', ['Down, and the alto\'s go up', 'Both up', 'Both down'], 'Two parts on one stave: top part stems <b>up</b>, lower part stems <b>down</b>.'],
    ['For a root-position chord in 4 parts, which note do you double?', 'The root', ['The 3rd', 'The 5th', 'The 7th'], 'Double the <b>root</b>.'],
    ['Which gap between neighbouring voices may be more than an octave?', 'Between bass and tenor', ['Between soprano and alto', 'Between alto and tenor', 'None at all'], 'Keep S–A and A–T within an octave; <b>bass–tenor</b> may be wider.'],
    ['A well-balanced 4-part chord has its notes…', 'Spread fairly evenly across the staves', ['Bunched together low down', 'All in the treble stave', 'All on the same note'], 'Spread the notes <b>evenly</b> so the chord sounds clear and each singer is comfortable.'],
    ['In a minor key, the dominant chord for SATB must include…', 'The raised 7th as an accidental', ['A key signature change', 'The raised 6th', 'No accidentals'], 'Remember the <b>raised 7th</b>, e.g. G♯ in the E major chord of A minor.']
  ]);

  // =====================================================================
  // 22. Writing a bass line / a tune over a bass
  G['bass-root'] = () => {
    const key = pick(M.ALL_KEYS);
    const prog = pick([['I', 'IV', 'V', 'I'], ['I', 'V', 'IV', 'I'], ['I', 'IV', 'I', 'V'], ['IV', 'V', 'I', 'I']]);
    const roots = prog.map(f => M.chord(key, f, 2)[0]).map(n => M.dIndex(n) < M.dIndex('f2') ? M.str(Object.assign(M.fromIndex(M.dIndex(n) + 7), { acc: M.parse(n).acc })) : n);
    const sym = Math.random() < 0.5;
    const labels = prog.map(f => sym ? M.chordSymbol(key, f) : M.roman(key, f));
    const tune = prog.map(f => { const c = M.chord(key, f, 4); return M.written(pick([c[0], c[1], c[2]]), key) + '/w' + (sym ? '^' + M.chordSymbol(key, f) : ''); }).join(' | ') + ' |]';
    const right = roots.map(n => M.written(n, key) + '/w').join(' | ') + ' |]';
    const thirds = prog.map(f => M.chord(key, f, 2)[1]).map(n => M.dIndex(n) < M.dIndex('f2') ? M.str(Object.assign(M.fromIndex(M.dIndex(n) + 7), { acc: M.parse(n).acc })) : n).map(n => M.written(n, key) + '/w').join(' | ') + ' |]';
    const oneOff = roots.slice(); const k = rand(1, 3); oneOff[k] = M.str(Object.assign(M.fromIndex(M.dIndex(oneOff[k]) + 1), { acc: '' }));
    const wrong1 = oneOff.map(n => M.written(n, key) + '/w').join(' | ') + ' |]';
    return mcStaff(`The tune is in <b>${keyName(key)}</b> with the chords ${labels.join(' – ')}. Which bass line uses the <b>root</b> of each chord?`, { clef: 'bass', key, notes: right }, [{ clef: 'bass', key, notes: thirds }, { clef: 'bass', key, notes: wrong1 }], {
      visual: { staff: { clef: 'treble', key, notes: tune, play: true, spacing: 50 } },
      explain: `The roots of ${labels.join(', ')} are <b>${roots.map(n => nice(n)).join(', ')}</b>.`,
      explainVisual: { grand: { key, treble: tune, bass: roots.map((n, i) => M.written(n, key) + '/w@' + M.roman(key, prog[i])).join(' | ') + ' |]', play: true, spacing: 50 } }
    });
  };
  G['tune-note'] = () => {
    const key = pick(M.ALL_KEYS);
    const f = pick(['I', 'IV', 'V']);
    const sym = M.chordSymbol(key, f);
    const c = M.chord(key, f, 4).map(n => nice(n, true));
    const sc = M.scale(key, 4, f === 'V' ? 'harmonic' : 'natural').map(n => nice(n, true));
    const nonChord = sc.slice(0, 7).filter(x => !c.includes(x));
    const correct = pick(c);
    return mc(`You are writing a tune in <b>${keyName(key)}</b>. The chord symbol is <b>${sym}</b>. Which note fits best on the strong beat?`, correct, shuffle(nonChord), {
      explain: `${sym} contains <b>${c.join(', ')}</b>. On strong beats, use notes of the chord; other notes can be passing notes on weak beats.`
    });
  };
  G['bass-facts'] = fact([
    ['To write a simple bass line from Roman numerals, use…', 'The root of each chord', ['The 3rd of each chord', 'Any note you like', 'The same note as the tune'], 'Use the <b>root</b>: I → tonic, IV → subdominant, V → dominant.'],
    ['A good bass line…', 'Often moves in contrary motion to the tune', ['Copies the tune an octave lower', 'Only uses one note', 'Moves in parallel 5ths with the tune'], '<b>Contrary motion</b> makes a strong, independent bass.'],
    ['When writing a tune above a bass, the notes on strong beats should mostly be…', 'Notes of the chord', ['Passing notes', 'Chromatic notes', 'Rests'], 'Strong beats: <b>chord notes</b>. Weak beats can have passing notes.'],
    ['In 4/4 a bass line in minims changes on…', 'Beats 1 and 3', ['Every quaver', 'Beats 2 and 4 only', 'Only the last beat'], 'Minims start on <b>beats 1 and 3</b>.'],
    ['A tune for the viola should be written in…', 'The alto clef', ['The bass clef only', 'The treble clef only', 'No clef'], 'Viola music is usually in the <b>alto clef</b>.'],
    ['When writing for an instrument, you should check…', 'Its range (lowest and highest notes)', ['Its colour', 'Its price', 'How heavy it is'], 'Keep within the instrument\'s <b>range</b>.']
  ]);

  // =====================================================================
  // 23. Unaccented passing notes
  G['passing-spot'] = () => {
    const key = pick(['C', 'G', 'D', 'F', 'Bb', 'A', 'Eb']);
    const f = pick(['I', 'IV', 'V']);
    const c = M.chord(key, f, 4);
    const sc = M.scaleNotes(key, 'natural', 'c4', 'g5');
    // chord tones in order; choose two chord tones a 3rd apart, passing note between
    const tones = sc.filter(n => c.map(x => M.parse(x).l).includes(M.parse(n).l));
    const thirds = tones.map((n, i) => i).filter(i => i < tones.length - 1 && M.dIndex(tones[i + 1]) - M.dIndex(tones[i]) === 2);
    const i = pick(thirds);
    let a = tones[i], b = tones[i + 1];
    const up = Math.random() < 0.5;
    if (!up) { const t = a; a = b; b = t; }
    const pass = sc.find(n => M.dIndex(n) === (M.dIndex(a) + M.dIndex(b)) / 2);
    const first = tones.find(n => n !== a && n !== b) || a;
    const time = '3/4';
    const notes = `${M.written(first, key)}/q^${M.chordSymbol(key, f)} [${M.written(a, key)}/8 ${M.written(pass, key)}/8] ${M.written(b, key)}/q |`;
    const correct = nice(pass);
    return mc('Which note is an <b>unaccented passing note</b>?', correct, uniq([nice(a), nice(b), nice(first)].filter(x => x !== correct)), {
      visual: { staff: { clef: 'treble', key, time, notes, play: true, width: 260 } },
      explain: `${M.chordSymbol(key, f)} contains ${notesOf(c)}. <b>${correct}</b> is not in the chord: it links ${nice(a)} and ${nice(b)} by step, on a <b>weak</b> part of the beat. That makes it an unaccented passing note.`
    });
  };
  G['passing-facts'] = fact([
    ['Unaccented passing notes…', 'Link chord notes by step on weak parts of the beat', ['Always fall on beat 1', 'Are always the tonic', 'Jump by a large leap'], 'They move by <b>step</b> between harmony notes and are <b>not</b> on strong beats.'],
    ['Harmony notes are…', 'Notes that belong to the chord below the tune', ['Notes outside the chord', 'Grace notes', 'Rests'], 'Notes from the accompanying chord are <b>harmony notes</b>.'],
    ['In C major over chord C, which note could be a passing note between E and G?', 'F', ['D', 'A', 'B'], 'E – <b>F</b> – G: F is not in the C chord and links E to G by step.'],
    ['In a minor key going down, passing notes often use…', 'The natural (or melodic) minor scale', ['Only the harmonic minor', 'The chromatic scale', 'The major scale'], 'Going down, composers often use notes of the <b>natural / melodic</b> minor to sound smooth.'],
    ['Another word for a tune is…', 'Melody', ['Harmony', 'Cadence', 'Texture'], '<b>Melody</b> means tune.'],
    ['Passing notes make a tune sound…', 'Smoother', ['Louder', 'Faster', 'More staccato'], 'They fill in the gaps, making the line <b>smoother</b>.']
  ]);

  // =====================================================================
  // 24. Transposing up or down a perfect 4th or 5th
  const MOVES = { 'up a perfect 5th': [4, 7], 'down a perfect 5th': [-4, -7], 'up a perfect 4th': [3, 5], 'down a perfect 4th': [-3, -5] };
  function transposable(key) {
    return Object.keys(MOVES).filter(m => M.transposeKey(key, ...MOVES[m]));
  }
  G['transpose-key'] = () => {
    let key, mv;
    do { key = pick(M.ALL_KEYS); const ok = transposable(key); mv = ok.length ? pick(ok) : null; } while (!mv);
    const nk = M.transposeKey(key, ...MOVES[mv]);
    const others = shuffle(Object.keys(MOVES).filter(m => m !== mv).map(m => M.transposeKey(key, ...MOVES[m])).filter(Boolean).map(keyName).concat([keyName(KEYS[key].rel)]));
    return mc(`A tune in <b>${keyName(key)}</b> is transposed <b>${mv}</b>. What is the new key?`, keyName(nk), others.concat(shuffle(M.ALL_KEYS.filter(k => isMinor(k) === isMinor(key) && k !== nk)).map(keyName)), {
      explain: `Move the tonic ${M.tonicNice(key)} ${mv}: <b>${M.tonicNice(nk)}</b>. The new key is <b>${keyName(nk)}</b> (${KEYS[nk].sigText}).`
    });
  };
  G['transpose-note'] = () => {
    const mv = pick(Object.keys(MOVES));
    let n, t;
    do { n = pick(['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'bb4', 'f#4', 'eb4', 'c#5', 'b4', 'ab4', 'g#4', 'd5']); t = M.moveBy(n, ...MOVES[mv]); } while (!t || /^(e#|b#|cb|fb)/.test(t));
    const t2 = M.parse(t);
    const wrongs = [-1, 1].map(d => { const x = M.fromIndex(M.dIndex(t) + d); return M.words(x.l + t2.acc + x.o); }).concat([M.words(t2.l + (t2.acc === '#' ? '' : t2.acc === 'b' ? '' : pick(['#', 'b'])) + t2.o)]);
    return mc(`Move this note <b>${mv}</b>. What is the new note?`, M.words(t), wrongs, {
      visual: { staff: { clef: 'treble', notes: n + '/w', width: 160, play: true } },
      explain: `${mv.includes('5th') ? 'A 5th covers 5 letter names and 7 semitones' : 'A 4th covers 4 letter names and 5 semitones'}. ${M.words(n)} ${mv} = <b>${M.words(t)}</b>.`
    });
  };
  G['transpose-pick'] = () => {
    for (let tries = 0; tries < 50; tries++) {
      const key = pick(M.ALL_KEYS);
      const ok = transposable(key);
      if (!ok.length) continue;
      const mv = pick(ok);
      const nk = M.transposeKey(key, ...MOVES[mv]);
      const s = M.scaleNotes(key, isMinor(key) ? 'harmonic' : 'natural', 'g3', 'g5');
      const tonicIdx = s.findIndex(n => M.parse(n).l === KEYS[key].tonic[0] && M.dIndex(n) >= M.dIndex(mv.startsWith('up') ? 'd4' : 'c5') - 3);
      if (tonicIdx < 0) continue;
      const degs = [0, 2, 1, 4, 3, 1, 0].map(d => s[tonicIdx + d]).filter(Boolean);
      if (degs.length < 7) continue;
      const tune = degs;
      const moved = tune.map(n => M.moveBy(n, ...MOVES[mv]));
      if (moved.some(x => !x) || moved.some(x => !inR(x, ['a3', 'b5']))) continue;
      const fmt = (arr, k) => `${M.written(arr[0], k)}/q [${M.written(arr[1], k)}/8 ${M.written(arr[2], k)}/8] ${M.written(arr[3], k)}/q | ${M.written(arr[4], k)}/q ${M.written(arr[5], k)}/q ${M.written(arr[6], k)}/h |]`;
      const spec = (arr, k) => ({ clef: 'treble', key: k, time: '4/4', notes: fmt(arr, k) });
      // wrong: the other interval; wrong: right letters with the OLD key signature; wrong: one note out
      const otherMv = Object.keys(MOVES).find(m => m !== mv && m.split(' ')[0] === mv.split(' ')[0]);
      const other = tune.map(n => M.moveBy(n, ...MOVES[otherMv]));
      const otherKey = M.transposeKey(key, ...MOVES[otherMv]);
      const oldSig = moved.map(n => { const p = M.parse(n); return p.l + (KEYS[key].acc[p.l] || '') + p.o; });
      const oops = moved.slice(); const k = rand(1, 5); oops[k] = M.scaleNotes(nk, 'natural', 'a3', 'c6').find(n => M.dIndex(n) === M.dIndex(oops[k]) + 1) || oops[k];
      const wrongs = [];
      if (otherKey && other.every(Boolean)) wrongs.push(spec(other, otherKey));
      if (oldSig.join() !== moved.join()) wrongs.push({ clef: 'treble', key, time: '4/4', notes: fmt(oldSig, key) });
      if (oops.join() !== moved.join()) wrongs.push(spec(oops, nk));
      const ws = wrongs.filter(Boolean);
      if (ws.length < 2) continue;
      return mcStaff(`Which shows this tune transposed <b>${mv}</b>, with the new key signature?`, spec(moved, nk), ws, {
        visual: { staff: Object.assign(spec(tune, key), { play: true }) },
        explain: `${keyName(key)} ${mv} is <b>${keyName(nk)}</b> (${KEYS[nk].sigText}). Move every note ${mv}, keeping the same intervals between the notes. Check the last note: ${nice(tune[6])} → <b>${nice(moved[6])}</b>.`,
        explainVisual: { staff: Object.assign(spec(moved, nk), { play: true }) }
      });
    }
    return G['transpose-key']();
  };
  G['transpose-facts'] = fact([
    ['When transposing up a perfect 5th, a tune in C major moves to…', 'G major', ['F major', 'D major', 'A minor'], 'C up a perfect 5th = <b>G</b>.'],
    ['When transposing down a perfect 5th, a tune in D major moves to…', 'G major', ['A major', 'C major', 'B minor'], 'D down a perfect 5th = <b>G</b>.'],
    ['When transposing up a perfect 4th, a tune in E minor moves to…', 'A minor', ['B minor', 'D minor', 'E major'], 'E up a perfect 4th = <b>A</b>: A minor.'],
    ['The first step in transposing is to…', 'Find the tonic and move it to get the new key', ['Change the time signature', 'Write the last note first', 'Remove all the accidentals'], 'Find the new <b>tonic</b>, then write the new <b>key signature</b>.'],
    ['When you transpose, the rhythm…', 'Stays exactly the same', ['Gets faster', 'Changes to triplets', 'Is halved'], 'Only pitch changes; the <b>rhythm stays the same</b>.'],
    ['How do you check you transposed correctly?', 'The last note should be a perfect 4th / 5th from the original last note', ['The tune should be in C major', 'There should be no accidentals', 'The first and last notes must be the same'], 'Check the <b>last note</b> moved by exactly the right interval.'],
    ['A tune is too high for an alto singer. You could…', 'Transpose it down a perfect 5th', ['Speed it up', 'Add more sharps', 'Write it in the bass clef only'], 'Transposing <b>down</b> moves it into a comfortable register.']
  ]);

  // =====================================================================
  // 25. Instruments and transposing instruments
  const INST = M.INSTRUMENTS;
  G['instr-family'] = () => {
    const id = pick(Object.keys(INST));
    const i = INST[id];
    return mc(`Which family does the <b>${i.name.toLowerCase()}</b> belong to?`, i.family, ['String', 'Woodwind', 'Brass', 'Percussion'], {
      explain: `The ${i.name.toLowerCase()} is a <b>${i.family.toLowerCase()}</b> instrument.` + (id === 'horn' ? ' It is made of brass and you buzz your lips into it.' : id === 'flute' ? ' Even metal flutes are woodwind!' : id === 'recorder' ? ' You blow across an edge, like other woodwind instruments.' : '')
    });
  };
  G['instr-written'] = () => {
    const id = pick(['doublebass', 'guitar', 'recorder', 'horn', 'horn', 'violin', 'viola', 'oboe']);
    const i = INST[id];
    return mc(`How is music for the <b>${i.name.toLowerCase()}</b> written?`, i.written.charAt(0).toUpperCase() + i.written.slice(1),
      ['At the pitch it sounds', 'An octave higher than it sounds', 'An octave lower than it sounds', 'A perfect 5th higher than it sounds', 'At the pitch it sounds, in the alto clef'].filter(x => x.toLowerCase() !== i.written), {
        explain: `Music for the ${i.name.toLowerCase()} is written <b>${i.written}</b>.` + (i.written.includes('higher') || i.written.includes('lower') ? ' That keeps it on the stave with fewer leger lines.' : '')
      });
  };
  G['instr-sound'] = () => {
    const id = pick(['horn', 'horn', 'doublebass', 'guitar', 'recorder']);
    const i = INST[id];
    const written = pick(id === 'horn' ? ['c5', 'g4', 'e5', 'd5', 'a4', 'f#4'] : id === 'recorder' ? ['c5', 'g5', 'd5', 'a5'] : id === 'doublebass' ? ['g3', 'd3', 'a3', 'e3'] : ['e4', 'g4', 'b4', 'd5']);
    const clef = i.clef;
    const sounds = id === 'horn' ? M.moveBy(written, -4, -7) : id === 'recorder' ? M.moveBy(written, 7, 12) : M.moveBy(written, -7, -12);
    const optSpec = n => ({ clef: M.dIndex(n) < M.dIndex('b3') ? 'bass' : 'treble', notes: n + '/w' });
    const wrongs = [M.moveBy(written, 4, 7), M.moveBy(written, -3, -5), written, M.moveBy(written, id === 'recorder' ? -7 : 7, id === 'recorder' ? -12 : 12)].filter(x => x && x !== sounds);
    return mcStaff(`A <b>${i.name.toLowerCase()}</b> player reads this written note. Which note actually <b>sounds</b>?`, optSpec(sounds), shuffle(uniq(wrongs)).slice(0, 3).map(optSpec), {
      visual: { staff: { clef, notes: written + '/w', width: 160 } },
      explain: `${i.name} music is written ${i.written}, so the sound is <b>${id === 'horn' ? 'a perfect 5th lower' : id === 'recorder' ? 'an octave higher' : 'an octave lower'}</b> than the written note: ${M.words(written)} sounds as <b>${M.words(sounds)}</b>.`,
      explainVisual: { staff: Object.assign(optSpec(sounds), { width: 160, play: true }) }
    });
  };
  G['instr-range'] = () => {
    const pairs = [
      ['Which instrument can play the lowest note?', 'Double bass', ['Violin', 'Flute', 'Oboe']],
      ['Which instrument can play the lowest note?', 'Bassoon', ['Oboe', 'Flute', 'Descant recorder']],
      ['Which instrument plays highest?', 'Flute', ['Bassoon', 'Cello', 'Double bass']],
      ['Which of these instruments reads the alto clef?', 'Viola', ['Violin', 'Cello', 'Oboe']],
      ['Which of these instruments reads the bass clef?', 'Bassoon', ['Oboe', 'Flute', 'Violin']],
      ['Which of these instruments reads the treble clef?', 'Oboe', ['Cello', 'Bassoon', 'Double bass']],
      ['Which voice is the highest?', 'Soprano', ['Alto', 'Tenor', 'Bass']],
      ['Which voice is the lowest?', 'Bass', ['Tenor', 'Alto', 'Soprano']]
    ];
    const [p, c, w] = pick(pairs);
    return mc(p, c, w, { explain: `The answer is <b>${c}</b>. Look at the range charts in the lesson.` });
  };
  G['instr-facts'] = fact([
    ['Music for the double bass is written…', 'An octave higher than it sounds', ['At pitch', 'An octave lower than it sounds', 'A 5th higher'], 'It sounds an octave <b>lower</b> than written, so it is written an octave <b>higher</b>.'],
    ['Music for the descant recorder is written…', 'An octave lower than it sounds', ['At pitch', 'An octave higher', 'A 4th lower'], 'The descant recorder sounds an octave <b>higher</b> than written.'],
    ['Music for the French horn in F is written…', 'A perfect 5th higher than it sounds', ['A perfect 4th higher', 'At pitch', 'An octave lower'], 'Horn in F: written a <b>perfect 5th higher</b>, sounds a 5th lower.'],
    ['Music for the classical guitar is written…', 'An octave higher than it sounds', ['At pitch', 'An octave lower', 'In the alto clef'], 'Guitar music is written an octave <b>higher</b> than it sounds.'],
    ['Which of these is a brass instrument?', 'French horn', ['Oboe', 'Bassoon', 'Flute'], 'The <b>French horn</b> is brass.'],
    ['Which of these is a woodwind instrument?', 'Oboe', ['Viola', 'French horn', 'Double bass'], 'The <b>oboe</b> is a double-reed woodwind instrument.'],
    ['Which of these is a string instrument?', 'Double bass', ['Bassoon', 'Horn', 'Recorder'], 'The <b>double bass</b> is the biggest member of the string family.'],
    ['Music for tenor voice is sometimes written in…', 'Treble clef, an octave higher than it sounds', ['Alto clef', 'Bass clef, an octave lower', 'No clef'], 'Tenor parts are often in treble clef sounding an octave lower (you will learn more later).']
  ]);

  // =====================================================================
  // 26. Words and signs
  const TERMS4 = [
    ['accelerando (accel.)', 'speed up'], ['animato', 'in an animated way'], ['assai', 'very'], ['ben', 'well'], ['ben marcato', 'well accented'],
    ['brio', 'brilliantly'], ['con moto', 'with movement'], ['giocoso', 'playfully'], ['largo', 'slow and broad'], ["l'istesso", 'the same'],
    ['maestoso', 'majestically'], ['pesante', 'heavily'], ['primo', 'the first'], ['tempo primo', 'at the first speed'], ['sempre', 'always'],
    ['senza', 'without'], ['simile (sim.)', 'play in a similar way'], ['subito', 'suddenly'], ['troppo', 'too much'], ['ma non troppo', 'but not too much'],
    ['fortepiano (fp)', 'loud, then immediately soft'], ['sforzando (sf / sfz)', 'with a sudden strong accent']
  ];
  G['term4'] = () => {
    const [w, meaning] = pick(TERMS4);
    const others = TERMS4.filter(x => x[0] !== w && x[1] !== meaning);
    if (Math.random() < 0.6) return mc(`What does <b><i>${w}</i></b> mean?`, meaning, shuffle(others.map(x => x[1])), { explain: `<b><i>${w}</i></b> means <b>${meaning}</b>.` });
    return mc(`Which word means <b>${meaning}</b>?`, w, shuffle(others.map(x => x[0])), { explain: `<b><i>${w}</i></b> means ${meaning}.` });
  };
  G['phrase4'] = () => {
    const cases = [
      ['Allegro ma non troppo', 'Fast, but not too fast'], ['Andante con moto', 'At a walking pace, with movement'], ['Largo e pesante', 'Slow and broad, and heavy'],
      ['Allegro con brio', 'Fast, with brilliance'], ['Allegro assai', 'Very fast'], ['Tempo primo', 'Back to the first speed'], ['sempre staccato', 'Always detached'],
      ['subito piano', 'Suddenly soft'], ['senza rallentando', 'Without slowing down'], ['Maestoso', 'Majestically'], ['Allegro giocoso', 'Fast and playful']
    ];
    const [w, m] = pick(cases);
    return mc(`What does <b><i>${w}</i></b> mean?`, m, shuffle(cases.filter(x => x[0] !== w).map(x => x[1])), { explain: `<b><i>${w}</i></b>: ${m.toLowerCase()}.` });
  };
  G['symbol4'] = () => {
    const cases = [
      { spec: { clef: 'treble', notes: 'c5/h_fp e5/h' }, ans: 'fp: play loudly, then immediately softly', why: '<b>fp</b> = fortepiano: loud, then at once soft.' },
      { spec: { clef: 'treble', notes: 'c5/q d5/q_sf e5/h' }, ans: 'sf: a sudden strong accent', why: '<b>sf</b> (sforzando) = force this note: a sudden strong accent.' },
      { spec: { clef: 'treble', notes: 'c5/q> d5/q> e5/q> f5/q>' }, ans: 'Accents: play these notes with extra force', why: '<b>&gt;</b> is an accent mark.' },
      { spec: { clef: 'treble', notes: "c5/q' d5/q' e5/q' f5/q'" }, ans: 'Staccato: short and detached', why: 'Dots above or below notes mean <b>staccato</b>.' },
      { spec: { clef: 'treble', notes: 'c5/qt d5/qt e5/ht' }, ans: 'Tenuto: hold the notes for their full value', why: 'The little lines are <b>tenuto</b> marks.' }
    ];
    const c = pick(cases);
    return mc('What does the sign in this music tell you?', c.ans, shuffle(cases.filter(x => x !== c).map(x => x.ans)), {
      visual: { staff: Object.assign({ width: 260, play: true }, c.spec) }, explain: c.why
    });
  };
  G['same-meaning4'] = () => {
    const pairs = [['alto clef', 'C clef'], ['C⁷ (chord symbol)', 'Cdom⁷'], ['chord progression', 'harmony'], ['parallel 5ths', 'consecutive 5ths'],
      ['plagal cadence', 'Amen cadence'], ['strong beat', 'down-beat'], ['subdominant', 'fa'], ['tune', 'melody'], ['perfect cadence', 'full close']];
    const [a, b] = pick(pairs);
    const flip = Math.random() < 0.5;
    const ask = flip ? b : a, ans = flip ? a : b;
    const others = pairs.filter(p => p[0] !== a).map(p => flip ? p[0] : p[1]);
    return mc(`Which word means the same as <b>${ask}</b>?`, ans, shuffle(others), { explain: `<b>${ask}</b> and <b>${ans}</b> mean the same thing.` });
  };

  // =====================================================================
  // 27. Analysis: pieces written for this site
  // Notes are written as they appear with the key signature (accidentals only where the music shows one).
  const PIECES = [
    {
      title: 'Hilltop Dance', clef: 'treble', key: 'A', time: '5/8', tempo: 'Allegro giocoso', bpm: 150,
      notes: "[a4/8_mf^3+2 c5/8 e5/8] [d5/8 c5/8] | [b4/8 c5/8 d5/8] e5/q | [f5/8 e5/8 d5/8] [c5/8 b4/8] | a4/qd r/q | [a4/8_p( b4/8 c5/8] [d5/8 e5/8] | [f5/8 e5/8 d5/8] c5/q) | [d5/8@* b4/8 g4/8@*] [b4/8 d5/8] | a4/qdF r/q |]",
      facts: {
        key: 'A major', time: '5 quaver beats in a bar, grouped 3 + 2', tempoMeaning: 'Fast and playful', interval: 'Diminished 5th', intervalWhy: 'D down to G♯ covers 5 letters (D C B A G) and 6 semitones',
        lastChordSym: 'A', lastRoman: 'I', degree: 'Tonic (1st)', degreeWhy: 'The tune ends on A, the tonic of A major.',
        sections: '2 (bars 1–4 and 5–8)', grouping: '(3, 2)'
      }
    },
    {
      title: 'Lantern Song', clef: 'treble', key: 'F#m', time: '3/4', tempo: 'Andante con moto', bpm: 84,
      notes: "c5/q_p( b4/q a4/q | f4/h g4/q | a4/q b4/q c5/q | b4/hd) | a4/q( b4/q c5/q | d#5/q@* e#5/q@* f5/q | en5/q dn5/q c5/q | b4/q e#4/q f4/q) |]",
      facts: {
        key: 'F♯ minor', time: '3 crotchet beats in a bar', tempoMeaning: 'At a walking pace, with movement', interval: 'Major 2nd', intervalWhy: 'D♯ up to E♯ covers 2 letters and 2 semitones',
        lastChordSym: 'F♯m', lastRoman: 'i', degree: 'Tonic (1st)', degreeWhy: 'The tune ends on F♯, the tonic.',
        melodic: 'Bar 6: D♯ and E♯, the raised 6th and 7th of the melodic minor going up', raised: 'E♯'
      }
    },
    {
      title: 'Viola Morning', clef: 'alto', key: 'Eb', time: '4/4', tempo: 'Maestoso', bpm: 72,
      notes: "e3/q_f g3/q b3/q e4/q | d4/q c4/q b3/h | a3/q c4/q f4/q d4/q | e4/w | g4/q f4/q e4/q d4/q | c4/q a3/q f3/h | b3/q d4/q f4/q a4/q | g4/w |]",
      facts: {
        key: 'E♭ major', time: '4 crotchet beats in a bar', tempoMeaning: 'Majestically', clef: 'Alto clef (C clef)', instrument: 'Viola',
        arpeggio: 'Bar 1', degree: 'Mediant (3rd)', degreeWhy: 'It ends on G, the 3rd note of E♭ major, so it sounds unfinished.',
        dom7: 'Bar 7: B♭ D F A♭ (B♭⁷, the dominant 7th)'
      }
    },
    {
      title: 'Evening Hymn', clef: 'bass', key: 'Gm', time: '7/8', tempo: 'Largo', bpm: 120,
      notes: "g2/q_mp^2+2+3 b2/q d3/qd | c3/q e3/q g3/qd | f#3/q a3/q d3/qd | g3/q d3/q b2/qd | c3/q e3/q c3/qd | g2/q d3/q g2/qd |]",
      facts: {
        key: 'G minor', time: '7 quaver beats in a bar, grouped 2 + 2 + 3', tempoMeaning: 'Slow and broad', grouping: '(2, 2, 3)',
        raised: 'F♯', plagal: 'Bars 5–6: C minor (iv) to G minor (i)', lastRoman: 'i', lastChordSym: 'Gm', degree: 'Tonic (1st)', degreeWhy: 'It ends on G, the tonic.'
      }
    }
  ];
  G['analysis'] = () => {
    const pc = pick(PIECES);
    const f = pc.facts;
    const qs = [
      () => mc('Which key is this piece in?', f.key, shuffle(M.ALL_KEYS.map(keyName).filter(x => x !== f.key)), {
        explain: `Look at the key signature, any raised 7ths, and the last note: it is <b>${f.key}</b>.` + (f.raised ? ` The <b>${f.raised}</b> is the raised 7th.` : '')
      }),
      () => mc('What does the time signature tell you?', f.time, ['5 quaver beats in a bar, grouped 3 + 2', '7 quaver beats in a bar, grouped 2 + 2 + 3', '4 crotchet beats in a bar', '3 crotchet beats in a bar', '5 crotchet beats in a bar'].filter(x => x !== f.time), { explain: `The time signature means <b>${f.time}</b>.` }),
      () => mc(`What does <b><i>${pc.tempo}</i></b> mean?`, f.tempoMeaning, ['Fast and playful', 'At a walking pace, with movement', 'Majestically', 'Slow and broad', 'Very fast', 'Getting slower'].filter(x => x !== f.tempoMeaning), { explain: `<b><i>${pc.tempo}</i></b> means ${f.tempoMeaning.toLowerCase()}.` })
    ];
    if (f.interval) qs.push(() => mc('Name the interval between the two notes marked *', f.interval, INTERVALS4.filter(x => x !== f.interval), { explain: `${f.intervalWhy}: a <b>${f.interval.toLowerCase()}</b>.` }));
    if (f.lastChordSym) qs.push(() => mc('Which chord symbol would fit the last note?', f.lastChordSym, M.ALL_KEYS.map(k => M.chordSymbol(k, 'I')).filter(x => x !== f.lastChordSym), { explain: `The piece ends on the tonic of ${f.key}: <b>${f.lastChordSym}</b>.` }));
    if (f.lastRoman) qs.push(() => mc('Which Roman numeral fits the last note?', f.lastRoman, ['I', 'i', 'IV', 'iv', 'V', 'V⁷'].filter(x => x !== f.lastRoman), { explain: `${f.key} is ${f.lastRoman === 'i' ? 'minor' : 'major'}, so the tonic chord is <b>${f.lastRoman}</b>.` }));
    if (f.degree) qs.push(() => mc('On which degree of the scale does the tune finish?', f.degree, ['Tonic (1st)', 'Mediant (3rd)', 'Dominant (5th)', 'Subdominant (4th)'].filter(x => x !== f.degree), { explain: f.degreeWhy }));
    if (f.grouping) qs.push(() => mc('How are the beats grouped in each bar?', f.grouping, ['(3, 2)', '(2, 3)', '(2, 2, 3)', '(3, 2, 2)', '(4, 3)'].filter(x => x !== f.grouping), { explain: `The numbers above bar 1 and the note lengths show the main beats: <b>${f.grouping}</b>.` }));
    if (f.sections) qs.push(() => mc('How many sections are in this piece?', f.sections, ['1 (bars 1–8)', '4 (two bars each)', '3 (bars 1–3, 4–6, 7–8)'], { explain: 'Bar 4 ends with a rest after the tonic, and the dynamic changes in bar 5: <b>two sections</b>.' }));
    if (f.melodic) qs.push(() => mc('Where does the tune use notes of the <b>melodic minor</b> going up?', f.melodic, ['Bar 1: C♯ B A', 'Bar 4: B only', 'There are no raised notes'], { explain: `<b>${f.melodic}</b>.` }));
    if (f.clef) qs.push(() => mc('Which clef is this piece written in?', f.clef, ['Treble clef (G clef)', 'Bass clef (F clef)', 'Tenor clef'], { explain: 'The clef centred on the middle line is the <b>alto clef</b>, a C clef.' }));
    if (f.instrument) qs.push(() => mc('Which instrument is this piece most likely written for?', f.instrument, ['Violin', 'Flute', 'Double bass'], { explain: 'The <b>viola</b> reads the alto clef.' }));
    if (f.arpeggio) qs.push(() => mc('Where is there a complete one-octave tonic arpeggio?', f.arpeggio, ['Bar 3', 'Bar 5', 'Bar 7'], { explain: 'E♭ G B♭ E♭ in <b>bar 1</b>: the E♭ major arpeggio going up.' }));
    if (f.dom7) qs.push(() => mc('Which bar spells out a <b>dominant 7th</b> chord?', f.dom7, ['Bar 1: E♭ G B♭ E♭ (tonic)', 'Bar 3: A♭ C F D', 'Bar 5: G F E♭ D'], { explain: `<b>${f.dom7}</b>: four notes stacked in 3rds on B♭, the dominant of E♭.` }));
    if (f.plagal) qs.push(() => mc('Which bars outline a <b>plagal cadence</b>?', f.plagal, ['Bars 1–2: G minor to C minor', 'Bars 3–4: D (V) to G minor', 'There is no cadence'], { explain: `<b>${f.plagal}</b>: subdominant to tonic, the Amen cadence.` }));
    if (f.raised && !f.melodic) qs.push(() => mc('Which accidental shows this piece is in a minor key?', f.raised, ['F♯', 'C♯', 'B♮', 'E♯', 'G♯'].filter(x => x !== f.raised), { explain: `<b>${f.raised}</b> is the raised 7th of ${f.key}.` }));
    const q = pick(qs)();
    q.visual = { staff: { clef: pc.clef, key: pc.key, time: pc.time, tempo: pc.tempo, notes: pc.notes, play: true, bpm: pc.bpm, spacing: 28 } };
    q.prompt = `🎼 <b>"${pc.title}"</b>: ${q.prompt}`;
    return q;
  };

  global.Questions = { G, PIECES, makeTune, voicings, parallels, pairFor, grandFor };
})(window);
