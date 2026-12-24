/* lessons.js - the lesson content. Written for young learners preparing for
   Trinity College London Grade 4 Theory of Music. Only the NEW Grade 4 topics are taught here
   (earlier grades are assumed, though the exam can still ask about them).

   Block types:
   say   - Ollie the owl speaks          p    - a paragraph (HTML allowed)
   staff - music (see notation.js)       grand - treble + bass staves together (SATB / piano)
   kb    - piano keyboard                tip  - "Top tip" box      fact - "Did you know?" box
   check - a quick question (skill id)   list - bullet list         table - rows of [left, right]
   explore - a keyboard you can play that shows each note on the stave
   html  - 'circle' draws the circle of 5ths with major and minor keys
*/
(function (global) {
  'use strict';

  const L = [];

  // 1 ---------------------------------------------------------------
  L.push({
    id: 'alto-clef', title: 'The Alto Clef', emoji: '🎻', color: '#f97316',
    blurb: 'A new clef: the C clef',
    skills: ['name-alto', 'find-alto', 'clef-same-pitch', 'alto-facts'],
    pages: [
      [
        { t: 'say', text: "Hoo-hoo! Welcome to <b>Grade 4</b>! 🎉 I'm Ollie. Our first adventure is a brand-new clef: the <b>alto clef</b>." },
        { t: 'p', html: 'The treble clef is the <b>G clef</b> (it curls round G) and the bass clef is the <b>F clef</b> (its dots sit either side of F). The alto clef is a <b>C clef</b>: its middle points to <b>Middle C</b>, on the <b>middle line</b>.' },
        { t: 'staff', spec: { clef: 'alto', notes: 'c4/w%@Middle~C', width: 220, play: true }, caption: 'Middle C sits on the middle line of the alto clef' },
        { t: 'p', html: 'Here is Middle C in bass, alto and treble clefs. Same sound, three different places:' },
        { t: 'table', rows: [[{ staff: { clef: 'bass', notes: 'c4/w', width: 120 } }, { staff: { clef: 'alto', notes: 'c4/w', width: 120 } }, { staff: { clef: 'treble', notes: 'c4/w', width: 120 } }]] }
      ],
      [
        { t: 'say', text: 'Learn the lines and spaces, then count from Middle C. 👣' },
        { t: 'staff', spec: { clef: 'alto', notes: 'f3/w@F a3/w@A c4/w%@C e4/w@E g4/w@G', width: 340, play: true }, caption: 'Lines: F, A, C, E, G' },
        { t: 'staff', spec: { clef: 'alto', notes: 'g3/w@G b3/w@B d4/w@D f4/w@F', width: 300, play: true }, caption: 'Spaces: G, B, D, F' },
        { t: 'tip', html: 'When you draw the alto clef, put its middle exactly on the <b>middle line</b>. There are other C clefs centred on different lines (like the tenor clef), so this matters!' },
        { t: 'explore', clef: 'alto', start: 'c3' },
        { t: 'check', skill: 'name-alto' }
      ],
      [
        { t: 'say', text: 'Why have another clef? Meet the <b>viola</b> 🎻, a little bigger than a violin.' },
        { t: 'p', html: 'The viola plays from low in the bass clef up into the treble clef. In the alto clef most of its notes fit <b>on the stave</b>, without lots of leger lines. Here are its open strings (C, G, D, A):' },
        { t: 'staff', spec: { clef: 'alto', notes: 'c3/w@C g3/w@G d4/w@D a4/w@A', width: 300, play: true } },
        { t: 'fact', html: 'Composers sometimes change clef in the middle of a piece, even in the middle of a bar, to avoid leger lines.' },
        { t: 'tip', html: 'Key signatures sit in different places in the alto clef. Look closely at where the sharps or flats are drawn!' },
        { t: 'staff', spec: { clef: 'alto', key: 'A', notes: '', width: 170 }, caption: 'A major (three sharps) in the alto clef' },
        { t: 'check', skill: 'clef-same-pitch' },
        { t: 'check', skill: 'find-alto' }
      ]
    ]
  });

  // 2 ---------------------------------------------------------------
  L.push({
    id: 'time-sigs4', title: '5/4, 5/8 and 7/8', emoji: '🥁', color: '#eab308',
    blurb: 'Three new time signatures',
    skills: ['time-meaning4', 'which-time4', 'time-facts4'],
    pages: [
      [
        { t: 'say', text: 'Time for some wonky rhythms! 🥁 Grade 4 adds three new time signatures with 5 or 7 beats.' },
        { t: 'table', rows: [
          [{ staff: { clef: 'none', time: '5/4', notes: '', width: 90 } }, '<b>5 crotchet</b> beats in each bar'],
          [{ staff: { clef: 'none', time: '5/8', notes: '', width: 90 } }, '<b>5 quaver</b> beats in each bar'],
          [{ staff: { clef: 'none', time: '7/8', notes: '', width: 90 } }, '<b>7 quaver</b> beats in each bar']
        ] },
        { t: 'p', html: 'Since the 1900s these time signatures have become more and more common. Composers such as Bartók, Holst and Stravinsky loved them.' }
      ],
      [
        { t: 'say', text: 'Five and seven can\'t be split evenly, so the beats are grouped into <b>uneven main beats</b>. Tap along!' },
        { t: 'staff', spec: { clef: 'none', time: '5/4', notes: 'b4/hd b4/h | b4/h b4/hd |', play: true, bpm: 120, width: 300 }, caption: '5/4: 3 + 2, or 2 + 3' },
        { t: 'staff', spec: { clef: 'none', time: '5/8', notes: 'b4/qd b4/q | b4/q b4/qd |', play: true, bpm: 200, width: 300 }, caption: '5/8: 3 + 2, or 2 + 3' },
        { t: 'staff', spec: { clef: 'none', time: '7/8', notes: 'b4/q b4/q b4/qd | b4/qd b4/q b4/q |', play: true, bpm: 220, width: 340 }, caption: '7/8: 2 + 2 + 3, or 3 + 2 + 2 (or 2 + 3 + 2)' },
        { t: 'check', skill: 'time-meaning4' }
      ],
      [
        { t: 'say', text: 'Detective time 🔍: add up the beats in each bar to find the time signature.' },
        { t: 'staff', spec: { clef: 'treble', time: '7/8', notes: '[a4/8 b4/8] [c5/8 d5/8] [e5/8 d5/8 c5/8] | [b4/8 c5/8] [d5/8 e5/8] f5/qd |]', play: true, bpm: 200 }, caption: '2 + 2 + 3 quavers = 7 quavers in a bar' },
        { t: 'fact', html: '<b>Mars</b>, from Holst\'s <i>The Planets</i>, stomps along in 5/4. 🪐' },
        { t: 'check', skill: 'which-time4' },
        { t: 'check', skill: 'time-facts4' }
      ]
    ]
  });

  // 3 ---------------------------------------------------------------
  L.push({
    id: 'grouping4', title: 'Grouping in 5 and 7', emoji: '🧩', color: '#22c55e',
    blurb: 'Beaming, rests and grouping numbers',
    skills: ['main-beats', 'add-rests4', 'grouping-pick', 'grouping-facts'],
    pages: [
      [
        { t: 'say', text: 'Notes and rests in 5 and 7 time are grouped to show the <b>main beats</b>.' },
        { t: 'p', html: 'Numbers above the music, like <b>(3, 2)</b>, tell players how the beats are grouped and beamed. In this 5/8 bar, three quavers then two:' },
        { t: 'staff', spec: { clef: 'treble', time: '5/8', notes: '[c5/8^3+2 d5/8 e5/8] [f5/8 g5/8] | [a5/8 g5/8 f5/8] e5/q |]', play: true, bpm: 200 } },
        { t: 'staff', spec: { clef: 'treble', time: '7/8', notes: '[f4/8^4+3 a4/8] [g4/8 a4/8] [b4/8 a4/8 g4/8] | [f4/8 a4/8] [g4/8 a4/8] b4/qd |]', play: true, bpm: 220 }, caption: '7/8 grouped (4, 3): really two crotchets and a dotted crotchet' },
        { t: 'check', skill: 'main-beats' }
      ],
      [
        { t: 'say', text: 'Rests follow the main beats too. 🤫' },
        { t: 'list', items: [
          'A <b>semibreve rest</b> means a whole bar of silence in <b>any</b> time signature, so in 7/8 it is worth 7 quavers.',
          'In (3, 2), a 3-quaver main beat of silence is a <b>dotted crotchet rest</b>; a 2-quaver main beat is a <b>crotchet rest</b>.',
          'Complete each main beat before you start the next one.'
        ] },
        { t: 'staff', spec: { clef: 'treble', time: '5/8', notes: 'r/w | c5/qd r/q | r/qd e5/q |]', width: 340 }, caption: '5/8: a whole bar rest, then rests that follow 3 + 2' },
        { t: 'check', skill: 'add-rests4' },
        { t: 'check', skill: 'grouping-pick' }
      ]
    ]
  });

  // 4 ---------------------------------------------------------------
  L.push({
    id: 'harmonic-rhythm', title: 'Harmonic Rhythm', emoji: '🎢', color: '#14b8a6',
    blurb: 'How fast the chords change',
    skills: ['harm-rhythm', 'harm-facts'],
    pages: [
      [
        { t: 'say', text: 'Under a tune there are chords. The <b>harmonic rhythm</b> is how fast, and how regularly, those chords change. 🎢' },
        { t: 'p', html: 'A <b>chord progression</b> (or harmony) is the order in which the chords move. The way it moves can change the whole mood of a piece.' },
        { t: 'grand', spec: { key: 'G', time: '4/4', treble: 'g4/q^G g4/q g4/q g4/q | a4/q^D a4/q a4/h | b4/q^G c5/q d5/q g4/q | f4/q^D g4/q a4/q d4/q |]', bass: 'g2/w@I | d3/w@V | g2/w@I | d3/w@V |]', play: true, bpm: 110 }, caption: 'Regular: one chord per bar' },
        { t: 'grand', spec: { key: 'D', time: '4/4', treble: 'd4/qd^D d4/8 d4/h | a4/qd a4/8 a4/h | a4/qd a4/8 b4/q a4/q | f4/q^A a4/h^D |]', bass: 'd3/w@I | d3/w@I | d3/w@I | a2/q@V d3/hd@I |]', play: true, bpm: 100 }, caption: 'Static: the same chord for three bars, building tension' }
      ],
      [
        { t: 'say', text: 'Sometimes the chords change at different speeds: that is <b>irregular</b> harmonic rhythm.' },
        { t: 'grand', spec: { key: 'C', time: '4/4', treble: 'c5/q^C c5/q c5/q d5/q^G | e5/h^C d5/h^G | c5/q^C e5/q d5/q^G d5/q | c5/w^C |]', bass: 'c3/hd@I g2/q@V | c3/h@I g2/h@V | c3/h@I g2/h@V | c3/w@I |]', play: true, bpm: 110 }, caption: 'Irregular to start with: 3 beats, then 1, then 2 + 2' },
        { t: 'tip', html: 'Count the chord symbols (or Roman numerals) in each bar. Same number every bar = <b>regular</b>. Changing = <b>irregular</b>. No change for a while = <b>static</b>.' },
        { t: 'fact', html: 'Composers hardly ever write lots of low root-position chords spaced closely. They sound heavy, and can make parallel 5ths.' },
        { t: 'check', skill: 'harm-rhythm' },
        { t: 'check', skill: 'harm-facts' }
      ]
    ]
  });

  // 5 ---------------------------------------------------------------
  L.push({
    id: 'word-setting', title: 'Setting Words to Music', emoji: '🎤', color: '#06b6d4',
    blurb: 'Stressed syllables on strong beats',
    skills: ['word-stress', 'word-rhythm', 'word-facts'],
    pages: [
      [
        { t: 'say', text: 'Songwriters have set words to music for thousands of years. The big rule: <b>important words and syllables land on strong beats</b>. 🎤' },
        { t: 'p', html: 'A <b>syllable</b> is part of a word: “mu-sic” has two syllables. Hyphens under the notes show which syllable goes on which note.' },
        { t: 'staff', spec: { clef: 'treble', key: 'F', time: '4/4', notes: 'c5/q@Light a4/q@the c5/q@lamps a4/q@a- | d5/q@long c5/q@the a4/h@lane |]', play: true, bpm: 100 }, caption: '“LIGHT the LAMPS a-LONG the LANE”: the stressed syllables are on beats 1 and 3' },
        { t: 'check', skill: 'word-stress' }
      ],
      [
        { t: 'say', text: 'If the first word is not important, start with an <b>anacrusis</b> (upbeat).' },
        { t: 'staff', spec: { clef: 'treble', key: 'G', time: '3/4', notes: 'd4/q@The | g4/h@win- a4/q@ter | b4/h@wind g4/q@is | a4/h@blow- f4/q@ing | g4/hd@cold |]', play: true, bpm: 110 }, caption: '“The” is an upbeat, so “WIN” lands on beat 1' },
        { t: 'list', items: [
          'Say the words aloud and <b>tap the beat</b>. Which syllables feel heavy?',
          'Put those syllables on the <b>first beat</b> of the bar (or the main beats).',
          'The same words can fit different time signatures, as long as the stresses fall on strong beats.',
          'In songs, quavers often have <b>separate tails</b> so each syllable is clear (modern music sometimes beams them anyway).'
        ] },
        { t: 'check', skill: 'word-rhythm' }
      ],
      [
        { t: 'say', text: 'Songs also have <b>form</b>: the way the sections fit together.' },
        { t: 'p', html: 'Composers sort their ideas into contrasting <b>sections</b>, each made of phrases. Sections are often shown by <b>repeat marks</b> (usually just after a perfect cadence), or in songs by labels such as <b>verse</b> and <b>chorus</b> (or <b>refrain</b>). For Grade 4 you need to say <b>how many sections</b> there are in a piece.' },
        { t: 'tip', html: 'Try to "hear" the music in your head as you read it, so you can feel where each section ends.' },
        { t: 'check', skill: 'word-facts' }
      ]
    ]
  });

  // 6 ---------------------------------------------------------------
  L.push({
    id: 'enharmonic', title: 'Enharmonic Equivalents', emoji: '🎭', color: '#3b82f6',
    blurb: 'Same sound, different name',
    skills: ['enharmonic-name', 'enharmonic-pair', 'enh-facts'],
    pages: [
      [
        { t: 'say', text: 'Look at these two notes. Play them on a piano. Do they sound different? 🤔' },
        { t: 'staff', spec: { clef: 'treble', notes: 'bb4/w@B♭ a#4/w@A♯', width: 220, play: true } },
        { t: 'p', html: 'They sound <b>exactly the same</b>, but are written differently. Notes like this are <b>enharmonically equivalent</b> (enharmonic equivalents).' },
        { t: 'kb', opts: { start: 'c4', whites: 8, labels: 'all', marks: { 'a#4': { color: '#86efac', text: 'A♯/B♭' }, 'f#4': { color: '#fde047', text: 'F♯/G♭' } } }, caption: 'Each black key has two names' }
      ],
      [
        { t: 'say', text: 'White keys can have enharmonic names too, where there is no black key between them.' },
        { t: 'table', rows: [['E♯', '= F'], ['F♭', '= E'], ['B♯', '= C'], ['C♭', '= B']] },
        { t: 'staff', spec: { clef: 'treble', notes: 'e#4/w@E♯ f4/w@F | cb5/w@C♭ b4/w@B', width: 320, play: true } },
        { t: 'tip', html: 'Use the piano keyboard picture to help you, and <b>always check the clef</b> first!' },
        { t: 'check', skill: 'enharmonic-name' },
        { t: 'check', skill: 'enharmonic-pair' }
      ]
    ]
  });

  // 7 ---------------------------------------------------------------
  L.push({
    id: 'chromatic', title: 'The Chromatic Scale', emoji: '🐛', color: '#6366f1',
    blurb: 'Every step a semitone',
    skills: ['chromatic-spot', 'chromatic-facts'],
    pages: [
      [
        { t: 'say', text: 'A <b>chromatic scale</b> creeps along in tiny <b>semitone</b> steps, like a caterpillar. 🐛' },
        { t: 'p', html: 'It is easy to find on the piano: play <b>every</b> note, white and black, from C to C (or B♭ to B♭, or any note to the same note).' },
        { t: 'staff', spec: { clef: 'treble', notes: '[e4/8 f4/8 f#4/8 g4/8] [g#4/8 a4/8 a#4/8 b4/8] [c5/8 c#5/8 d5/8 d#5/8] e5/q |]', play: true, bpm: 120, spacing: 28 }, caption: 'One way to write an E chromatic scale going up' },
        { t: 'staff', spec: { clef: 'treble', notes: '[e5/8 eb5/8 d5/8 db5/8] [c5/8 b4/8 bb4/8 a4/8] [ab4/8 g4/8 gb4/8 f4/8] e4/q |]', play: true, bpm: 120, spacing: 28 }, caption: '…and coming down, using flats' }
      ],
      [
        { t: 'say', text: 'Because notes can be named enharmonically, there is more than one correct way to write a chromatic scale.' },
        { t: 'p', html: 'A <b>chromatic passage</b> is part of a piece that moves up or down by semitones. Composers are often inconsistent when they write them, and some accidentals may already be in the key signature.' },
        { t: 'tip', html: 'For Grade 4 you do not need to write a chromatic scale, but you should <b>recognise</b> one (whole or part) and find chromatic passages in a piece. Check the clef and key signature when you look for semitones!' },
        { t: 'check', skill: 'chromatic-spot' },
        { t: 'check', skill: 'chromatic-facts' }
      ]
    ]
  });

  // 8 ---------------------------------------------------------------
  L.push({
    id: 'new-majors', title: 'A Major & E♭ Major', emoji: '🔑', color: '#8b5cf6',
    blurb: 'Two new major keys with 3 sharps or 3 flats',
    skills: ['keysig-major4', 'major-scale-spot4', 'arp-name4'],
    pages: [
      [
        { t: 'say', text: 'The new keys for Grade 4 are <b>A major</b> and <b>E♭ major</b>, and their relative minors <b>F♯ minor</b> and <b>C minor</b>. 🔑' },
        { t: 'staff', spec: { clef: 'treble', key: 'A', notes: 'a4/q b4/q c5/q d5/q e5/q f5/q g5/q a5/q', play: true, spacing: 30 }, caption: 'A major: three sharps (F♯, C♯, G♯)' },
        { t: 'staff', spec: { clef: 'bass', key: 'Eb', notes: 'e2/q f2/q g2/q a2/q b2/q c3/q d3/q e3/q', play: true, spacing: 30 }, caption: 'E♭ major: three flats (B♭, E♭, A♭)' },
        { t: 'tip', html: 'Every major scale has the same pattern: tone, tone, semitone, tone, tone, tone, semitone. The semitones are between notes <b>3–4</b> and <b>7–8</b>.' }
      ],
      [
        { t: 'say', text: 'Key signatures in all three clefs. Notice where the sharps and flats sit!' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', key: 'A', notes: '', width: 130 } }, { staff: { clef: 'alto', key: 'A', notes: '', width: 130 } }, { staff: { clef: 'bass', key: 'A', notes: '', width: 130 } }],
          [{ staff: { clef: 'treble', key: 'Eb', notes: '', width: 130 } }, { staff: { clef: 'alto', key: 'Eb', notes: '', width: 130 } }, { staff: { clef: 'bass', key: 'Eb', notes: '', width: 130 } }]
        ] },
        { t: 'p', html: 'Tonic triads and arpeggios work just like before: notes 1, 3, 5 (and 8).' },
        { t: 'staff', spec: { clef: 'treble', key: 'Eb', notes: 'e4.g4.b4/w@E♭~major e4/q g4/q b4/q e5/q', play: true, width: 300 } },
        { t: 'check', skill: 'keysig-major4' },
        { t: 'check', skill: 'major-scale-spot4' }
      ]
    ]
  });

  // 9 ---------------------------------------------------------------
  L.push({
    id: 'new-minors', title: 'F♯ Minor, C Minor & Melodic Minors', emoji: '🌙', color: '#a855f7',
    blurb: 'Natural, harmonic and melodic minor scales',
    skills: ['minor-keysig4', 'minor-form4', 'raised-notes4', 'melodic-facts'],
    pages: [
      [
        { t: 'say', text: 'Now the two new minor keys: <b>F♯ minor</b> (relative of A major) and <b>C minor</b> (relative of E♭ major). 🌙' },
        { t: 'p', html: 'Every minor key has three forms of scale:' },
        { t: 'list', items: [
          '<b>Natural minor</b> (the Aeolian mode): just the key signature.',
          '<b>Harmonic minor</b>: raise the <b>7th</b>, going up and coming down.',
          '<b>Melodic minor</b>: raise the <b>6th and 7th</b> going up; coming down it is the natural minor.'
        ] },
        { t: 'staff', spec: { clef: 'treble', key: 'F#m', notes: 'f4/q g4/q a4/q b4/q c5/q d5/q e5/q f5/q', play: true, spacing: 28 }, caption: 'F♯ natural minor' },
        { t: 'staff', spec: { clef: 'treble', key: 'F#m', notes: 'f4/q g4/q a4/q b4/q c5/q d5/q e#5/q! f5/q', play: true, spacing: 28 }, caption: 'F♯ harmonic minor: E♯ (the same key as F on a piano)' }
      ],
      [
        { t: 'say', text: 'The <b>melodic</b> minor smooths out the big gap between notes 6 and 7 by raising both of them on the way up.' },
        { t: 'staff', spec: { clef: 'bass', key: 'Cm', notes: 'c3/q d3/q e3/q f3/q g3/q an3/q! bn3/q! c4/q | b3/q a3/q g3/q f3/q e3/q d3/q c3/h |]', play: true, spacing: 26 }, caption: 'C melodic minor: A♮ and B♮ going up, B♭ and A♭ coming down' },
        { t: 'staff', spec: { clef: 'treble', key: 'Cm', notes: 'c4/q d4/q e4/q f4/q g4/q a4/q bn4/q! c5/q', play: true, spacing: 28 }, caption: 'C harmonic minor: only the 7th (B♮) is raised' },
        { t: 'tip', html: 'Melodic and natural minor scales sound the same coming down, so when you label a minor scale going down with no raised notes, either name is correct.' },
        { t: 'check', skill: 'minor-form4' },
        { t: 'check', skill: 'raised-notes4' },
        { t: 'check', skill: 'minor-keysig4' }
      ]
    ]
  });

  // 10 --------------------------------------------------------------
  L.push({
    id: 'circle4', title: 'The Circle of 5ths', emoji: '🗺️', color: '#ec4899',
    blurb: 'All the keys up to 3 sharps and 3 flats',
    skills: ['circle-facts4', 'relative4'],
    pages: [
      [
        { t: 'say', text: 'Here is the circle of 5ths from Grades 1 to 3, now with the <b>new Grade 4 keys</b> added. 🗺️' },
        { t: 'html', html: 'circle' },
        { t: 'list', items: [
          '<b>Clockwise</b>: up a perfect 5th, one more sharp (C → G → D → A).',
          '<b>Anticlockwise</b>: down a perfect 5th, one more flat (C → F → B♭ → E♭).',
          'Each major key shares its key signature with its <b>relative minor</b> (inside the circle).'
        ] },
        { t: 'fact', html: 'At the bottom of the circle some whole keys are enharmonically equivalent, such as F♯ major and G♭ major. You don\'t need these for your exam.' },
        { t: 'check', skill: 'circle-facts4' },
        { t: 'check', skill: 'relative4' }
      ]
    ]
  });

  // 11 --------------------------------------------------------------
  L.push({
    id: 'label-scales', title: 'Labelling Scales', emoji: '🏷️', color: '#f43f5e',
    blurb: 'Name the key, the form and the direction',
    skills: ['label-scale', 'degree-name4'],
    pages: [
      [
        { t: 'say', text: 'To label a scale fully, say three things: the <b>key</b>, the <b>type</b> (major, natural, harmonic or melodic minor) and the <b>direction</b>. 🏷️' },
        { t: 'staff', spec: { clef: 'bass', key: 'F#m', notes: '[f3/8 e3/16 d3/16] [c3/16 b2/16 a2/16 g2/16] | f2/h |]', play: true }, caption: 'F♯ natural or melodic minor going down' },
        { t: 'staff', spec: { clef: 'alto', notes: 'bb3/q c4/q d4/q eb4/q f4/q g4/q a4/q bb4/q', play: true, spacing: 28 }, caption: 'B♭ major going up (no key signature: read the accidentals)' },
        { t: 'tip', html: 'With no key signature, look at the <b>accidentals</b>. With a key signature, look for raised 6ths and 7ths to spot harmonic and melodic minors.' },
        { t: 'check', skill: 'label-scale' }
      ],
      [
        { t: 'say', text: 'Some scale degrees have special names. You know the tonic and dominant. Now meet the <b>subdominant</b>!' },
        { t: 'table', head: ['Degree', 'Name'], rows: [['1', 'Tonic (doh)'], ['4', '<b>Subdominant</b> (fa)'], ['5', 'Dominant (soh)']] },
        { t: 'check', skill: 'degree-name4' }
      ]
    ]
  });

  // 12 --------------------------------------------------------------
  L.push({
    id: 'inversions', title: 'Triads: Second Inversion & Labels', emoji: '⛄', color: '#0ea5e9',
    blurb: 'Root position, Ib and Ic, C/E and C/G',
    skills: ['inversion-id4', 'inv-label', 'triad-notes4', 'inv-facts'],
    pages: [
      [
        { t: 'say', text: 'A triad can be stacked three ways, like rearranging a snowman ⛄. The note at the <b>bottom</b> tells you which.' },
        { t: 'table', head: ['Root position', 'First inversion', 'Second inversion'], rows: [[
          { staff: { clef: 'treble', notes: 'c4.e4.g4/w@I', width: 110 } }, { staff: { clef: 'treble', notes: 'e4.g4.c5/w@Ib', width: 110 } }, { staff: { clef: 'treble', notes: 'g4.c5.e5/w@Ic', width: 110 } }
        ], ['Root at the bottom', '3rd at the bottom', '5th at the bottom']] },
        { t: 'p', html: 'In major keys: <b>I, Ib, Ic</b>. In minor keys use small letters: <b>i, ib, ic</b>.' },
        { t: 'check', skill: 'inversion-id4' }
      ],
      [
        { t: 'say', text: 'Chord symbols show an inversion with a <b>slash</b> and the bass note.' },
        { t: 'table', head: ['', 'Root', 'First inversion', 'Second inversion'], rows: [['C major', 'C', 'C/E', 'C/G'], ['A minor', 'Am', 'Am/C', 'Am/E'], ['A major', 'A', 'A/C♯', 'A/E']] },
        { t: 'staff', spec: { clef: 'treble', key: 'Am', notes: 'a4.c5.e5/w^Am@i c5.e5.a5/w^Am/C@ib e4.a4.c5/w^Am/E@ic', width: 330, play: true } },
        { t: 'fact', html: '<b>Figured bass</b> (used in a lot of 18th-century music) shows the same thing with numbers: 5/3 root position, 6/3 first inversion, 6/4 second inversion. You don\'t need it for your exam.' },
        { t: 'check', skill: 'inv-label' },
        { t: 'check', skill: 'triad-notes4' }
      ]
    ]
  });

  // 13 --------------------------------------------------------------
  L.push({
    id: 'arpeggios4', title: 'Arpeggios & Broken Chords', emoji: '🪁', color: '#10b981',
    blurb: 'Including triplet patterns',
    skills: ['arp-name4', 'broken-chord4', 'arp-facts4'],
    pages: [
      [
        { t: 'say', text: 'Arpeggios and broken chords now come in all the keys up to three sharps or flats. 🪁' },
        { t: 'staff', spec: { clef: 'treble', key: 'A', time: '4/4', notes: 'a4/q c5/q e5/q a5/q | a5/q e5/q c5/q a4/q |]', play: true }, caption: 'A major arpeggio, up and down' },
        { t: 'staff', spec: { clef: 'treble', key: 'Eb', time: '4/4', notes: '[e5/8t b4/8t g4/8t] [b4/8t g4/8t e4/8t] [g4/8t e4/8t b3/8t] [e4/8t b3/8t g3/8t] |]', play: true, spacing: 24 }, caption: 'A broken chord in triplet quavers, using the E♭ major tonic triad (going down)' },
        { t: 'tip', html: 'A <b>triplet</b> fits 3 quavers into the time of 2. You don\'t need a bracket for three beamed triplet quavers, just the little 3.' },
        { t: 'check', skill: 'arp-name4' },
        { t: 'check', skill: 'broken-chord4' }
      ]
    ]
  });

  // 14 --------------------------------------------------------------
  L.push({
    id: 'key-detect4', title: 'Which Key Is It?', emoji: '🔍', color: '#d946ef',
    blurb: 'Working out the key of a piece',
    skills: ['key-of-tune4', 'key-detect-facts4'],
    pages: [
      [
        { t: 'say', text: 'Every key signature belongs to two keys: a major key and its relative minor. Here\'s how to decide. 🔍' },
        { t: 'list', items: [
          '1️⃣ Read the key signature: e.g. three flats = E♭ major or C minor.',
          '2️⃣ Look for the <b>raised 7th</b> of the minor key (B♮ in C minor, E♯ in F♯ minor).',
          '3️⃣ Look at the <b>last note</b> and the final chord.'
        ] },
        { t: 'staff', spec: { clef: 'treble', key: 'Cm', time: '4/4', notes: 'g4/q c5/q e5/q d5/q | c5/q a4/q bn4/q! c5/q |]', play: true }, caption: 'Three flats + B♮ + ending on C = C minor' },
        { t: 'check', skill: 'key-of-tune4' },
        { t: 'check', skill: 'key-detect-facts4' }
      ]
    ]
  });

  // 15 --------------------------------------------------------------
  L.push({
    id: 'subdominant', title: 'Subdominant Chords', emoji: '🏛️', color: '#0891b2',
    blurb: 'Chord IV (iv in minor keys)',
    skills: ['subdom-chord', 'subdom-label', 'chord-func'],
    pages: [
      [
        { t: 'say', text: 'You know the tonic (I) and dominant (V) chords. The third important chord is built on the 4th note: the <b>subdominant</b>. 🏛️' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4.e4.g4/w@I d4/q e4/q f4.a4.c5/w@IV g4.b4.d5/w@V a4/q b4/q c5.e5.g5/w@I', play: true, width: 430 }, caption: 'C major with triads on the 1st, 4th and 5th degrees' },
        { t: 'p', html: 'In a major key the subdominant chord is <b>major</b>, so it is written <b>IV</b>, or with a chord symbol (F in C major). The subdominant note is also called <b>fa</b>.' },
        { t: 'fact', html: 'I, IV and V are called the <b>primary chords</b>. Many songs use only these three chords!' },
        { t: 'check', skill: 'subdom-chord' }
      ],
      [
        { t: 'say', text: 'In minor keys the subdominant chord is usually <b>minor</b>: <b>iv</b>.' },
        { t: 'staff', spec: { clef: 'bass', notes: 'a2.c3.e3/w@i d3.f3.a3/w@iv e3.g#3.b3/w@V', play: true, width: 300 }, caption: 'A minor: i, iv (Dm), V (E, with the raised 7th G♯)' },
        { t: 'p', html: 'But if a composer uses the <b>melodic minor going up</b>, the 6th is raised (F♯ in A minor), so the chord becomes <b>major</b>: D, <b>IV</b>.' },
        { t: 'staff', spec: { clef: 'bass', notes: 'd3.f3.a3/w@iv~(Dm) d3.f#3.a3/w@IV~(D)', play: true, width: 260 } },
        { t: 'tip', html: 'Look at the bottom interval of the triad: a <b>major 3rd</b> = capital numeral; a <b>minor 3rd</b> = small numeral and an "m" in the chord symbol.' },
        { t: 'check', skill: 'subdom-label' },
        { t: 'check', skill: 'chord-func' }
      ]
    ]
  });

  // 16 --------------------------------------------------------------
  L.push({
    id: 'progressions', title: 'Chord Progressions', emoji: '🚂', color: '#7c3aed',
    blurb: 'Labelling I, IV and V in a row',
    skills: ['progression-label', 'chord-func', 'primary-facts'],
    pages: [
      [
        { t: 'say', text: 'Let\'s label some chord progressions with Roman numerals (below) and chord symbols (above). 🚂' },
        { t: 'staff', spec: { clef: 'alto', time: '3/4', notes: 'c4.e4.g4/hd^C@I | f3.a3.c4/hd^F@IV | g3.b3.d4/hd^G@V | c4.e4.g4/hd^C@I |]', play: true, bpm: 80 }, caption: 'C major: I – IV – V – I' },
        { t: 'staff', spec: { clef: 'bass', key: 'Bm', time: '2/4', notes: 'b2.d3.f3/h^Bm@i | e3.g3.b3/h^Em@iv | f3.a#3.c4/h^F♯@V | b2.d3.f3/h^Bm@i |]', play: true, bpm: 80 }, caption: 'B minor: i – iv – V – i (A♯ is the raised 7th)' },
        { t: 'tip', html: 'Find the <b>root</b> of each chord (stack it in 3rds if you need to), then count up from the tonic.' },
        { t: 'check', skill: 'progression-label' },
        { t: 'check', skill: 'primary-facts' }
      ]
    ]
  });

  // 17 --------------------------------------------------------------
  L.push({
    id: 'cadences', title: 'Plagal Cadences', emoji: '🙏', color: '#e11d48',
    blurb: 'The "Amen" cadence (and the perfect cadence)',
    skills: ['cadence-id', 'cadence-facts'],
    pages: [
      [
        { t: 'say', text: 'Cadences are like punctuation: they finish musical sentences. At Grade 3 you met the <b>perfect cadence</b> (V – I). Now meet the <b>plagal cadence</b>. 🙏' },
        { t: 'grand', spec: { key: 'C', time: '2/4', treble: ['a4/h | g4/h |]', 'f4/h | e4/h |]'], bass: ['c4/h | c4/h |]', 'f3/h@IV | c3/h@I |]'], play: true, bpm: 60 }, caption: 'Plagal cadence in C major: IV – I' },
        { t: 'grand', spec: { key: 'Am', time: '3/4', treble: ['a4/hd | a4/hd |]', 'f4/hd | e4/hd |]'], bass: ['d4/hd | c4/hd |]', 'd3/hd@iv | a2/hd@i |]'], play: true, bpm: 60 }, caption: 'Plagal cadence in A minor: iv – i' },
        { t: 'p', html: 'The plagal cadence is rarer than the perfect cadence, and sounds <b>calmer</b>. It is sometimes called the <b>Amen cadence</b> (or church cadence), because it is often sung to "A-men" at the end of hymns.' }
      ],
      [
        { t: 'say', text: 'To name a cadence, find the key, then label the last two chords.' },
        { t: 'list', items: [
          '<b>V – I</b> (or V – i, or V⁷ – I): <b>perfect cadence</b> (full close).',
          '<b>IV – I</b> (or iv – i): <b>plagal cadence</b>.'
        ] },
        { t: 'tip', html: 'Play these cadences (or ask your teacher to) so you can hear the difference.' },
        { t: 'check', skill: 'cadence-id' },
        { t: 'check', skill: 'cadence-facts' }
      ]
    ]
  });

  // 18 --------------------------------------------------------------
  L.push({
    id: 'dominant7', title: 'The Dominant 7th', emoji: '🧲', color: '#ea580c',
    blurb: 'V⁷: the magnetic chord',
    skills: ['dom7-notes', 'dom7-label', 'dom7-resolve', 'dom7-facts'],
    pages: [
      [
        { t: 'say', text: 'Take the dominant triad and add one more note, a <b>7th above the root</b>. That makes the <b>dominant 7th</b> chord. 🧲' },
        { t: 'staff', spec: { clef: 'treble', notes: 'g4.b4.d5/w^G@V g4.b4.d5.f5/w^G7@V7', play: true, width: 260 }, caption: 'In C major: V = G B D; V⁷ = G B D F' },
        { t: 'staff', spec: { clef: 'treble', notes: 'e4.g#4.b4/w^E@V e4.g#4.b4.d5/w^E7@V7', play: true, width: 260 }, caption: 'In A minor: V⁷ = E G♯ B D (remember the raised 7th!)' },
        { t: 'p', html: 'The little 7 goes just after the Roman numeral (<b>V⁷</b>) and after the chord symbol (<b>G⁷</b>). You might also see <b>Cdom⁷</b> for C⁷.' },
        { t: 'check', skill: 'dom7-notes' },
        { t: 'check', skill: 'dom7-label' }
      ],
      [
        { t: 'say', text: 'The dominant 7th feels as if it is magnetically attracted to the tonic chord. It isn\'t happy until it <b>resolves</b> there!' },
        { t: 'grand', spec: { key: 'C', treble: ['f5/w^G7 | e5/w^C |]', 'b4/w | c5/w |]'], bass: ['g3/w | g3/w |]', 'g2/w@V7 | c3/w@I |]'], play: true, bpm: 60 }, caption: 'V⁷ – I in C major: a perfect cadence' },
        { t: 'list', items: [
          'Inside a root-position V⁷ there is a <b>diminished 5th</b> (B – F in G⁷). That gives the chord its restless, insecure feel.',
          'The <b>leading note</b> (B) usually rises to the tonic (C).',
          'The <b>7th</b> (F) usually falls to the 3rd of the tonic chord (E).',
          'Composers sometimes leave out the 5th, but hardly ever the root or 3rd.'
        ] },
        { t: 'check', skill: 'dom7-resolve' },
        { t: 'check', skill: 'dom7-facts' }
      ]
    ]
  });

  // 19 --------------------------------------------------------------
  L.push({
    id: 'aug-dim', title: 'Augmented 4ths & Diminished 5ths', emoji: '📏', color: '#f59e0b',
    blurb: 'Bigger and smaller than perfect',
    skills: ['interval4', 'augdim-spot', 'augdim-facts'],
    pages: [
      [
        { t: 'say', text: 'You know that 4ths and 5ths above the tonic are <b>perfect</b>. Now we stretch and squash them! 📏' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', notes: 'c4.f4/w', width: 110 } }, 'Perfect 4th (5 semitones)', { staff: { clef: 'treble', notes: 'c4.f#4/w', width: 110 } }, '<b>Augmented 4th</b> (6 semitones)'],
          [{ staff: { clef: 'treble', notes: 'c4.g4/w', width: 110 } }, 'Perfect 5th (7 semitones)', { staff: { clef: 'treble', notes: 'c4.gb4/w', width: 110 } }, '<b>Diminished 5th</b> (6 semitones)']
        ] },
        { t: 'p', html: '<b>Augment</b> means make larger: an augmented 4th is one semitone bigger than a perfect 4th. <b>Diminish</b> means make smaller: a diminished 5th is one semitone smaller than a perfect 5th.' }
      ],
      [
        { t: 'say', text: 'C–F♯ and C–G♭ sound exactly the same on a piano, because F♯ and G♭ are enharmonic. So always <b>count the letter names</b> first!' },
        { t: 'list', items: [
          '1️⃣ Count up from the bottom note to get the number (C D E F = 4th; C D E F G = 5th).',
          '2️⃣ Imagine the bottom note is the tonic of a major key. If the top note is in that scale, a 4th or 5th is <b>perfect</b>.',
          '3️⃣ If not, is it one semitone <b>larger</b> (augmented) or <b>smaller</b> (diminished)?'
        ] },
        { t: 'fact', html: 'Augmented 4ths and diminished 5ths split an octave exactly in half. They are also called <b>tritones</b> (three whole tones).' },
        { t: 'check', skill: 'interval4' },
        { t: 'check', skill: 'augdim-spot' }
      ]
    ]
  });

  // 20 --------------------------------------------------------------
  L.push({
    id: 'compound', title: 'Compound Intervals & Parallels', emoji: '🪜', color: '#84cc16',
    blurb: 'Intervals bigger than an octave; parallel 5ths and octaves',
    skills: ['compound-name', 'parallel-spot', 'parallel-facts'],
    pages: [
      [
        { t: 'say', text: 'Intervals bigger than an octave are called <b>compound intervals</b>. 🪜' },
        { t: 'grand', spec: { treble: 'e4/w | g4/w |', bass: 'c3/w@compound~major~3rd | c3/w@compound~perfect~5th |', play: true, width: 260 } },
        { t: 'p', html: 'C up to the E an octave above the E you\'d normally use is an octave + a major 3rd: a <b>compound major 3rd</b>. You can also count all the letters and call it a <b>10th</b>. An octave + a perfect 5th is a <b>compound perfect 5th</b>, or a <b>12th</b>.' },
        { t: 'check', skill: 'compound-name' }
      ],
      [
        { t: 'say', text: 'When two parts move in the same direction, staying a perfect 5th (or an octave) apart, we get <b>parallel 5ths</b> or <b>parallel octaves</b>.' },
        { t: 'grand', spec: { treble: 'd5/h c5/h |', bass: 'g3/h f3/h |', play: true, width: 160 }, caption: 'Parallel 5ths ✗ (also called consecutive 5ths)' },
        { t: 'grand', spec: { treble: 'g4/h f4/h |', bass: 'g3/h f3/h |', play: true, width: 160 }, caption: 'Parallel octaves ✗' },
        { t: 'p', html: 'These sound weak, and will lose you marks when you write a bass line or SATB chords. A strong bass line often moves in <b>contrary motion</b> (the opposite direction) to the tune.' },
        { t: 'check', skill: 'parallel-spot' },
        { t: 'check', skill: 'parallel-facts' }
      ]
    ]
  });

  // 21 --------------------------------------------------------------
  L.push({
    id: 'satb', title: '4-Part Chords for SATB', emoji: '🎶', color: '#475569',
    blurb: 'Writing I, IV and V for four voices',
    skills: ['satb-pick', 'satb-root', 'satb-facts'],
    pages: [
      [
        { t: 'say', text: 'Time to write for a choir! <b>S</b>oprano, <b>A</b>lto, <b>T</b>enor and <b>B</b>ass. 🎶' },
        { t: 'list', items: [
          'Soprano and alto share the <b>treble</b> stave: soprano stems up, alto stems down.',
          'Tenor and bass share the <b>bass</b> stave: tenor stems up, bass stems down.',
          'Work out the triad from the Roman numeral, put the <b>root in the bass</b>, and <b>double the root</b>.'
        ] },
        { t: 'grand', spec: { key: 'Gm', treble: ['d5/w | c5/w | d5/w |', 'bb4/w | g4/w | a4/w |'], bass: ['g3/w | eb4/w | f#3/w |', 'g2/w@i | c3/w@iv | d3/w@V |'], play: true, bpm: 60, spacing: 60 }, caption: 'G minor: i, iv and V for SATB (V needs the raised 7th, F♯)' }
      ],
      [
        { t: 'say', text: 'A well-balanced chord spreads its notes <b>fairly evenly</b>, so every singer is comfortable.' },
        { t: 'list', items: [
          'Keep each voice within its range (see the Instruments lesson).',
          'Keep soprano–alto and alto–tenor within an <b>octave</b>. Bass–tenor can be wider.',
          'Don\'t bunch the tenor and bass too close together low down.',
          'In minor keys, remember the <b>raised 7th</b> in chord V.'
        ] },
        { t: 'tip', html: 'Play the chords you write on a keyboard, so you learn to imagine how they sound.' },
        { t: 'check', skill: 'satb-pick' },
        { t: 'check', skill: 'satb-root' }
      ]
    ]
  });

  // 22 --------------------------------------------------------------
  L.push({
    id: 'bass-line', title: 'Writing a Bass Line or a Tune', emoji: '🎸', color: '#0d9488',
    blurb: 'Roots, chord notes and contrary motion',
    skills: ['bass-root', 'tune-note', 'bass-facts'],
    pages: [
      [
        { t: 'say', text: 'In the exam you may add a <b>bass line</b> under a tune, or a <b>tune</b> above a bass line, using chords I, IV and V. 🎸' },
        { t: 'grand', spec: { key: 'Bb', time: '3/4', treble: 'f4/qd g4/8 a4/q | b4/q c5/q d5/q | c5/q d5/q e5/q | d5/hd |]', bass: 'b2/hd@I | e3/hd@IV | f3/hd@V | b2/hd@I |]', play: true, bpm: 90 }, caption: 'A bass line using the root of each chord (B♭ major: I IV V I)' },
        { t: 'list', items: [
          'Use the <b>root</b> of each chord shown by the Roman numerals or chord symbols.',
          'Try to move in <b>contrary motion</b> to the tune.',
          'Avoid <b>parallel 5ths and octaves</b> with the tune.'
        ] },
        { t: 'check', skill: 'bass-root' }
      ],
      [
        { t: 'say', text: 'Writing a tune above a bass line? Use <b>notes from the chord</b> on the strong beats, then add passing notes to join them up.' },
        { t: 'grand', spec: { key: 'Em', time: '6/8', treble: '[e4/8^Em g4/8 b4/8] e5/qd | [e4/8^Am a4/8 c5/8] e5/qd | [d#5/8^B b4/8 a4/8] f#4/qd | e4/hd^Em |]', bass: 'e3/hd | a2/hd | b2/hd | e3/hd |]', play: true, bpm: 140 }, caption: 'A tune made from the notes of Em, Am and B' },
        { t: 'tip', html: 'Check the <b>range</b> of the instrument or voice you are writing for, and finish on the tonic.' },
        { t: 'check', skill: 'tune-note' },
        { t: 'check', skill: 'bass-facts' }
      ]
    ]
  });

  // 23 --------------------------------------------------------------
  L.push({
    id: 'passing-notes', title: 'Unaccented Passing Notes', emoji: '🌉', color: '#334155',
    blurb: 'Notes that join the chord notes',
    skills: ['passing-spot', 'passing-facts'],
    pages: [
      [
        { t: 'say', text: 'Tunes are mostly made from the notes of the chords below them (<b>harmony notes</b>). <b>Unaccented passing notes</b> are little bridges 🌉 that join harmony notes by step.' },
        { t: 'staff', spec: { clef: 'treble', time: '2/4', notes: '[c4/8^C c4/8] [c4/16 d4/16! e4/8] | [f4/8! g4/8] g4/q |]', play: true }, caption: 'The red notes (D and F) are passing notes: they are not in the C chord, they move by step, and they are on weak parts of the beat' },
        { t: 'p', html: 'Passing notes are <b>never on strong beats</b> (that\'s why they are "unaccented"). They make a tune sound smoother.' },
        { t: 'check', skill: 'passing-spot' }
      ],
      [
        { t: 'say', text: 'In minor keys, passing notes often come from the <b>melodic</b> scale, so the line is smooth.' },
        { t: 'staff', spec: { clef: 'treble', time: '4/4', notes: '[a5/8^Am g5/16! f5/16!] e5/q [c5/16 d5/16! e5/8] [c5/8 b4/8] | a4/w |]', play: true, bpm: 90 }, caption: 'Coming down in A minor: G and F from the natural (melodic) minor' },
        { t: 'fact', html: '<b>Melody</b> is another word for tune. You will see it in your exam.' },
        { t: 'check', skill: 'passing-facts' }
      ]
    ]
  });

  // 24 --------------------------------------------------------------
  L.push({
    id: 'transpose4', title: 'Transposing by a 4th or 5th', emoji: '🚀', color: '#c026d3',
    blurb: 'Moving a tune into a new key',
    skills: ['transpose-key', 'transpose-note', 'transpose-pick', 'transpose-facts'],
    pages: [
      [
        { t: 'say', text: 'If a tune is too high or too low for a voice or instrument, we can <b>transpose</b> it into a comfortable register. 🚀' },
        { t: 'staff', spec: { clef: 'treble', key: 'F', time: '3/4', notes: 'f5/q f5/q e5/q | g5/h f5/q | e5/q d5/q c5/q | f5/hd |]', play: true }, caption: 'Easy for a soprano, too high for an alto…' },
        { t: 'staff', spec: { clef: 'treble', key: 'Bb', time: '3/4', notes: 'b4/q b4/q a4/q | c5/h b4/q | a4/q g4/q f4/q | b4/hd |]', play: true }, caption: '…so transpose it down a perfect 5th, into B♭ major' }
      ],
      [
        { t: 'say', text: 'Here is the method, step by step.' },
        { t: 'list', items: [
          '1️⃣ Find the <b>tonic</b> of the piece and its key signature.',
          '2️⃣ Move the tonic up or down a perfect 4th or 5th to find the <b>new tonic</b>.',
          '3️⃣ Write the <b>new key signature</b>.',
          '4️⃣ Write out the tune, keeping the same intervals between the notes (and the same rhythm).',
          '5️⃣ Check that the <b>last note</b> is a perfect 4th or 5th away from the original last note.'
        ] },
        { t: 'table', head: ['Interval', 'Letter names', 'Semitones'], rows: [['Perfect 4th', '4 (e.g. C → F)', '5'], ['Perfect 5th', '5 (e.g. C → G)', '7']] },
        { t: 'tip', html: 'Watch out for accidentals in the tune: a raised 7th in the old key becomes the raised 7th of the new key.' },
        { t: 'check', skill: 'transpose-key' },
        { t: 'check', skill: 'transpose-note' },
        { t: 'check', skill: 'transpose-pick' }
      ]
    ]
  });

  // 25 --------------------------------------------------------------
  L.push({
    id: 'instruments', title: 'Instruments & Voices', emoji: '🎺', color: '#b45309',
    blurb: 'Ranges, families and transposing instruments',
    skills: ['instr-family', 'instr-written', 'instr-sound', 'instr-range', 'instr-facts'],
    pages: [
      [
        { t: 'say', text: 'Let\'s meet the Grade 4 instruments and their families! 🎺' },
        { t: 'table', head: ['Family', 'Instruments'], rows: [
          ['🎻 String', 'Violin, viola, cello, double bass, classical guitar'],
          ['🪈 Woodwind', 'Flute, descant recorder, oboe, bassoon'],
          ['🎺 Brass', 'French horn in F']
        ] },
        { t: 'p', html: 'Here are written ranges for players of about Grade 5 (string instruments can go much higher):' },
        { t: 'table', rows: [
          ['Viola', { staff: { clef: 'alto', notes: 'c3/w e5/w', width: 130 } }, 'Double bass', { staff: { clef: 'bass', notes: 'e2/w a4/w', width: 130 } }],
          ['Oboe', { staff: { clef: 'treble', notes: 'bb3/w g5/w', width: 130 } }, 'Bassoon', { staff: { clef: 'bass', notes: 'bb1/w g4/w', width: 130 } }],
          ['Descant recorder', { staff: { clef: 'treble', notes: 'c4/w d6/w', width: 130 } }, 'French horn in F', { staff: { clef: 'treble', notes: 'bb3/w g5/w', width: 130 } }]
        ] }
      ],
      [
        { t: 'say', text: 'Some instruments are <b>transposing instruments</b>: their music is written at a different pitch from the sound, to avoid lots of leger lines.' },
        { t: 'table', head: ['Instrument', 'Music is written…', 'So it sounds…'], rows: [
          ['Double bass', 'an octave higher', 'an octave lower than written'],
          ['Classical guitar', 'an octave higher', 'an octave lower than written'],
          ['Descant recorder', 'an octave lower', 'an octave higher than written'],
          ['French horn in F', 'a perfect 5th higher', 'a perfect 5th lower than written']
        ] },
        { t: 'staff', spec: { clef: 'treble', notes: 'c5/w@written | f4/w@sounds', play: true, width: 230 }, caption: 'French horn in F: a written C sounds as the F a perfect 5th below' },
        { t: 'p', html: 'Voices (SATB) too: soprano and alto use the treble clef; tenor and bass the bass clef. Tenor music is sometimes written in the treble clef, an octave higher than it sounds.' },
        { t: 'check', skill: 'instr-sound' },
        { t: 'check', skill: 'instr-written' },
        { t: 'check', skill: 'instr-family' }
      ]
    ]
  });

  // 26 --------------------------------------------------------------
  L.push({
    id: 'words4', title: 'Grade 4 Words & Signs', emoji: '📢', color: '#4f46e5',
    blurb: 'New Italian words and symbols',
    skills: ['term4', 'phrase4', 'symbol4', 'same-meaning4'],
    pages: [
      [
        { t: 'say', text: 'New words to learn! 📢 First, two dynamic and articulation marks.' },
        { t: 'table', rows: [['<b><i>fp</i></b> (fortepiano)', 'loud, then immediately soft'], ['<b><i>sf</i></b> or <b><i>sfz</i></b> (sforzando)', 'with a heavy, sudden accent']] },
        { t: 'staff', spec: { clef: 'treble', notes: 'c5/h_fp e5/h | g5/q_sf e5/q c5/h |]', play: true, width: 300 } },
        { t: 'p', html: '<b>Expression marks</b>:' },
        { t: 'table', rows: [['<i>animato</i>', 'in an animated way'], ['<i>brio</i>', 'brilliantly (<i>con brio</i> = with brilliance)'], ['<i>giocoso</i>', 'playfully'], ['<i>largo</i>', 'slow and broad'], ['<i>maestoso</i>', 'majestically'], ['<i>pesante</i>', 'heavily']] },
        { t: 'check', skill: 'term4' }
      ],
      [
        { t: 'say', text: 'And the <b>tempo marks and other words</b>:' },
        { t: 'table', rows: [
          ['<i>accelerando</i> (<i>accel.</i>)', 'speed up'], ['<i>assai</i>', 'very'], ['<i>ben</i>', 'well (<i>ben marcato</i> = well accented)'], ['<i>con moto</i>', 'with movement'],
          ["<i>l'istesso</i>", 'the same'], ['<i>primo</i>', 'the first (<i>tempo primo</i> = at the first speed)'], ['<i>sempre</i>', 'always'], ['<i>senza</i>', 'without'],
          ['<i>simile</i> (<i>sim.</i>)', 'play in a similar way'], ['<i>subito</i>', 'suddenly'], ['<i>troppo</i>', 'too much (<i>ma non troppo</i> = but not too much)']
        ] },
        { t: 'check', skill: 'phrase4' }
      ],
      [
        { t: 'say', text: 'Different words, same meaning. You need to know these for Grade 4:' },
        { t: 'table', rows: [['alto clef', 'C clef'], ['C⁷ (chord symbol)', 'Cdom⁷'], ['chord progression', 'harmony'], ['parallel (5ths / octaves)', 'consecutive'], ['plagal cadence', 'Amen cadence, church cadence'], ['strong beat', 'stress, down-beat'], ['subdominant', 'fa'], ['tune', 'melody']] },
        { t: 'tip', html: 'You may use American names for note values in your exam (quarter note, eighth note…), but you don\'t have to.' },
        { t: 'check', skill: 'same-meaning4' },
        { t: 'check', skill: 'symbol4' }
      ]
    ]
  });

  // 27 --------------------------------------------------------------
  L.push({
    id: 'analysis', title: 'Music Detective', emoji: '🕵️', color: '#1e293b',
    blurb: 'Put it all together and analyse a piece',
    skills: ['analysis', 'analysis', 'analysis', 'key-of-tune4', 'interval4'],
    pages: [
      [
        { t: 'say', text: 'You know SO much now! Time to be a <b>Music Detective</b> 🕵️ and look closely at a whole Grade 4 piece.' },
        { t: 'staff', spec: { clef: 'treble', key: 'A', time: '5/8', tempo: 'Allegro giocoso', bpm: 150, notes: "[a4/8_mf^3+2 c5/8 e5/8] [d5/8 c5/8] | [b4/8 c5/8 d5/8] e5/q | [f5/8 e5/8 d5/8] [c5/8 b4/8] | a4/qd r/q | [a4/8_p( b4/8 c5/8] [d5/8 e5/8] | [f5/8 e5/8 d5/8] c5/q) | [d5/8@* b4/8 g4/8@*] [b4/8 d5/8] | a4/qdF r/q |]", play: true, spacing: 28 } },
        { t: 'list', items: [
          '🔑 <b>Key</b>: three sharps, no E♯ (that would mean F♯ minor), ends on A: <b>A major</b>.',
          '🥁 <b>Time</b>: 5/8, grouped 3 + 2 (see the numbers above bar 1).',
          '😄 <b>Tempo</b>: <i>Allegro giocoso</i> = fast and playful.',
          '🧱 <b>Form</b>: two sections of 4 bars (bar 4 ends on the tonic with a rest; bar 5 starts softly).',
          '📏 <b>Intervals</b>: D down to G♯ (marked *) is a <b>diminished 5th</b>: 5 letters, 6 semitones.',
          '🏷️ <b>Labels</b>: the final chord is <b>A</b>, Roman numeral <b>I</b>.'
        ] },
        { t: 'tip', html: 'In the exam, analysis questions can also ask about cadences, chord labels, passing notes, sequences, harmonic rhythm, voice types and instrument ranges.' },
        { t: 'check', skill: 'analysis' }
      ]
    ]
  });

  global.LESSONS = L;
})(window);
