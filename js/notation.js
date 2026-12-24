/* notation.js - draws music with VexFlow (SVG), plus an SVG piano keyboard.

   Staff spec:
   {
     clef: 'treble' | 'bass' | 'alto' | 'none',
     key: 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb' | 'Am' | 'Em' | 'Bm' | 'F#m' | 'Dm' | 'Gm' | 'Cm',   // key signature (optional)
     time: '4/4' | '3/4' | '5/4' | '5/8' | '7/8' | '6/8' | ... | 'C' | 'C|',
     notes: 'c4/q d4/q [e4/8 f4/8] g4/h |',
     tempo: 'Allegro', mm: 66,        // tempo word and/or metronome mark (♩ = mm) above the stave
     brackets: [[i, j, 'label', 'square']], // roof (or square bracket) above notes i..j
     hairpins: [[i, j, 'cresc']],      // < or > hairpin under the stave
     voltas: [[i, j, '1.']],           // first / second time bar above notes i..j
     ottava: [i, j, '8va' | '8vb'],    // octave sign above (8va) or below (8vb)
     repeat: true,                     // repeat sign at the end
     width: 300, play: false, bpm: 90
   }

   Note tokens:  <keys>/<duration><mods>
     keys     : c4 | f#4 | bb3 | gn4 | c4.e4.g4 (chord) | r (rest)
     duration : w h hd q qd 8 8d (dotted quaver) 8t (triplet quaver, beam them in 3s) 16
     mods     : ! red   % green   U stem up   D stem down   x hide stem
                > accent   ' staccato   t tenuto   F pause (fermata)   T tie to the next note
                ( start slur/phrase   ) end slur/phrase
                @text label under the note   ^text label above   _p dynamic under
                (put labels LAST; use ~ for a space inside labels)
   Other tokens: [ ] beam group   | bar line   || double bar   :| repeat   |] final bar

   When a Listen button plays the music, each note gently bounces and glows as it sounds. */
(function (global) {
  'use strict';
  const M = global.Music;
  const RED = '#e11d48', GREEN = '#16a34a', INK = '#1e1b4b';

  function VF() { return global.Vex && global.Vex.Flow; }

  const TOKEN = /^([a-g][#bn]?\d(?:\.[a-g][#bn]?\d)*|r)\/(w|hd|h|qd|q|16|8d|8t|8)(.*)$/;

  function parseMods(s) {
    const mods = { labels: [], above: [], dyn: null };
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '@' || c === '^' || c === '_') {
        let j = i + 1;
        while (j < s.length && !'@^_!%>\'()'.includes(s[j])) j++;
        const text = s.slice(i + 1, j).replace(/~/g, ' ');
        if (c === '@') mods.labels.push(text); else if (c === '^') mods.above.push(text); else mods.dyn = text;
        i = j; continue;
      }
      if (c === '!') mods.color = RED;
      else if (c === '%') mods.color = GREEN;
      else if (c === 'U') mods.stem = 1;
      else if (c === 'D') mods.stem = -1;
      else if (c === 'x') mods.noStem = true;
      else if (c === '>') mods.accent = true;
      else if (c === "'") mods.staccato = true;
      else if (c === 't') mods.tenuto = true;
      else if (c === 'F') mods.fermata = true;
      else if (c === 'T') mods.tie = true;
      else if (c === '(') mods.slurStart = true;
      else if (c === ')') mods.slurEnd = true;
      i++;
    }
    return mods;
  }

  function tokenize(str) {
    return str.replace(/\|\]/g, ' |END ').replace(/\[/g, ' [ ').replace(/\]/g, ' ] ')
      .trim().split(/\s+/).filter(Boolean).map(t => t === '|END' ? '|]' : t);
  }
  function vexKey(n) { const p = M.parse(n); return p.l + (p.acc || '') + '/' + p.o; }

  function estimateWidth(spec, count) {
    let w = 30;
    if (spec.clef !== 'none') w += 45;
    if (spec.key && M.KEYS[spec.key]) w += Math.abs(M.KEYS[spec.key].count) * 11 + 4;
    if (spec.time) w += 32;
    return w + count * (spec.spacing || 42);
  }

  function restKeyFor(clef, base) {
    if (clef === 'bass') return base === 'w' ? 'f/3' : 'd/3';
    if (clef === 'alto') return base === 'w' ? 'e/4' : 'c/4';
    return base === 'w' ? 'd/5' : 'b/4';
  }

  function renderStaff(spec) {
    const V = VF();
    const wrap = document.createElement('div');
    wrap.className = 'staff' + (spec.small ? ' small' : '');
    if (!V) { wrap.textContent = '(music notation could not load)'; return wrap; }
    const host = document.createElement('div');
    host.className = 'staff-svg';
    wrap.appendChild(host);

    const clef = spec.clef || 'treble';
    const vexClef = clef === 'none' ? 'treble' : clef;
    const tokens = tokenize(spec.notes || '');
    const tickables = [], notes = [], beams = [], slurs = [], ties = [], events = [];
    const meta = [];
    let beamGroup = null, slurFrom = null, tieFrom = null;
    const keyAcc = spec.key && M.KEYS[spec.key] ? M.KEYS[spec.key].acc : {};
    let barAcc = {};

    tokens.forEach(t => {
      if (t === '[') { beamGroup = []; return; }
      if (t === ']') { if (beamGroup && beamGroup.length > 1) beams.push(beamGroup); beamGroup = null; return; }
      if (t === '|' || t === '||' || t === '|]' || t === ':|') {
        const type = t === '|' ? V.BarlineType.SINGLE : t === '||' ? V.BarlineType.DOUBLE : t === ':|' ? V.BarlineType.REPEAT_END : V.BarlineType.END;
        tickables.push(new V.BarNote(type));
        barAcc = {};
        return;
      }
      const m = TOKEN.exec(t);
      if (!m) { console.warn('bad token', t); return; }
      const isRest = m[1] === 'r';
      const dur = m[2];
      const mods = parseMods(m[3]);
      const dotted = dur === 'hd' || dur === 'qd' || dur === '8d';
      const base = dur === '8t' ? '8' : dotted ? (dur === '8d' ? '8' : dur[0]) : dur;
      let keys, note;
      if (isRest) {
        note = new V.StaveNote({ keys: [restKeyFor(clef, base)], duration: base + (dotted ? 'd' : '') + 'r', clef: vexClef });
        keys = [];
      } else {
        keys = m[1].split('.');
        const opts = { keys: keys.map(vexKey), duration: base + (dotted ? 'd' : ''), clef: vexClef };
        if (mods.stem) opts.stem_direction = mods.stem; else opts.auto_stem = true;
        note = new V.StaveNote(opts);
        keys.forEach((k, idx) => {
          const p = M.parse(k);
          if (p.acc) note.addModifier(new V.Accidental(p.acc), idx);
        });
        if (mods.noStem) note.setStemStyle({ strokeStyle: 'transparent', fillStyle: 'transparent' });
        const pos = note.getStemDirection() === 1 ? V.Modifier.Position.BELOW : V.Modifier.Position.ABOVE;
        if (mods.accent) note.addModifier(new V.Articulation('a>').setPosition(pos), 0);
        if (mods.staccato) note.addModifier(new V.Articulation('a.').setPosition(pos), 0);
        if (mods.tenuto) note.addModifier(new V.Articulation('a-').setPosition(pos), 0);
      }
      if (mods.fermata) note.addModifier(new V.Articulation('a@a').setPosition(V.Modifier.Position.ABOVE), 0);
      if (dotted) V.Dot.buildAndAttach([note], { all: true });
      if (mods.color) note.setStyle({ fillStyle: mods.color, strokeStyle: mods.color });
      if (beamGroup && (base === '8' || base === '16') && !isRest) beamGroup.push(note);
      if (dur === '8t') note._triplet = true;
      if (mods.slurStart) slurFrom = note;
      if (mods.slurEnd && slurFrom) { slurs.push([slurFrom, note]); slurFrom = null; }

      // sound (+ which note to light up)
      const midis = keys.map(k => {
        const p = M.parse(k);
        let acc = p.acc;
        if (acc) barAcc[p.l + p.o] = acc;
        else acc = barAcc[p.l + p.o] || keyAcc[p.l] || '';
        return M.midi({ l: p.l, o: p.o, acc: acc === 'n' ? '' : acc });
      });
      const idx = notes.length;
      if (tieFrom && !isRest) {
        // a tied note is not played again: the first note just lasts longer
        ties.push([tieFrom.note, note]);
        tieFrom.ev.beats += M.BEATS[dur];
        tieFrom.ev.idx.push(idx);
        tieFrom = mods.tie ? tieFrom : null;
      } else {
        const ev = { midis, beats: M.BEATS[dur], idx: [idx] };
        events.push(ev);
        tieFrom = mods.tie && !isRest ? { note, ev } : null;
      }
      if (mods.tie && tieFrom) tieFrom.note = note;

      tickables.push(note);
      notes.push(note);
      meta.push(mods);
    });

    const staveWidth = Math.max(spec.width || 0, estimateWidth(spec, tokens.filter(t => t !== '[' && t !== ']').length));
    const needTop = spec.tempo || spec.mm || meta.some(x => x.above.length || x.fermata) || (spec.brackets && spec.brackets.length) ||
      (spec.voltas && spec.voltas.length) || (spec.ottava && spec.ottava[2] === '8va');
    const top = spec.tempo || spec.mm ? 78 : needTop ? 50 : 26;
    const hasBelow = meta.some(x => x.labels.length || x.dyn) || (spec.hairpins && spec.hairpins.length) || (spec.ottava && spec.ottava[2] === '8vb');
    const height = top + 112 + (hasBelow ? 64 : 0) + (spec.extraBottom || 0);
    const renderer = new V.Renderer(host, V.Renderer.Backends.SVG);
    renderer.resize(staveWidth + 12, height);
    const ctx = renderer.getContext();
    ctx.setFillStyle(INK); ctx.setStrokeStyle(INK);

    const stave = new V.Stave(6, top, staveWidth);
    if (clef !== 'none') stave.addClef(clef);
    if (spec.key && spec.key !== 'C' && spec.key !== 'Am') stave.addKeySignature(spec.key);
    if (spec.time) stave.addTimeSignature(spec.time);
    if (spec.repeat) stave.setEndBarType(V.BarlineType.REPEAT_END);
    if (spec.tempo || spec.mm) {
      const t = {};
      if (spec.tempo) t.name = spec.tempo;
      if (spec.mm) { t.duration = 'q'; t.bpm = spec.mm; }
      stave.setTempo(t, -12);
    }
    stave.setContext(ctx).draw();

    const svgEl = () => host.querySelector('svg');
    let noteEls = [];
    if (tickables.length) {
      const voice = new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT);
      voice.addTickables(tickables);
      const vexBeams = beams.map(g => new V.Beam(g, !g.some((n, i) => meta[notes.indexOf(n)].stem)));
      const avail = stave.getNoteEndX() - stave.getNoteStartX() - 14;
      new V.Formatter().joinVoices([voice]).format([voice], Math.max(avail, 40));
      voice.draw(ctx, stave);
      vexBeams.forEach(b => b.setContext(ctx).draw());
      // triplets: every beamed group of triplet quavers gets a little 3
      beams.filter(g => g.every(n => n._triplet)).forEach(g => new V.Tuplet(g, { num_notes: 3, notes_occupied: 2, bracketed: false, ratioed: false }).setContext(ctx).draw());
      ties.forEach(([a, b]) => new V.StaveTie({ first_note: a, last_note: b, first_indices: [0], last_indices: [0] }).setContext(ctx).draw());
      // slurs and phrase marks: a smooth arch drawn above the notes
      slurs.forEach(([a, b]) => {
        const i0 = notes.indexOf(a), i1 = notes.indexOf(b);
        const headTop = n => {
          let y = Math.min(...n.getYs());
          if (!n.isRest() && n.hasStem() && n.getStemDirection() === 1) y = Math.min(y, n.getStemExtents().topY);
          return y;
        };
        const x1 = a.getAbsoluteX() + 4, x2 = b.getAbsoluteX() + (b.getGlyphWidth ? b.getGlyphWidth() : 10) - 2;
        const y1 = headTop(a) - 8, y2 = headTop(b) - 8;
        let peak = Math.min(y1, y2);
        for (let k = i0; k <= i1; k++) if (!notes[k].isRest()) peak = Math.min(peak, headTop(notes[k]) - 8);
        const lift = Math.min(22, 8 + (x2 - x1) / 18);
        const cy = peak - lift;
        const cx1 = x1 + (x2 - x1) * 0.25, cx2 = x1 + (x2 - x1) * 0.75;
        ctx.save(); ctx.setFillStyle(INK); ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(cx1, cy, cx2, cy, x2, y2);
        ctx.bezierCurveTo(cx2, cy + 3, cx1, cy + 3, x1, y1);
        ctx.fill(); ctx.restore();
      });
      const svg = svgEl();
      if (svg) noteEls = Array.from(svg.querySelectorAll('g.vf-stavenote'));
    }

    // labels and extra signs
    // text under the stave goes below the lowest note (leger-line notes can hang a long way down)
    let lowest = stave.getYForLine(4);
    notes.forEach(n => { if (!n.isRest()) { lowest = Math.max(lowest, ...n.getYs()); if (n.getStemDirection() === -1 && n.hasStem()) lowest = Math.max(lowest, n.getStemExtents().baseY + 0, n.getStemExtents().topY); } });
    const belowY = Math.max(stave.getYForLine(4) + 40, lowest + 26);
    const textAt = (x, y, text, opt) => {
      ctx.save();
      ctx.setFont(opt && opt.font || 'Nunito, Arial, sans-serif', opt && opt.size || 15, opt && opt.weight || 'bold', opt && opt.style || 'normal');
      ctx.setFillStyle(opt && opt.color || INK);
      const w = ctx.measureText ? ctx.measureText(text).width : text.length * 8;
      ctx.fillText(text, opt && opt.left ? x : x - w / 2, y);
      ctx.restore();
    };
    const noteX = n => n.getAbsoluteX() + (n.getGlyphWidth ? n.getGlyphWidth() / 2 : 6);
    const topOf = (a, b) => {
      let y = stave.getYForLine(0);
      for (let i = a; i <= b; i++) if (notes[i] && !notes[i].isRest()) {
        const n = notes[i];
        y = Math.min(y, ...n.getYs());
        if (n.getStemDirection() === 1 && n.hasStem()) y = Math.min(y, n.getStemExtents().topY);
      }
      return y;
    };
    notes.forEach((n, i) => {
      const md = meta[i];
      md.labels.forEach(lb => textAt(noteX(n), belowY, lb, { color: md.color || '#6d28d9' }));
      if (md.dyn) textAt(noteX(n), belowY, md.dyn, { font: 'Georgia, serif', size: md.dyn.length > 3 ? 15 : 20, weight: 'bold', style: 'italic', color: md.color || INK, left: md.dyn.length > 3 });
      md.above.forEach(lb => textAt(noteX(n), Math.min(stave.getYForLine(0) - 8, topOf(i, i) - 8) - (md.slurStart || md.slurEnd ? 14 : 0), lb, { color: md.color || '#6d28d9' }));
    });
    (spec.brackets || []).forEach(([a, b, label, kind]) => {
      if (!notes[a] || !notes[b]) return;
      const x1 = noteX(notes[a]) - (kind === 'square' ? 8 : 0), x2 = noteX(notes[b]) + (kind === 'square' ? 8 : 0);
      const yTop = topOf(a, b) - 14;
      ctx.save(); ctx.setStrokeStyle(RED); ctx.setLineWidth(2);
      ctx.beginPath();
      if (kind === 'square') { ctx.moveTo(x1, yTop + 8); ctx.lineTo(x1, yTop); ctx.lineTo(x2, yTop); ctx.lineTo(x2, yTop + 8); }
      else { ctx.moveTo(x1, yTop + 8); ctx.lineTo((x1 + x2) / 2, yTop); ctx.lineTo(x2, yTop + 8); }
      ctx.stroke();
      ctx.restore();
      if (label) textAt((x1 + x2) / 2, yTop - 5, label, { color: RED });
    });
    (spec.voltas || []).forEach(([a, b, label, open]) => {
      if (!notes[a] || !notes[b]) return;
      const x1 = notes[a].getAbsoluteX() - 10, x2 = noteX(notes[b]) + 16;
      const y = Math.min(stave.getYForLine(0) - 26, topOf(a, b) - 24);
      ctx.save(); ctx.setLineWidth(1.6); ctx.beginPath();
      ctx.moveTo(x1, y + 16); ctx.lineTo(x1, y); ctx.lineTo(x2, y); if (!open) ctx.lineTo(x2, y + 16);
      ctx.stroke(); ctx.restore();
      textAt(x1 + 4, y + 14, label, { left: true, size: 13 });
    });
    if (spec.ottava) {
      const [a, b, kind] = spec.ottava;
      if (notes[a] && notes[b]) {
        const x1 = notes[a].getAbsoluteX() - 4, x2 = noteX(notes[b]) + 10;
        const up = kind === '8va';
        const y = up ? Math.min(stave.getYForLine(0) - 14, topOf(a, b) - 12) : stave.getYForLine(4) + 32;
        textAt(x1, y + 5, up ? '8va' : '8vb', { font: 'Georgia, serif', size: 16, style: 'italic', left: true });
        ctx.save(); ctx.setLineWidth(1.3); ctx.beginPath();
        for (let x = x1 + 30; x < x2; x += 8) { ctx.moveTo(x, y); ctx.lineTo(Math.min(x + 4, x2), y); }
        ctx.moveTo(x2, y); ctx.lineTo(x2, up ? y + 8 : y - 8);
        ctx.stroke(); ctx.restore();
      }
    }
    (spec.hairpins || []).forEach(([a, b, kind]) => {
      if (!notes[a] || !notes[b]) return;
      const x1 = noteX(notes[a]) + 4, x2 = noteX(notes[b]) - 4, y = belowY - 6;
      ctx.save(); ctx.setLineWidth(1.6); ctx.beginPath();
      if (kind === 'cresc') { ctx.moveTo(x2, y - 7); ctx.lineTo(x1, y); ctx.lineTo(x2, y + 7); }
      else { ctx.moveTo(x1, y - 7); ctx.lineTo(x2, y); ctx.lineTo(x1, y + 7); }
      ctx.stroke(); ctx.restore();
    });

    const svg = svgEl();
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${staveWidth + 12} ${height}`);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      const sc = spec.scale || (spec.small ? 1.15 : 1.35);
      svg.style.width = ((staveWidth + 12) * sc) + 'px';
      cropLater(svg, staveWidth + 12, height);
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.style.overflow = 'visible';
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', spec.alt || 'music notation');
    }

    // light up each note while it sounds
    events.forEach(ev => {
      const els = ev.idx.map(i => noteEls[i]).filter(Boolean);
      ev.onStart = () => els.forEach(el => { el.classList.remove('sing'); requestAnimationFrame(() => el.classList.add('sing')); });
      ev.onEnd = () => els.forEach(el => el.classList.remove('sing'));
    });

    if (spec.play && events.some(e => e.midis.length)) {
      const btn = document.createElement('button');
      btn.className = 'listen';
      btn.type = 'button';
      btn.innerHTML = '🔊 Listen';
      btn.addEventListener('click', e => {
        e.stopPropagation();
        M.Sound.stopTimers();
        noteEls.forEach(el => el.classList.remove('sing'));
        wrap.classList.add('playing');
        btn.innerHTML = '🎵 Playing…';
        const reset = () => { wrap.classList.remove('playing'); btn.innerHTML = '🔊 Listen'; noteEls.forEach(el => el.classList.remove('sing')); };
        M.Sound.play(events, spec.bpm || 96, reset);
        M.Sound.onStop = reset;
      });
      wrap.appendChild(btn);
    }
    wrap._events = events;
    return wrap;
  }

  // Trim empty space above/below the music once the SVG is on the page.
  function cropLater(svg, w, hgt) {
    let tries = 0;
    const run = () => {
      if (!svg.isConnected) { if (tries++ < 40) requestAnimationFrame(run); return; }
      try {
        const bb = svg.getBBox();
        if (!bb || !bb.height) return;
        const y0 = Math.max(0, bb.y - 12), y1 = Math.min(hgt, bb.y + bb.height + 12);
        svg.setAttribute('viewBox', `0 ${y0} ${w} ${y1 - y0}`);
        svg.removeAttribute('height');
      } catch (e) { /* ignore */ }
    };
    requestAnimationFrame(run);
  }

  // ---------- Grand staff (treble + bass with a brace) ----------
  // spec: { key, time, treble, bass, width, play: true, bpm }
  // treble / bass: a note string, or [upper, lower] for two parts on one stave (SATB: stems up / down).
  // Labels: '@text' under a bass note (Roman numerals), '^text' over a treble note (chord symbols).
  function renderGrand(spec) {
    const V = VF();
    const wrap = document.createElement('div');
    wrap.className = 'staff grand';
    if (!V) return wrap;
    const host = document.createElement('div'); host.className = 'staff-svg'; wrap.appendChild(host);
    const keyAcc = spec.key && M.KEYS[spec.key] ? M.KEYS[spec.key].acc : {};
    const parts = [];
    const asList = x => Array.isArray(x) ? x : (x ? [x] : []);
    asList(spec.treble).forEach((str, i, arr) => parts.push({ str, clef: 'treble', stem: arr.length > 1 ? (i === 0 ? 1 : -1) : 0 }));
    asList(spec.bass).forEach((str, i, arr) => parts.push({ str, clef: 'bass', stem: arr.length > 1 ? (i === 0 ? 1 : -1) : 0 }));

    function build(part) {
      const out = { tickables: [], notes: [], meta: [], beams: [], timeline: [], ties: [] };
      let beamGroup = null, t = 0, barAcc = {}, tieFrom = null;
      tokenize(part.str).forEach(tok => {
        if (tok === '[') { beamGroup = []; return; }
        if (tok === ']') { if (beamGroup && beamGroup.length > 1) out.beams.push(beamGroup); beamGroup = null; return; }
        if (tok === '|' || tok === '||' || tok === '|]') {
          out.tickables.push(new V.BarNote(tok === '|' ? V.BarlineType.SINGLE : tok === '||' ? V.BarlineType.DOUBLE : V.BarlineType.END));
          barAcc = {}; return;
        }
        const m = TOKEN.exec(tok);
        if (!m) return;
        const mods = parseMods(m[3]);
        const dur = m[2];
        const dotted = dur === 'hd' || dur === 'qd' || dur === '8d';
        const base = dur === '8t' ? '8' : dotted ? (dur === '8d' ? '8' : dur[0]) : dur;
        let n, keys = [];
        if (m[1] === 'r') n = new V.StaveNote({ keys: [part.stem === -1 ? (part.clef === 'bass' ? 'f/2' : 'f/4') : part.stem === 1 ? (part.clef === 'bass' ? 'f/3' : 'e/5') : restKeyFor(part.clef, base)], duration: base + (dotted ? 'd' : '') + 'r', clef: part.clef });
        else {
          keys = m[1].split('.');
          const opts = { keys: keys.map(vexKey), duration: base + (dotted ? 'd' : ''), clef: part.clef };
          if (part.stem) opts.stem_direction = part.stem; else if (mods.stem) opts.stem_direction = mods.stem; else opts.auto_stem = true;
          n = new V.StaveNote(opts);
          keys.forEach((k, i) => { const p = M.parse(k); if (p.acc) n.addModifier(new V.Accidental(p.acc), i); });
        }
        if (dotted) V.Dot.buildAndAttach([n], { all: true });
        if (mods.color) n.setStyle({ fillStyle: mods.color, strokeStyle: mods.color });
        if (beamGroup && (base === '8' || base === '16') && m[1] !== 'r') beamGroup.push(n);
        const midis = keys.map(k => {
          const p = M.parse(k);
          let acc = p.acc;
          if (acc) barAcc[p.l + p.o] = acc; else acc = barAcc[p.l + p.o] || keyAcc[p.l] || '';
          return M.midi({ l: p.l, o: p.o, acc: acc === 'n' ? '' : acc });
        });
        const beats = M.BEATS[dur];
        if (tieFrom && keys.length) { out.ties.push([tieFrom.note, n]); tieFrom.ev.beats += beats; tieFrom.ev.notes.push(n); tieFrom = mods.tie ? { note: n, ev: tieFrom.ev } : null; }
        else {
          const ev = { at: t, beats, midis, notes: [n] };
          if (keys.length) out.timeline.push(ev);
          tieFrom = mods.tie && keys.length ? { note: n, ev } : null;
        }
        t += beats;
        out.tickables.push(n); out.notes.push(n); out.meta.push(mods);
      });
      return out;
    }
    const built = parts.map(p => Object.assign(p, build(p)));
    const est = Math.max(...built.map(b => b.notes.length + b.tickables.length - b.notes.length * 0.6), 1);
    const sigW = (spec.key && M.KEYS[spec.key] ? Math.abs(M.KEYS[spec.key].count) * 11 : 0) + (spec.time ? 30 : 0);
    const width = Math.max(spec.width || 0, 90 + sigW + est * (spec.spacing || 46));
    const hasAbove = built.some(b => b.clef === 'treble' && b.meta.some(x => x.above.length));
    const top = hasAbove ? 46 : 20;
    const gap = spec.gap || 120;
    const H = top + gap + 150;
    const renderer = new V.Renderer(host, V.Renderer.Backends.SVG);
    renderer.resize(width + 30, H);
    const ctx = renderer.getContext();
    ctx.setFillStyle(INK); ctx.setStrokeStyle(INK);
    const t = new V.Stave(24, top, width).addClef('treble');
    const b = new V.Stave(24, top + gap, width).addClef('bass');
    if (spec.key && spec.key !== 'C' && spec.key !== 'Am') { t.addKeySignature(spec.key); b.addKeySignature(spec.key); }
    if (spec.time) { t.addTimeSignature(spec.time); b.addTimeSignature(spec.time); }
    t.setContext(ctx).draw(); b.setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('brace').setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('singleLeft').setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('singleRight').setContext(ctx).draw();
    const startX = Math.max(t.getNoteStartX(), b.getNoteStartX());
    t.setNoteStartX(startX); b.setNoteStartX(startX);
    const voices = built.map(p => new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT).addTickables(p.tickables));
    const fmt = new V.Formatter();
    built.forEach((p, i) => { p.voice = voices[i]; p.stave = p.clef === 'treble' ? t : b; });
    ['treble', 'bass'].forEach(cl => { const vs = built.filter(p => p.clef === cl).map(p => p.voice); if (vs.length) fmt.joinVoices(vs); });
    fmt.format(voices, t.getNoteEndX() - startX - 14);
    built.forEach(p => {
      p.voice.draw(ctx, p.stave);
      p.beams.forEach(g => new V.Beam(g, !p.stem).setContext(ctx).draw());
      p.ties.forEach(([x, y]) => new V.StaveTie({ first_note: x, last_note: y, first_indices: [0], last_indices: [0] }).setContext(ctx).draw());
    });
    // labels
    const textAt = (x, y, text, color) => {
      ctx.save(); ctx.setFont('Nunito, Arial, sans-serif', 15, 'bold', 'normal'); ctx.setFillStyle(color || '#6d28d9');
      const w = ctx.measureText ? ctx.measureText(text).width : text.length * 8;
      ctx.fillText(text, x - w / 2, y); ctx.restore();
    };
    const noteX = n => n.getAbsoluteX() + (n.getGlyphWidth ? n.getGlyphWidth() / 2 : 6);
    let lowest = b.getYForLine(4) + 34;
    built.filter(p => p.clef === 'bass').forEach(p => p.notes.forEach(n => { if (!n.isRest()) { lowest = Math.max(lowest, ...n.getYs().map(y => y + 26)); if (n.hasStem() && n.getStemDirection() === -1) lowest = Math.max(lowest, n.getStemExtents().baseY + 18); } }));
    let highest = t.getYForLine(0) - 14;
    built.filter(p => p.clef === 'treble').forEach(p => p.notes.forEach(n => { if (!n.isRest()) { highest = Math.min(highest, ...n.getYs().map(y => y - 18)); if (n.hasStem() && n.getStemDirection() === 1) highest = Math.min(highest, n.getStemExtents().topY - 10); } }));
    built.forEach(p => p.notes.forEach((n, i) => {
      const md = p.meta[i];
      md.labels.forEach(lb => textAt(noteX(n), lowest, lb, md.color));
      md.above.forEach(lb => textAt(noteX(n), highest, lb, md.color));
    }));
    const svg = host.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${width + 30} ${H + 30}`);
      svg.style.width = ((width + 30) * (spec.scale || 1.2)) + 'px'; svg.style.maxWidth = '100%'; svg.style.height = 'auto';
      svg.style.overflow = 'visible';
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', spec.alt || 'music for piano or SATB on two staves');
      cropLater(svg, width + 30, H + 30);
    }
    if (spec.play) {
      const els = n => { try { const e = n.getSVGElement && n.getSVGElement(); return e ? [e.closest('.vf-stavenote') || e] : []; } catch (e) { return []; } };
      const btn = document.createElement('button'); btn.className = 'listen'; btn.type = 'button'; btn.innerHTML = '🔊 Listen';
      btn.addEventListener('click', e => {
        e.stopPropagation();
        M.Sound.stopTimers();
        const evs = [];
        built.forEach(p => p.timeline.forEach(ev => {
          const el = [].concat(...ev.notes.map(els));
          evs.push({ at: ev.at, beats: ev.beats, midis: ev.midis, vol: 0.14,
            onStart: () => el.forEach(x => { x.classList.remove('sing'); requestAnimationFrame(() => x.classList.add('sing')); }),
            onEnd: () => el.forEach(x => x.classList.remove('sing')) });
        }));
        wrap.classList.add('playing'); btn.innerHTML = '🎵 Playing…';
        const reset = () => { wrap.classList.remove('playing'); btn.innerHTML = '🔊 Listen'; };
        M.Sound.schedule(evs, spec.bpm || 80, reset);
        M.Sound.onStop = reset;
      });
      wrap.appendChild(btn);
    }
    return wrap;
  }

  // ---------- Piano keyboard ----------
  // opts: { start: 'c4', whites: 15, labels: 'all' | 'c' | 'none', marks: { 'c4': {color, text} },
  //         onKey(noteName), blackClickable, height }
  const BLACK_AFTER = { c: 'c#', d: 'd#', f: 'f#', g: 'g#', a: 'a#' };
  function keyboard(opts) {
    opts = opts || {};
    const start = M.dIndex(opts.start || 'c4');
    const whites = opts.whites || 15;
    const W = 34, H = opts.height || 150, BW = 21, BH = H * 0.62;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${whites * W + 2} ${H + 2}`);
    svg.setAttribute('class', 'keyboard');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'piano keyboard');
    const marks = opts.marks || {};
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const blacks = [];
    for (let i = 0; i < whites; i++) {
      const n = M.fromIndex(start + i);
      const name = n.l + n.o;
      const g = mk('g', { class: 'key white', 'data-note': name, tabindex: opts.onKey ? 0 : -1 });
      const mark = marks[name];
      g.appendChild(mk('rect', { x: i * W + 1, y: 1, width: W, height: H, rx: 4, fill: mark ? mark.color : '#fff', stroke: '#334155', 'stroke-width': 1.5 }));
      const showLabel = opts.labels === 'all' || (opts.labels === 'c' && n.l === 'c') || (mark && mark.text);
      if (showLabel) {
        const t = mk('text', { x: i * W + 1 + W / 2, y: H - 12, 'text-anchor': 'middle', class: 'key-label' });
        t.textContent = mark && mark.text ? mark.text : n.l.toUpperCase();
        g.appendChild(t);
      }
      svg.appendChild(g);
      if (BLACK_AFTER[n.l] && i < whites - 1) {
        const bname = BLACK_AFTER[n.l] + n.o;
        blacks.push({ x: (i + 1) * W + 1 - BW / 2, name: bname });
      }
    }
    blacks.forEach(b => {
      const g = mk('g', { class: 'key black', 'data-note': b.name, tabindex: opts.onKey && opts.blackClickable ? 0 : -1 });
      const mark = marks[b.name];
      g.appendChild(mk('rect', { x: b.x, y: 1, width: BW, height: BH, rx: 3, fill: mark ? mark.color : '#1e293b' }));
      if (mark && mark.text) {
        const t = mk('text', { x: b.x + BW / 2, y: BH - 8, 'text-anchor': 'middle', class: 'key-label black-label' });
        t.textContent = mark.text; g.appendChild(t);
      }
      svg.appendChild(g);
    });
    svg.addEventListener('click', e => {
      const g = e.target.closest('.key');
      if (!g) return;
      const name = g.getAttribute('data-note');
      M.Sound.note(name);
      g.classList.add('pressed');
      setTimeout(() => g.classList.remove('pressed'), 250);
      if (opts.onKey && (!g.classList.contains('black') || opts.blackClickable)) opts.onKey(name, g);
    });
    svg.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.key'); if (g) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }
    });
    const wrap = document.createElement('div');
    wrap.className = 'keyboard-wrap';
    wrap.appendChild(svg);
    return wrap;
  }

  global.Notation = { renderStaff, renderGrand, keyboard, RED, GREEN };
})(window);
