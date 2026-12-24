/* music.js - music theory helpers + simple Web Audio piano (Grade 4).
   Everything here is plain JavaScript with no build step. */
(function (global) {
  'use strict';

  const LETTERS = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const ACC_SEMI = { '#': 1, b: -1, n: 0, '': 0 };

  // ---------- Notes ----------
  // A note is written like "c4", "f#4", "bb3", "gn4" (letter, accidental?, octave).
  function parse(str) {
    const m = /^([a-g])([#bn]?)(\d)$/.exec(str);
    if (!m) throw new Error('Bad note ' + str);
    return { l: m[1], acc: m[2], o: +m[3] };
  }
  function str(n) { return n.l + (n.acc || '') + n.o; }
  function dIndex(n) { if (typeof n === 'string') n = parse(n); return n.o * 7 + LETTERS.indexOf(n.l); }
  function fromIndex(i, acc) { return { l: LETTERS[((i % 7) + 7) % 7], o: Math.floor(i / 7), acc: acc || '' }; }
  function midi(n) { if (typeof n === 'string') n = parse(n); return (n.o + 1) * 12 + SEMI[n.l] + ACC_SEMI[n.acc || '']; }
  const ACC_SIGN = { '#': '♯', b: '♭', n: '♮', '': '' };
  const ACC_WORD = { '#': ' sharp', b: ' flat', n: ' natural', '': '' };
  // nice('f#4') = 'F♯'. Naturals are shown without a sign (keepNatural shows ♮).
  function nice(n, keepNatural) {
    if (typeof n === 'string') n = parse(n);
    const acc = n.acc === 'n' && !keepNatural ? '' : (n.acc || '');
    return n.l.toUpperCase() + ACC_SIGN[acc];
  }
  function words(n) { if (typeof n === 'string') n = parse(n); return n.l.toUpperCase() + ACC_WORD[n.acc || '']; }
  function letterName(n) { if (typeof n === 'string') n = parse(n); return n.l.toUpperCase(); }

  // position on the stave: 0 = bottom line, 1 = first space, 2 = second line ... 8 = top line
  const BOTTOM = { treble: dIndex('e4'), bass: dIndex('g2'), alto: dIndex('f3') };
  function staffPos(n, clef) { return dIndex(n) - BOTTOM[clef]; }
  function isLine(n, clef) { const p = staffPos(n, clef); return ((p % 2) + 2) % 2 === 0; }
  // plain-English description of where a note sits
  function where(n, clef) {
    const p = staffPos(n, clef);
    const ord = ['', '1st', '2nd', '3rd', '4th', '5th'];
    if (p >= 0 && p <= 8) return p % 2 === 0 ? `on the ${ord[p / 2 + 1]} line of the stave` : `in the ${ord[(p + 1) / 2]} space of the stave`;
    if (p === -1) return 'in the space just below the stave';
    if (p === 9) return 'in the space just above the stave';
    if (p < 0) {
      const k = -p;
      return k % 2 === 0 ? `on the ${ord[k / 2]} leger line below the stave` : `just under the ${ord[(k - 1) / 2]} leger line below the stave`;
    }
    const k = p - 8;
    return k % 2 === 0 ? `on the ${ord[k / 2]} leger line above the stave` : `just above the ${ord[(k - 1) / 2]} leger line above the stave`;
  }

  function rangeNotes(lo, hi) {
    const out = [];
    for (let i = dIndex(lo); i <= dIndex(hi); i++) out.push(str(fromIndex(i)));
    return out;
  }
  const RANGE = {
    treble: rangeNotes('a3', 'c6'),
    bass: rangeNotes('c2', 'e4'),
    alto: rangeNotes('d3', 'b4'),        // alto clef, up to a leger line or so either side
    altoStaff: rangeNotes('f3', 'g4'),
    trebleStaff: rangeNotes('e4', 'f5'),
    bassStaff: rangeNotes('g2', 'a3')
  };

  // ---------- Keys ----------
  // Grade 4 keys: every major and minor key with up to 3 sharps or flats.
  // raised = raised 7th (harmonic & melodic), raised6 = raised 6th (melodic going up)
  const KEYS = {
    C: { name: 'C major', tonic: 'c', mode: 'major', acc: {}, rel: 'Am', sigText: 'no sharps or flats', count: 0 },
    G: { name: 'G major', tonic: 'g', mode: 'major', acc: { f: '#' }, rel: 'Em', sigText: 'one sharp (F♯)', count: 1 },
    D: { name: 'D major', tonic: 'd', mode: 'major', acc: { f: '#', c: '#' }, rel: 'Bm', sigText: 'two sharps (F♯, C♯)', count: 2 },
    A: { name: 'A major', tonic: 'a', mode: 'major', acc: { f: '#', c: '#', g: '#' }, rel: 'F#m', sigText: 'three sharps (F♯, C♯, G♯)', count: 3 },
    F: { name: 'F major', tonic: 'f', mode: 'major', acc: { b: 'b' }, rel: 'Dm', sigText: 'one flat (B♭)', count: -1 },
    Bb: { name: 'B♭ major', tonic: 'bb', mode: 'major', acc: { b: 'b', e: 'b' }, rel: 'Gm', sigText: 'two flats (B♭, E♭)', count: -2 },
    Eb: { name: 'E♭ major', tonic: 'eb', mode: 'major', acc: { b: 'b', e: 'b', a: 'b' }, rel: 'Cm', sigText: 'three flats (B♭, E♭, A♭)', count: -3 },
    Am: { name: 'A minor', tonic: 'a', mode: 'minor', acc: {}, rel: 'C', sigText: 'no sharps or flats', raised: 'g#', raised6: 'f#', count: 0 },
    Em: { name: 'E minor', tonic: 'e', mode: 'minor', acc: { f: '#' }, rel: 'G', sigText: 'one sharp (F♯)', raised: 'd#', raised6: 'c#', count: 1 },
    Bm: { name: 'B minor', tonic: 'b', mode: 'minor', acc: { f: '#', c: '#' }, rel: 'D', sigText: 'two sharps (F♯, C♯)', raised: 'a#', raised6: 'g#', count: 2 },
    'F#m': { name: 'F♯ minor', tonic: 'f#', mode: 'minor', acc: { f: '#', c: '#', g: '#' }, rel: 'A', sigText: 'three sharps (F♯, C♯, G♯)', raised: 'e#', raised6: 'd#', count: 3 },
    Dm: { name: 'D minor', tonic: 'd', mode: 'minor', acc: { b: 'b' }, rel: 'F', sigText: 'one flat (B♭)', raised: 'c#', raised6: 'b', count: -1 },
    Gm: { name: 'G minor', tonic: 'g', mode: 'minor', acc: { b: 'b', e: 'b' }, rel: 'Bb', sigText: 'two flats (B♭, E♭)', raised: 'f#', raised6: 'e', count: -2 },
    Cm: { name: 'C minor', tonic: 'c', mode: 'minor', acc: { b: 'b', e: 'b', a: 'b' }, rel: 'Eb', sigText: 'three flats (B♭, E♭, A♭)', raised: 'b', raised6: 'a', count: -3 }
  };
  Object.keys(KEYS).forEach(k => { KEYS[k].sig = k; KEYS[k].id = k; });
  const MAJORS = ['C', 'G', 'D', 'A', 'F', 'Bb', 'Eb'], MINORS = ['Am', 'Em', 'Bm', 'F#m', 'Dm', 'Gm', 'Cm'], ALL_KEYS = MAJORS.concat(MINORS);
  const NEW_KEYS = ['A', 'Eb', 'F#m', 'Cm']; // the keys that are new at Grade 4
  const tonicLetter = key => KEYS[key].tonic[0];
  function tonicNice(key) { return nice(KEYS[key].tonic + '4'); }

  // raise a real pitch by a semitone keeping the letter (flat → natural, natural → sharp)
  function raise(n) { const p = parse(n); p.acc = p.acc === 'b' ? '' : '#'; return str(p); }

  // one-octave scale from the tonic in the given octave. Returns 8 real pitches (no 'n').
  // form: 'natural' | 'harmonic' | 'melodic' (melodic = the going-up form; it comes down as natural)
  function scale(key, octave, form) {
    const k = KEYS[key];
    const start = dIndex(tonicLetter(key) + octave);
    const out = [];
    for (let i = 0; i < 8; i++) {
      const n = fromIndex(start + i);
      if (k.acc[n.l]) n.acc = k.acc[n.l];
      let s = str(n);
      if (k.mode === 'minor' && i === 6 && (form === 'harmonic' || form === 'melodic')) s = raise(s);
      if (k.mode === 'minor' && i === 5 && form === 'melodic') s = raise(s);
      out.push(s);
    }
    return out;
  }
  // a long run of scale notes (several octaves), one per letter position, between lo and hi
  function scaleNotes(key, form, lo, hi) {
    let out = [];
    for (let o = 0; o <= 7; o++) out = out.concat(scale(key, o, form).slice(0, 7));
    return out.filter(n => dIndex(n) >= dIndex(lo || 'c1') && dIndex(n) <= dIndex(hi || 'b7'));
  }
  function triad(key, octave) { const s = scale(key, octave, 'natural'); return [s[0], s[2], s[4]]; }
  function firstInversion(key, octave) { const s = scale(key, octave, 'natural'); return [s[2], s[4], s[7]]; }
  function secondInversion(key, octave) { const s = scale(key, octave, 'natural'); const up = scale(key, octave + 1, 'natural'); return [s[4], up[0], up[2]]; }
  function arpeggio(key, octave) { const s = scale(key, octave, 'natural'); return [s[0], s[2], s[4], s[7]]; }

  // ---------- Chords ----------
  // func: 'I' (tonic), 'IV' (subdominant), 'V' (dominant), 'V7' (dominant 7th)
  // Minor keys: V and V7 use the raised 7th; IV is minor (iv) unless opts.raised6 (melodic minor).
  // The root is the scale note on degree 1, 4 or 5 counted up from the tonic in `octave`.
  function chord(key, func, octave, opts) {
    opts = opts || {};
    const minor = KEYS[key].mode === 'minor';
    const form = func === 'IV' && minor && opts.raised6 ? 'melodic' : (func === 'V' || func === 'V7') ? 'harmonic' : 'natural';
    const s = scaleNotes(key, form);
    const byIdx = {}; s.forEach(n => { byIdx[dIndex(n)] = n; });
    const root = dIndex(tonicLetter(key) + octave) + { I: 0, IV: 3, V: 4, V7: 4 }[func];
    const notes = [byIdx[root], byIdx[root + 2], byIdx[root + 4]];
    if (func === 'V7') notes.push(byIdx[root + 6]);
    return notes;
  }
  function chordQuality(key, func, opts) {
    const c = chord(key, func, 4, opts);
    return midi(c[1]) - midi(c[0]) === 3 ? 'minor' : 'major';
  }
  // chord symbol, e.g. 'F', 'Dm', 'G⁷', 'Am/C'
  function chordSymbol(key, func, inv, opts) {
    func = func || 'I';
    const c = chord(key, func, 4, opts);
    let s = nice(c[0]) + (chordQuality(key, func, opts) === 'minor' ? 'm' : '') + (func === 'V7' ? '⁷' : '');
    if (inv === 1) s += '/' + nice(c[1]);
    if (inv === 2) s += '/' + nice(c[2]);
    return s;
  }
  // Roman numeral, e.g. 'I', 'ib', 'iv', 'IV', 'V', 'V⁷'
  function roman(key, func, inv, opts) {
    func = func || 'I';
    let r = func === 'V7' ? 'V' : func;
    if (chordQuality(key, func, opts) === 'minor') r = r.toLowerCase();
    if (func === 'V7') r += '⁷';
    return r + (inv === 1 ? 'b' : inv === 2 ? 'c' : '');
  }

  // how a real pitch is WRITTEN with a key signature: drop accidentals the key signature
  // already gives, and add a natural where the key signature would otherwise change the note
  function written(note, key) {
    const n = parse(note);
    const ks = key && KEYS[key] ? KEYS[key].acc[n.l] || '' : '';
    let acc = n.acc === 'n' ? '' : n.acc;
    if (acc === ks) acc = '';
    else if (!acc && ks) acc = 'n';
    return n.l + acc + n.o;
  }
  // without any key signature: the real pitch with its own accidental (natural = nothing)
  function plain(note) { const n = parse(note); return n.l + (n.acc === 'n' ? '' : n.acc) + n.o; }

  // ---------- Intervals ----------
  const NUM_NAME = { 1: 'Unison', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th', 7: '7th', 8: 'Octave' };
  function intervalNumber(a, b) { return Math.abs(dIndex(b) - dIndex(a)) + 1; }
  const QUALITY = {
    1: { 0: 'Perfect' }, 2: { 1: 'Minor', 2: 'Major' }, 3: { 3: 'Minor', 4: 'Major' },
    4: { 5: 'Perfect', 6: 'Augmented' }, 5: { 6: 'Diminished', 7: 'Perfect' },
    6: { 8: 'Minor', 9: 'Major' }, 7: { 10: 'Minor', 11: 'Major' }, 8: { 12: 'Perfect' }
  };
  // returns e.g. 'Major 3rd', 'Augmented 4th', 'Perfect octave', 'Compound perfect 5th'
  function intervalName(a, b) {
    if (dIndex(b) < dIndex(a)) { const t = a; a = b; b = t; }
    let num = intervalNumber(a, b);
    let semis = midi(plain(b)) - midi(plain(a));
    let compound = false;
    if (num > 8) { compound = true; num -= 7; semis -= 12; }
    const q = QUALITY[num] && QUALITY[num][semis];
    if (!q) return null;
    let name;
    if (num === 1) name = 'Unison';
    else if (num === 8) name = 'Perfect octave';
    else name = q + ' ' + NUM_NAME[num];
    return compound ? 'Compound ' + name.charAt(0).toLowerCase() + name.slice(1) : name;
  }
  // move a note by an interval: letters = letter steps (3 for a 4th, 4 for a 5th; minus = down),
  // semis = semitones. Returns null if it would need a double sharp or flat.
  function moveBy(note, letters, semis) {
    const target = fromIndex(dIndex(note) + letters);
    const diff = midi(plain(note)) + semis - midi(target.l + target.o);
    const acc = diff === 0 ? '' : diff === 1 ? '#' : diff === -1 ? 'b' : null;
    if (acc === null) return null;
    return target.l + acc + target.o;
  }
  // enharmonic spellings of a note (single sharps / flats / naturals only)
  function enharmonics(note) {
    const m = midi(plain(note));
    const out = [];
    for (let d = -1; d <= 1; d++) {
      const t = fromIndex(dIndex(note) + d);
      ['', '#', 'b'].forEach(acc => {
        const cand = t.l + acc + t.o;
        if (midi(cand) === m && cand !== plain(note)) out.push(cand);
      });
    }
    return out;
  }
  // the key a perfect 4th / 5th up or down (same mode), or null if it is not a Grade 4 key
  function transposeKey(key, letters, semis) {
    const t = moveBy(KEYS[key].tonic + '4', letters, semis);
    if (!t) return null;
    const p = parse(t);
    return ALL_KEYS.find(k => KEYS[k].tonic === p.l + p.acc && KEYS[k].mode === KEYS[key].mode) || null;
  }

  // ---------- Rhythm ----------
  // lengths in crotchet beats ('8t' = triplet quaver)
  const BEATS = { w: 4, hd: 3, h: 2, qd: 1.5, q: 1, '8d': 0.75, '8': 0.5, '8t': 1 / 3, '16': 0.25 };
  function fracText(b) {
    const whole = Math.floor(b + 1e-9), part = Math.round((b - whole) * 100) / 100;
    const f = part === 0.5 ? '½' : part === 0.25 ? '¼' : part === 0.75 ? '¾' : '';
    return (whole ? String(whole) : (f ? '' : '0')) + f;
  }
  function beatsText(b) { return fracText(b) + (b === 1 ? ' beat' : ' beats'); }

  // ---------- Instruments (the Grade 4 workbook: written ranges for players of about Grade 5) ----------
  const INSTRUMENTS = {
    violin: { name: 'Violin', family: 'String', clef: 'treble', lo: 'g3', hi: 'd6', written: 'at the pitch it sounds' },
    viola: { name: 'Viola', family: 'String', clef: 'alto', lo: 'c3', hi: 'e5', written: 'at the pitch it sounds, in the alto clef' },
    cello: { name: 'Cello', family: 'String', clef: 'bass', lo: 'c2', hi: 'a4', written: 'at the pitch it sounds' },
    doublebass: { name: 'Double bass', family: 'String', clef: 'bass', lo: 'e2', hi: 'a4', written: 'an octave higher than it sounds' },
    guitar: { name: 'Classical guitar', family: 'String', clef: 'treble', lo: 'e3', hi: 'b5', written: 'an octave higher than it sounds' },
    flute: { name: 'Flute', family: 'Woodwind', clef: 'treble', lo: 'c4', hi: 'c6', written: 'at the pitch it sounds' },
    recorder: { name: 'Descant recorder', family: 'Woodwind', clef: 'treble', lo: 'c4', hi: 'd6', written: 'an octave lower than it sounds' },
    oboe: { name: 'Oboe', family: 'Woodwind', clef: 'treble', lo: 'bb3', hi: 'g5', written: 'at the pitch it sounds' },
    bassoon: { name: 'Bassoon', family: 'Woodwind', clef: 'bass', lo: 'bb1', hi: 'g4', written: 'at the pitch it sounds' },
    horn: { name: 'French horn in F', family: 'Brass', clef: 'treble', lo: 'bb3', hi: 'g5', written: 'a perfect 5th higher than it sounds' }
  };

  // ---------- Little helpers used everywhere ----------
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function rand(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

  // ---------- Audio ----------
  const Sound = {
    ctx: null,
    enabled: true,
    timers: [],
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, start, dur, vol, type) {
      const ctx = this.ensure(); if (!ctx) return;
      const t0 = ctx.currentTime + start;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.35);
      g.connect(ctx.destination);
      const partials = type === 'blip' ? [[1, 1, 'sine']] : [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']];
      partials.forEach(([mult, amp, wave]) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = wave; o.frequency.value = freq * mult; og.gain.value = amp;
        o.connect(og); og.connect(g);
        o.start(t0); o.stop(t0 + dur + 0.4);
      });
    },
    midiFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); },
    note(n, start, dur) { this.tone(this.midiFreq(typeof n === 'number' ? n : midi(n)), start || 0, dur || 0.6, 0.22); },
    // events: [{midis:[..], beats:n, onStart(), onEnd()}] played one after another; bpm = crotchet beats per minute.
    play(events, bpm, onDone) {
      const spb = 60 / (bpm || 92);
      let t = 0.05;
      this.stopTimers();
      events.forEach(ev => {
        const dur = ev.beats * spb;
        (ev.midis || []).forEach(m => this.tone(this.midiFreq(m), t, dur * 0.9, ev.vol || 0.2));
        if (ev.onStart) this.timers.push(setTimeout(ev.onStart, t * 1000));
        if (ev.onEnd) this.timers.push(setTimeout(ev.onEnd, (t + Math.max(dur * 0.9, 0.15)) * 1000));
        t += dur;
      });
      if (onDone) this.timers.push(setTimeout(onDone, t * 1000 + 100));
      return t;
    },
    // several parts at once: [{at (beats from the start), beats, midis, onStart, onEnd}]
    schedule(events, bpm, onDone) {
      const spb = 60 / (bpm || 92);
      this.stopTimers();
      let end = 0;
      events.forEach(ev => {
        const t = 0.05 + ev.at * spb, dur = ev.beats * spb;
        (ev.midis || []).forEach(m => this.tone(this.midiFreq(m), t, dur * 0.9, ev.vol || 0.15));
        if (ev.onStart) this.timers.push(setTimeout(ev.onStart, t * 1000));
        if (ev.onEnd) this.timers.push(setTimeout(ev.onEnd, (t + Math.max(dur * 0.9, 0.15)) * 1000));
        end = Math.max(end, t + dur);
      });
      if (onDone) this.timers.push(setTimeout(onDone, end * 1000 + 100));
      return end;
    },
    stopTimers() { this.timers.forEach(clearTimeout); this.timers = []; if (this.onStop) { const f = this.onStop; this.onStop = null; f(); } },
    click(start, accent) { this.tone(accent ? 1760 : 1320, start, 0.03, accent ? 0.25 : 0.12, 'blip'); },
    correct() { this.tone(784, 0, 0.12, 0.15, 'blip'); this.tone(1175, 0.1, 0.25, 0.15, 'blip'); },
    wrong() { this.tone(220, 0, 0.25, 0.12, 'blip'); this.tone(196, 0.15, 0.3, 0.1, 'blip'); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.13, i === 3 ? 0.6 : 0.15, 0.16)); }
  };

  global.Music = {
    LETTERS, parse, str, dIndex, fromIndex, midi, nice, words, letterName, staffPos, isLine, where, rangeNotes,
    RANGE, KEYS, MAJORS, MINORS, ALL_KEYS, NEW_KEYS, tonicNice, raise, scale, scaleNotes, triad, firstInversion, secondInversion, arpeggio,
    chord, chordSymbol, roman, chordQuality, written, plain,
    NUM_NAME, intervalNumber, intervalName, moveBy, enharmonics, transposeKey,
    BEATS, beatsText, fracText, INSTRUMENTS, pick, shuffle, rand, Sound
  };
})(window);
