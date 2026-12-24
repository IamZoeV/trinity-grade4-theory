/* papers.js - Grade 4 exam-style papers, turned into quizzes.
   1. The sample paper from the Trinity Grade 4 Theory Workbook (Sections 1, 2, 4, 5, 6 and 7).
   2. Two original practice papers written in the same style, covering Sections 1 to 7.
   Writing tasks (scales, mistakes, transposing, chords, bass lines, analysis) become
   "pick the right one" questions so they can be marked automatically.
   All note strings are in WRITTEN form: notes covered by the key signature carry no accidental.

   Question: { n, p (prompt html), v (visual: staff spec, or {grand: spec}), o (options: text, {staff} or {grand}), a (answer index), e (explain html) }
   Options are shuffled by the app, so the right answer is always listed first here. */
(function (global) {
  'use strict';
  const tr = (notes, x) => Object.assign({ clef: 'treble', notes }, x || {});
  const bs = (notes, x) => Object.assign({ clef: 'bass', notes }, x || {});
  const al = (notes, x) => Object.assign({ clef: 'alto', notes }, x || {});
  const rh = (notes, x) => Object.assign({ clef: 'none', notes }, x || {});
  const opt = spec => ({ staff: spec });
  const q = (n, p, v, o, e) => ({ n, p, v: v || null, o, a: 0, e: e || '' });
  const sm = s => Object.assign({ small: true }, s);
  const staffQ = (n, p, v, specs, e) => q(n, p, v, specs.map(s => opt(sm(s))), e);
  const gr = spec => ({ grand: Object.assign({ play: false, width: 110 }, spec) });

  const E = {
    harmonic: 'A <b>harmonic minor</b> scale raises the <b>7th</b> note, going up and coming down.',
    melodic: 'A <b>melodic minor</b> scale raises the <b>6th and 7th</b> going up, and uses the plain key signature (natural minor) coming down.',
    satb: 'In a root-position SATB chord the <b>root is in the bass</b> and is usually the note that is <b>doubled</b>. Keep no more than an octave between soprano & alto and alto & tenor.',
    plagal: 'A <b>plagal cadence</b> is <b>IV → I</b> (or iv → i). It is sometimes called the Amen cadence.',
    passing: 'An <b>unaccented passing note</b> fills the gap between two chord notes a 3rd apart, moving by step on a <b>weak</b> part of the beat.'
  };
  const P = [];

  // =========================== WORKBOOK SAMPLE PAPER ===========================
  P.push({
    id: 'sample', group: 'From the workbook', title: 'Sample paper', paper: 'Workbook',
    have: 'Sections 1, 2, 4, 5, 6 and 7',
    sections: [{
      id: 's1', title: 'Section 1', blurb: 'Tick the correct answer', qs: [
        q('1.1', 'Name the circled note:', al('[e4/8 f4/8! d4/8] |', { key: 'F', time: '3/8' }), ['F', 'E', 'G'], 'In the alto clef the middle line is middle C. The 4th line is <b>E</b>, so the space above it is <b>F</b>.'),
        q('1.2', 'Add up the total number of <b>quaver</b> beats of rest in these two bars of 7/8.', tr('r/w | r/h c5/qd |', { time: '7/8' }), ['11', '12', '10'], 'A whole-bar rest in 7/8 lasts all <b>7</b> quavers. The minim rest lasts <b>4</b> quavers. 7 + 4 = <b>11</b>.'),
        q('1.3', 'Which time signature fits this bar?', tr('g5/16 r/16 r/16 g5/16 e5/8d r/16 r/8 |', { key: 'G' }), ['5/8', '6/8', '7/8'], 'Four semiquavers = 2 quavers, dotted quaver + semiquaver = 2 quavers, plus a quaver rest = <b>5 quavers</b>.'),
        q('1.4', '<i>Giocoso</i> means:', null, ['Playfully, merrily', 'Always', 'Not too much'], '<i>Giocoso</i> = playful, merry. <i>Sempre</i> = always, <i>non troppo</i> = not too much.'),
        q('1.5', 'Which note is the enharmonic equivalent of this note?', bs('f#3/q |'), ['G♭', 'F', 'G'], 'F♯ and <b>G♭</b> are the same black key: they sound the same but are written differently.'),
        q('1.6', 'Which note is the tonic of the <b>minor</b> key with this key signature?', tr('', { key: 'Cm', width: 130 }), ['C', 'E♭', 'B♭'], 'Three flats is E♭ major or its relative minor, <b>C minor</b>.'),
        q('1.7', 'Here is the scale of F♯ natural minor. Which degree would you change to make it F♯ <b>harmonic</b> minor?', tr('f4/q g4/q a4/q b4/q c5/q d5/q e5/q f5/q |', { key: 'F#m' }), ['7th degree', '6th and 7th degrees', '4th and 5th degrees'], E.harmonic + ' Here E becomes <b>E♯</b>.'),
        q('1.8', 'Which chord symbol fits this chord?', tr('g4.b4.d5/w |', { key: 'D' }), ['G', 'Gm', 'Dm'], 'G, B, D is a <b>G major</b> triad: chord symbol <b>G</b>.'),
        q('1.9', 'In B♭ major, this chord is:', tr('d4.f4.b4/w |', { key: 'Bb' }), ['Ib', 'I', 'Ic'], 'B♭, D, F is the tonic triad with the 3rd (D) at the bottom: <b>first inversion, Ib</b>.'),
        q('1.10', 'These two chords make a:', { grand: { key: 'Dm', time: '2/4', treble: 'g4.b4.d5/q f4.a4.d5/q |]', bass: 'g3/q d3/q |]', play: true, width: 160 } }, ['Plagal cadence in D minor', 'Perfect cadence in D minor', 'Perfect cadence in F major'], 'G minor (iv) going to D minor (i) is <b>iv → i</b>. ' + E.plagal)
      ]
    }, {
      id: 's2', title: 'Section 2', blurb: 'Scales and broken chords', qs: [
        staffQ('2.1', 'Which is the scale of <b>C harmonic minor</b>, going down and then up, using a key signature?', null, [
          bs('c4/q bn3/q a3/q g3/q | f3/q e3/q d3/q c3/q | d3/q e3/q f3/q g3/q | a3/q bn3/q c4/h |]', { key: 'Cm' }),
          bs('c4/q b3/q a3/q g3/q | f3/q e3/q d3/q c3/q | d3/q e3/q f3/q g3/q | a3/q b3/q c4/h |]', { key: 'Cm' }),
          bs('c4/q b3/q a3/q g3/q | f3/q e3/q d3/q c3/q | d3/q e3/q f3/q g3/q | an3/q bn3/q c4/h |]', { key: 'Cm' })],
          E.harmonic + ' B♭ becomes <b>B♮</b> both ways. The second option is natural minor, the third is melodic minor.'),
        staffQ('2.2', 'Which is a broken chord of the <b>E♭ major</b> tonic triad, going down in triplet quavers?', null, [
          tr('[e5/8t b4/8t g4/8t] [b4/8t g4/8t e4/8t] [g4/8t e4/8t b3/8t] [e4/8t b3/8t g3/8t] |]', { key: 'Eb', time: '4/4' }),
          tr('[e5/8t b4/8t g4/8t] [b4/8t g4/8t e4/8t] [g4/8t f4/8t b3/8t] [e4/8t b3/8t g3/8t] |]', { key: 'Eb', time: '4/4' }),
          tr('[e5/8t c5/8t a4/8t] [c5/8t a4/8t e4/8t] [a4/8t e4/8t c4/8t] [e4/8t c4/8t a3/8t] |]', { key: 'Eb', time: '4/4' })],
          'The E♭ major tonic triad is <b>E♭ G B♭</b>. Each group of three triplet quavers fills one crotchet beat. The second option has an F, the third uses A♭ and C (chord IV).')
      ]
    }, {
      id: 's4', title: 'Section 4', blurb: 'Transposition', qs: [
        staffQ('4.1', 'This tune (Mahler) is to be played on a <b>French horn in F</b>, so it must be written <b>a perfect 5th higher</b>. Which is correct?',
          tr('c5/8 r/16 b4/16 a4/8 r/16 g4/16 f4/8 r/16 e4/16 db4/8 r/16 c4/16 | a4/8 r/16 g4/16 f4/8 r/16 e4/16 db4/8 r/16 c4/16 b3/8 r/16 a3/16 | g3/h r/h |]', { key: 'Eb', time: '4/4', play: true }), [
          tr('g5/8 r/16 f5/16 e5/8 r/16 d5/16 c5/8 r/16 b4/16 ab4/8 r/16 g4/16 | e5/8 r/16 d5/16 c5/8 r/16 b4/16 ab4/8 r/16 g4/16 f4/8 r/16 e4/16 | d4/h r/h |]', { key: 'Bb', time: '4/4' }),
          tr('g5/8 r/16 f5/16 e5/8 r/16 d5/16 c5/8 r/16 b4/16 a4/8 r/16 g4/16 | e5/8 r/16 d5/16 c5/8 r/16 b4/16 a4/8 r/16 g4/16 f4/8 r/16 e4/16 | d4/h r/h |]', { key: 'Bb', time: '4/4' }),
          tr('g5/8 r/16 f5/16 e5/8 r/16 d5/16 c5/8 r/16 b4/16 ab4/8 r/16 g4/16 | e5/8 r/16 d5/16 c5/8 r/16 b4/16 ab4/8 r/16 g4/16 f4/8 r/16 e4/16 | d4/h r/h |]', { key: 'Eb', time: '4/4' })],
          'E♭ major up a perfect 5th is <b>B♭ major</b>, so the new key signature has 2 flats. Every note moves up 5 letter names. The D♭ becomes <b>A♭</b>, which needs its flat sign in B♭ major. The second option forgot that flat; the third kept the old key signature.')
      ]
    }, {
      id: 's5', title: 'Section 5', blurb: 'Chords for SATB', qs: [
        q('5.1', 'Which is chord <b>V</b> in <b>F♯ minor</b>, in root position with the root doubled?', null, [
          gr({ key: 'F#m', treble: ['c5/w', 'e#4/w'], bass: ['g3/w', 'c3/w'] }),
          gr({ key: 'F#m', treble: ['c5/w', 'e4/w'], bass: ['g3/w', 'c3/w'] }),
          gr({ key: 'F#m', treble: ['e#5/w', 'e#4/w'], bass: ['g3/w', 'c3/w'] })],
          'Chord V in F♯ minor is <b>C♯ E♯ G♯</b>: the 7th note (E) is raised, as in the harmonic minor. ' + E.satb + ' The third option doubles the 3rd.'),
        q('5.2', 'Which is chord <b>IV</b> in <b>E♭ major</b>, in root position with the root doubled?', null, [
          gr({ key: 'Eb', treble: ['a4/w', 'c4/w'], bass: ['e3/w', 'a2/w'] }),
          gr({ key: 'Eb', treble: ['a4/w', 'c4/w'], bass: ['e3/w', 'c3/w'] }),
          gr({ key: 'Eb', treble: ['a5/w', 'c4/w'], bass: ['e3/w', 'a2/w'] })],
          'Chord IV in E♭ major is <b>A♭ C E♭</b>, with A♭ in the bass. ' + E.satb + ' The second has C in the bass (not root position); the third has a gap of more than an octave between soprano and alto.')
      ]
    }, {
      id: 's6', title: 'Section 6', blurb: 'Write a tune over a bass line', qs: [
        staffQ('6.1', 'Which tune fits over this bass line (chords Em, Am, B⁷, Em), uses <b>unaccented passing notes</b> and ends on the tonic?',
          bs('e3/w^Em | a2/w^Am | b2/w^B7 | e3/w^Em |]', { key: 'G', time: '4/4' }), [
          tr('b4/h [b4/8 a4/8] g4/q | a4/h [c5/8 d5/8] e5/q | d#5/h [f5/8 e5/8] d#5/q | e5/w |]', { key: 'G', time: '4/4' }),
          tr('b4/h [b4/8 a4/8] g4/q | a4/h [c5/8 d5/8] e5/q | d5/h [f5/8 e5/8] d5/q | b4/w |]', { key: 'G', time: '4/4' }),
          tr('a4/h [b4/8 a4/8] g4/q | b4/h [c5/8 d5/8] e5/q | e5/h [f5/8 e5/8] d#5/q | e5/w |]', { key: 'G', time: '4/4' })],
          'Strong beats use chord notes (E G B, A C E, B D♯ F♯ A), with passing notes on the weak quavers. ' + E.passing + ' The second option clashes with the D♯ of B⁷ and ends on B; the third puts non-chord notes on the first beats.')
      ]
    }, {
      id: 's7', title: 'Section 7', blurb: 'Look at this song (The Gypsy Rover, traditional)', piece: [
        tr('e4/8_mf | e4/q a4/q b4/q [c5/8 b4/8] | a4/q [e4/8 e4/8] e4/h | e4/q [a4/8 a4/8] b4/q [c5/8 d5/8] |', { key: 'A', time: 'C', tempo: 'Vivo', play: true, bpm: 132, caption: 'Upbeat and bars 1–3 (verse)' }),
        tr('c5/h b4/q r/8 e4/8 | [e4/8 e4/8 a4/8 a4/8] b4/q [c5/8 d5/8] | e5/q c5/q a4/q r/8 b4/8 | c5/q [c5/8 c5/8] b4/q [a4/8 f4/8] |', { key: 'A', play: true, bpm: 132, caption: 'Bars 4–7' }),
        tr('e4/q( a4/h f4/q) | e4/hd r/q || e4/q_f a4/q b4/q [c5/8 b4/8] | a4/q e4/q e4/h |', { key: 'A', play: true, bpm: 132, caption: 'Bars 8–9, then the chorus, bars 10–11' }),
        tr('e4/q a4/q b4/q [c5/8 d5/8] | c5/h a4/q r/8 e4/8 | [e4/8 e4/8 a4/8 a4/8] b4/q [c5/8 d5/8] | e5/q c5/q a4/q r/8 b4/8 |', { key: 'A', play: true, bpm: 132, caption: 'Bars 12–15' }),
        tr('c5/q [c5/8 c5/8] b4/q [a4/8 f4/8] | e4/q( a4/h f4/q) | e4/hd r/q |]', { key: 'A', play: true, bpm: 132, caption: 'Bars 16–18' })
      ], qs: [
        q('7.1', 'How many sections does this song have?', null, ['Two: a verse and a chorus', 'Three: A B A', 'One long section'], 'The verse runs to bar 9, then the <b>chorus</b> starts in bar 10 (marked <i>f</i>).'),
        q('7.2', 'In which key is this song?', null, ['A major', 'F♯ minor', 'E major'], 'Three sharps is A major or F♯ minor. There is no E♯ (the raised 7th of F♯ minor), so it is <b>A major</b>.'),
        q('7.3', 'What does <i>Vivo</i> mean?', null, ['Lively', 'Slowly', 'Getting gradually faster'], '<i>Vivo</i> means <b>lively</b>.'),
        q('7.4', 'In which bars is there syncopation?', null, ['Bars 8 and 17', 'Bars 1 and 10', 'Bars 5 and 14'], 'In bars 8 and 17 a <b>minim starts on beat 2</b>, so the stress falls off the beat: syncopation.'),
        q('7.5', 'Which chord would fit the B on the 3rd beat of bar 4?', null, ['E major (V)', 'A major (I)', 'D major (IV)'], 'B belongs to the <b>E major</b> chord (E G♯ B), which is chord V in A major.'),
        q('7.6', 'How do the dynamics of the chorus compare with the verse?', null, ['Louder: f instead of mf', 'Quieter: p instead of mf', 'The same'], '<i>mf</i> = moderately loud, <i>f</i> = loud.'),
        q('7.7', 'The last beat of bar 17 (F♯) can be harmonised with chord IV, and the last note with chord I. In A major, chord IV is:', null, ['D major (D F♯ A)', 'E major (E G♯ B)', 'B minor (B D F♯)'], 'Count up 4 notes from A: A B C♯ <b>D</b>. Chord IV is D F♯ A.'),
        q('7.8', 'Chords IV → I at the end make a:', null, ['Plagal cadence', 'Perfect cadence', 'Imperfect cadence'], E.plagal),
        q('7.9', 'Name the interval between the first two notes of bar 1 (E up to A).', null, ['Perfect 4th', 'Perfect 5th', 'Major 3rd'], 'E F♯ G♯ A: 4 letter names, a <b>perfect 4th</b>. The song uses this leap many times.'),
        q('7.10', 'On which degree of the scale does the tune finish?', null, ['The 5th (dominant, E)', 'The 1st (tonic, A)', 'The 4th (subdominant, D)'], 'The tune ends on <b>E</b>, the 5th note of A major, while the harmony would end on chord I.')
      ]
    }]
  });

  // =========================== PRACTICE PAPER A ===========================
  P.push({
    id: 'practice-a', group: 'Practice papers (written for this site)', title: 'Practice paper A', paper: 'A',
    have: 'Sections 1 to 7',
    sections: [{
      id: 's1', title: 'Section 1', blurb: 'Tick the correct answer', qs: [
        q('1.1', 'Name this note in the alto clef:', al('c4/q |'), ['Middle C', 'A', 'E'], 'The <b>middle line</b> of the alto clef is middle C. That is why it is also called the C clef.'),
        q('1.2', 'How many quaver beats are there in a bar of this time signature?', rh('', { time: '5/8', width: 120 }), ['5', '8', '3'], '5/8 means <b>5 quavers</b> in a bar.'),
        q('1.3', 'How are the quavers in this bar of 7/8 grouped?', tr('[c5/8 c5/8] [c5/8 c5/8] [c5/8 c5/8 c5/8] |', { time: '7/8' }), ['2+2+3', '3+2+2', '2+3+2'], 'The beams show groups of <b>2, 2 and 3</b> quavers.'),
        q('1.4', '<i>Ma non troppo</i> means:', null, ['But not too much', 'Always', 'With brilliance'], '<i>ma</i> = but, <i>non troppo</i> = not too much.'),
        q('1.5', 'Which note is the enharmonic equivalent of E♯?', null, ['F', 'E', 'F♯'], 'E to F is a semitone, so <b>E♯</b> is the same key as <b>F</b>.'),
        q('1.6', 'Which <b>major</b> key has this key signature?', tr('', { key: 'A', width: 130 }), ['A major', 'E major', 'D major'], 'Three sharps (F♯ C♯ G♯) is <b>A major</b> (or its relative, F♯ minor).'),
        q('1.7', 'In a <b>melodic</b> minor scale going up, which degrees are raised?', null, ['6th and 7th', '7th only', '3rd and 6th'], E.melodic),
        q('1.8', 'This is the dominant 7th chord in D minor. Its chord symbol is:', bs('a2.c#3.e3.g3/w |', { key: 'Dm' }), ['A⁷', 'A', 'D⁷'], 'Built on A, the 5th note of D minor, with C♯ (the raised 7th) and an added 7th (G): <b>A⁷</b>.'),
        q('1.9', 'Name this interval:', tr('f4/q b4/q |'), ['Augmented 4th', 'Perfect 4th', 'Diminished 5th'], 'F to B is 4 letter names but 6 semitones: one more than a perfect 4th, so an <b>augmented 4th</b>.'),
        q('1.10', 'Name this interval:', bs('c3.e4/w |'), ['Compound major 3rd', 'Major 3rd', 'Major 6th'], 'C to E is a major 3rd, but here they are more than an octave apart: a <b>compound major 3rd</b> (a major 10th).')
      ]
    }, {
      id: 's2', title: 'Section 2', blurb: 'Scales', qs: [
        staffQ('2.1', 'Which is the scale of <b>A major</b> going down, in the alto clef, with a key signature?', null, [
          al('a4/q g4/q f4/q e4/q | d4/q c4/q b3/q a3/q |]', { key: 'A' }),
          al('a4/q g4/q f4/q e4/q | d4/q c4/q b3/q a3/q |]'),
          al('a4/q gn4/q f4/q e4/q | d4/q c4/q b3/q a3/q |]', { key: 'A' })],
          'A major has <b>F♯, C♯ and G♯</b>. The second option has no key signature (that is A natural minor); the third cancels the G♯.'),
        staffQ('2.2', 'Which is <b>F♯ melodic minor</b> going up?', null, [
          tr('f4/q g4/q a4/q b4/q | c5/q d#5/q e#5/q f5/q |]', { key: 'F#m' }),
          tr('f4/q g4/q a4/q b4/q | c5/q d5/q e#5/q f5/q |]', { key: 'F#m' }),
          tr('f4/q g4/q a4/q b4/q | c5/q d5/q e5/q f5/q |]', { key: 'F#m' })],
          E.melodic + ' Going up, D becomes <b>D♯</b> and E becomes <b>E♯</b>. The other two are harmonic and natural minor.')
      ]
    }, {
      id: 's3', title: 'Section 3', blurb: 'Spot the mistakes', qs: [
        staffQ('3.1', 'This bar of 5/8 should be grouped <b>3+2</b>. Which is beamed correctly?', null, [
          tr('[c5/8 d5/8 e5/8] [f5/8 g5/8] |', { time: '5/8' }),
          tr('[c5/8 d5/8] [e5/8 f5/8 g5/8] |', { time: '5/8' }),
          tr('[c5/8 d5/8 e5/8 f5/8] g5/8 |', { time: '5/8' })],
          'Beam the quavers in a group of <b>3</b>, then a group of <b>2</b>. The second option is 2+3.'),
        staffQ('3.2', 'Which bar has the <b>right</b> number of beats for 3/4?', null, [
          tr('c5/qd d5/8 e5/q |', { time: '3/4' }),
          tr('c5/h d5/h |', { time: '3/4' }),
          tr('c5/hd d5/q |', { time: '3/4' })],
          'A dotted crotchet (1½) + quaver (½) + crotchet (1) = <b>3 beats</b>. The others add up to 4.')
      ]
    }, {
      id: 's4', title: 'Section 4', blurb: 'Transposition', qs: [
        staffQ('4.1', 'Which shows this tune <b>transposed down a perfect 5th</b>, with the new key signature?', tr('d5/q f5/q a5/h | g5/q e5/q d5/h |]', { key: 'D', time: '4/4', play: true }), [
          tr('g4/q b4/q d5/h | c5/q a4/q g4/h |]', { key: 'G', time: '4/4' }),
          tr('a4/q c5/q e5/h | d5/q b4/q a4/h |]', { key: 'A', time: '4/4' }),
          tr('g4/q b4/q d5/h | c5/q b4/q g4/h |]', { key: 'G', time: '4/4' })],
          'D major down a perfect 5th is <b>G major</b> (one sharp). D→G, F♯→B, A→D. The second option is down a 4th; the third has a wrong note in bar 2.'),
        staffQ('4.2', 'A double bass <b>sounds an octave lower</b> than written. To get these sounds, what does the player read?', bs('g2/q b2/q d3/h |', { key: 'G', play: true }), [
          bs('g3/q b3/q d4/h |', { key: 'G' }),
          bs('g2/q b2/q d3/h |', { key: 'G' }),
          bs('d3/q f3/q a3/h |', { key: 'G' })],
          'Double bass parts are written <b>an octave higher</b> than they sound, to avoid lots of leger lines.')
      ]
    }, {
      id: 's5', title: 'Section 5', blurb: 'Chords', qs: [
        q('5.1', 'Which is chord <b>V</b> in <b>A major</b>, in root position with the root doubled?', null, [
          gr({ key: 'A', treble: ['g4/w', 'e4/w'], bass: ['b3/w', 'e3/w'] }),
          gr({ key: 'A', treble: ['b4/w', 'e4/w'], bass: ['b3/w', 'e3/w'] }),
          gr({ key: 'A', treble: ['g4/w', 'e4/w'], bass: ['b3/w', 'g2/w'] })],
          'Chord V in A major is <b>E G♯ B</b>. ' + E.satb + ' The second option has no 3rd (G♯); the third has G♯ in the bass.'),
        q('5.2', 'In C minor, which notes make chord <b>iv</b>?', null, ['F A♭ C', 'F A C', 'G B♮ D'], 'Count up 4 from C: C D E♭ <b>F</b>. With the key signature, chord iv is <b>F A♭ C</b> (a minor chord). G B♮ D is chord V.')
      ]
    }, {
      id: 's6', title: 'Section 6', blurb: 'Bass line', qs: [
        staffQ('6.1', 'Which bass line, using the roots of chords I, IV and V, fits this tune in F major?', tr('a4/h c5/h | b4/h d5/h | c5/h e4/h | f4/w |]', { key: 'F', time: '4/4', play: true }), [
          bs('f3/w | b2/w | c3/w | f3/w |]', { key: 'F', time: '4/4' }),
          bs('f3/w | c3/w | b2/w | f3/w |]', { key: 'F', time: '4/4' }),
          bs('f3/w | b2/w | c3/w | c3/w |]', { key: 'F', time: '4/4' })],
          'Bar 1: A and C belong to F (I). Bar 2: B♭ and D belong to B♭ (IV). Bar 3: C and E belong to C (V). End on <b>F (I)</b> for a perfect cadence.'),
        q('6.2', 'A note that moves by step between two chord notes, on a weak part of the beat, is:', null, ['An unaccented passing note', 'An accented chord note', 'An enharmonic note'], E.passing)
      ]
    }, {
      id: 's7', title: 'Section 7', blurb: 'Look at this piece (Little Waltz)', piece: [
        tr('g4/q_p c5/q e5/q | d5/h bn4/q | c5/q e5/q g5/q | f5/h r/q ||', { key: 'Cm', time: '3/4', tempo: 'Andante con moto', play: true, bpm: 100, caption: 'Bars 1–4' }),
        tr('a5/q( g5/q f5/q) | e5/q( d5/q c5/q) | d5/h bn4/q | c5/hd |]', { key: 'Cm', play: true, bpm: 100, caption: 'Bars 5–8' })
      ], qs: [
        q('7.1', 'In which key is this piece?', null, ['C minor', 'E♭ major', 'G minor'], 'Three flats is E♭ major or C minor. The <b>B♮</b> (raised 7th) and the ending on C show <b>C minor</b>.'),
        q('7.2', 'The B♮ in bars 2 and 7 is:', null, ['The raised 7th (leading note)', 'The raised 6th', 'The tonic'], 'In C minor the 7th note B♭ is raised to <b>B♮</b>, the leading note.'),
        q('7.3', 'Name the interval between notes 2 and 3 of bar 1 (C up to E♭).', null, ['Minor 3rd', 'Major 3rd', 'Perfect 4th'], 'C to E♭ is 3 letter names and 3 semitones: a <b>minor 3rd</b>.'),
        q('7.4', 'What happens in bars 5–6?', null, ['A descending sequence', 'An exact repeat of bars 1–2', 'A chromatic scale'], 'Bar 5 (A♭ G F) is repeated a 4th lower in bar 6 (E♭ D C): a <b>sequence</b>.'),
        q('7.5', 'Bar 7 suggests chord V and bar 8 chord i. This cadence is:', null, ['Perfect (V–i)', 'Plagal (iv–i)', 'Imperfect (ends on V)'], 'V → i is a <b>perfect cadence</b>.'),
        q('7.6', 'What does <i>con moto</i> mean?', null, ['With movement', 'With brilliance', 'Heavily'], '<i>con moto</i> = with movement. <i>Con brio</i> = with vigour, <i>pesante</i> = heavily.'),
        q('7.7', 'How is this piece built?', null, ['Two four-bar phrases', 'One long eight-bar phrase with no break', 'Four two-bar phrases'], 'Bar 4 ends with a rest and a double bar, so the piece falls into <b>two 4-bar phrases</b>.'),
        q('7.8', 'Which chord fits bar 2 (D and B♮)?', null, ['G major (V)', 'C minor (i)', 'F minor (iv)'], 'D and B♮ belong to <b>G B♮ D</b>, chord V in C minor.')
      ]
    }]
  });

  // =========================== PRACTICE PAPER B ===========================
  P.push({
    id: 'practice-b', group: 'Practice papers (written for this site)', title: 'Practice paper B', paper: 'B',
    have: 'Sections 1 to 7',
    sections: [{
      id: 's1', title: 'Section 1', blurb: 'Tick the correct answer', qs: [
        q('1.1', 'Name this note in the alto clef:', al('e4/q |'), ['E', 'G', 'D'], 'The alto clef lines from the bottom are <b>F A C E G</b>. This note is on the 4th line: <b>E</b>.'),
        q('1.2', 'What does <i>sf</i> (<i>sforzando</i>) mean?', null, ['A sudden strong accent', 'Fading away', 'Gradually slower'], '<i>sf</i> or <i>sfz</i> means a <b>sudden strong accent</b> on one note.'),
        q('1.3', 'Which time signature fits this bar?', tr('c5/h c5/q c5/q c5/q |'), ['5/4', '4/4', '6/8'], 'A minim + three crotchets = <b>5 crotchet beats</b>.'),
        q('1.4', 'Which note sounds the same as B♭?', null, ['A♯', 'A', 'C♭'], 'B♭ and <b>A♯</b> are the same black key.'),
        q('1.5', 'Which <b>minor</b> key has this key signature?', tr('', { key: 'Eb', width: 130 }), ['C minor', 'G minor', 'F minor'], 'Three flats is E♭ major or its relative minor, <b>C minor</b>.'),
        q('1.6', 'A chromatic scale moves:', null, ['In semitones', 'In tones', 'In thirds'], 'A <b>chromatic</b> scale uses every semitone, all 12 notes in the octave.'),
        q('1.7', 'Which chord symbol fits this chord?', tr('e4.g4.c5/w |'), ['C/E', 'C', 'Em'], 'C, E, G with <b>E in the bass</b>: a C major chord in first inversion, written <b>C/E</b>.'),
        q('1.8', 'Which instrument sounds <b>an octave lower</b> than written?', null, ['Double bass', 'Descant recorder', 'Flute'], 'Double bass (and guitar) sound an octave <b>lower</b> than written; the descant recorder sounds an octave <b>higher</b>.'),
        q('1.9', 'Name this interval:', tr('b4/q f5/q |'), ['Diminished 5th', 'Perfect 5th', 'Augmented 4th'], 'B to F is 5 letter names but only 6 semitones: one fewer than a perfect 5th, a <b>diminished 5th</b>.'),
        q('1.10', 'In G major, the dominant 7th chord (D⁷) is:', null, ['D F♯ A C', 'G B D F', 'D F A C'], 'Build a triad on D (the 5th note) and add the 7th above it: <b>D F♯ A C</b>.')
      ]
    }, {
      id: 's2', title: 'Section 2', blurb: 'Arpeggios and scales', qs: [
        staffQ('2.1', 'Which is the <b>E♭ major</b> arpeggio, going up and down?', null, [
          bs('e2/q g2/q b2/q e3/q | b2/q g2/q e2/h |]', { key: 'Eb', time: '4/4' }),
          bs('c3/q e3/q g3/q c4/q | g3/q e3/q c3/h |]', { key: 'Eb', time: '4/4' }),
          bs('e2/q g2/q b2/q d3/q | b2/q g2/q e2/h |]', { key: 'Eb', time: '4/4' })],
          'E♭ major arpeggio: <b>E♭ G B♭ E♭</b>. The second option is C minor (same key signature!), the third goes to D instead of E♭.'),
        staffQ('2.2', 'Which shows the first six notes of a <b>chromatic scale</b> starting on D?', null, [
          tr('d4/q d#4/q e4/q f4/q f#4/q g4/q |'),
          tr('d4/q e4/q f#4/q g4/q a4/q b4/q |'),
          tr('d4/q d#4/q e4/q f#4/q g4/q g#4/q |')],
          'A chromatic scale moves only by <b>semitones</b>: D D♯ E F F♯ G. The second option is a major scale; the third skips F.')
      ]
    }, {
      id: 's3', title: 'Section 3', blurb: 'Spot the mistakes', qs: [
        q('3.1', 'This should be the scale of A major. Which note is wrong?', tr('a4/q b4/q c5/q d5/q | e5/q f5/q gn5/q a5/q |]', { key: 'A' }), ['The 7th note (it should be G♯)', 'The 3rd note', 'The 6th note'], 'The key signature already gives G♯, but the natural sign cancels it. A major needs <b>G♯</b>.'),
        staffQ('3.2', 'This bar of 7/8 should be grouped <b>2+2+3</b>. Which is beamed correctly?', null, [
          tr('[e5/8 d5/8] [c5/8 d5/8] [e5/8 e5/8 e5/8] |', { time: '7/8' }),
          tr('[e5/8 d5/8 c5/8] [d5/8 e5/8] [e5/8 e5/8] |', { time: '7/8' }),
          tr('[e5/8 d5/8 c5/8 d5/8] [e5/8 e5/8 e5/8] |', { time: '7/8' })],
          'Two quavers, two quavers, then three: <b>2+2+3</b>.')
      ]
    }, {
      id: 's4', title: 'Section 4', blurb: 'Transposition', qs: [
        staffQ('4.1', 'A descant recorder <b>sounds an octave higher</b> than written. To get these sounds, what is written?', tr('c6/q a5/q f5/h |', { key: 'F', play: true }), [
          tr('c5/q a4/q f4/h |', { key: 'F' }),
          tr('c6/q a5/q f5/h |', { key: 'F' }),
          tr('f5/q d5/q b4/h |', { key: 'F' })],
          'The descant recorder sounds an octave higher, so its music is written <b>an octave lower</b> than it sounds.'),
        staffQ('4.2', 'Which shows this tune <b>transposed up a perfect 4th</b>, with the new key signature?', tr('a4/q c5/q e5/q | d5/hd |]', { key: 'A', time: '3/4', play: true }), [
          tr('d5/q f5/q a5/q | g5/hd |]', { key: 'D', time: '3/4' }),
          tr('d5/q f5/q a5/q | g5/hd |]', { time: '3/4' }),
          tr('d5/q f5/q a5/q | a5/hd |]', { key: 'D', time: '3/4' })],
          'A major up a perfect 4th is <b>D major</b> (two sharps). A→D, C♯→F♯, E→A, D→G. The second option has no key signature, so its F is not sharp.')
      ]
    }, {
      id: 's5', title: 'Section 5', blurb: 'Chords', qs: [
        q('5.1', 'In a 4-part (SATB) root-position chord, which note is usually doubled?', null, ['The root', 'The 3rd', 'The 5th'], E.satb),
        q('5.2', 'Which is chord <b>V</b> in <b>G major</b>, in root position with the root doubled?', null, [
          gr({ key: 'G', treble: ['d5/w', 'f4/w'], bass: ['a3/w', 'd3/w'] }),
          gr({ key: 'G', treble: ['d5/w', 'fn4/w'], bass: ['a3/w', 'd3/w'] }),
          gr({ key: 'G', treble: ['a5/w', 'f4/w'], bass: ['a3/w', 'd3/w'] })],
          'Chord V in G major is <b>D F♯ A</b>. ' + E.satb + ' The second cancels the F♯; the third has too big a gap between soprano and alto.')
      ]
    }, {
      id: 's6', title: 'Section 6', blurb: 'Passing notes', qs: [
        staffQ('6.1', 'Over a C major chord, which bar has an <b>unaccented passing note</b>?', null, [
          tr('c5/q [e5/8 d5/8] c5/h |', { time: '4/4' }),
          tr('c5/q e5/q g5/h |', { time: '4/4' }),
          tr('d5/q e5/q c5/h |', { time: '4/4' })],
          E.passing + ' Here D fills the gap between E and C on the second half of beat 2. In the third option the D is on the strong first beat (accented).')
      ]
    }, {
      id: 's7', title: 'Section 7', blurb: 'Look at this piece (Mountain Walk)', piece: [
        tr('d5/q_mf f5/q a5/q [g5/8 f5/8] e5/q | d5/h a4/hd | b4/q d5/q g5/q [f5/8 e5/8] d5/q | c5/h a4/hd ||', { key: 'D', time: '5/4', tempo: 'Maestoso', play: true, bpm: 96, caption: 'Bars 1–4' }),
        tr('d5/q_f f5/q a5/q b5/q a5/q | g5/q e5/q c5/q d5/h |]', { key: 'D', play: true, bpm: 96, caption: 'Bars 5–6' })
      ], qs: [
        q('7.1', 'In which key is this piece?', null, ['D major', 'B minor', 'A major'], 'Two sharps is D major or B minor. There is no A♯ and it ends on D, so <b>D major</b>.'),
        q('7.2', 'What does the time signature 5/4 mean?', null, ['5 crotchet beats in a bar', '5 quaver beats in a bar', '5 minim beats in a bar'], '<b>5</b> beats, each a <b>crotchet</b> (4).'),
        q('7.3', 'How are the beats grouped in bar 2?', null, ['2+3', '3+2', '2+2+1'], 'A minim (2 beats) then a dotted minim (3 beats): <b>2+3</b>.'),
        q('7.4', 'The F♯ quaver in bar 1 is:', null, ['An unaccented passing note', 'The root of the chord', 'A chromatic note'], 'It moves by step from G down to E on a weak half-beat. ' + E.passing),
        q('7.5', 'Bars 5–6 end with chord V then chord I. This cadence is:', null, ['Perfect', 'Plagal', 'Imperfect'], 'V → I is a <b>perfect cadence</b>.'),
        q('7.6', 'What does <i>Maestoso</i> mean?', null, ['Majestically', 'Playfully', 'Heavily'], '<i>Maestoso</i> = majestic. <i>Giocoso</i> = playful, <i>pesante</i> = heavy.'),
        q('7.7', 'Which is the highest note in the piece?', null, ['B in bar 5', 'A in bar 1', 'G in bar 3'], 'The <b>B</b> in bar 5 is the top of the tune.'),
        q('7.8', 'If a French horn in F played this tune, its part would be written:', null, ['A perfect 5th higher', 'An octave higher', 'A perfect 5th lower'], 'A horn in F sounds a perfect 5th <b>lower</b> than written, so its part is written <b>a perfect 5th higher</b>.')
      ]
    }]
  });

  global.PAPERS = P;
})(window);
