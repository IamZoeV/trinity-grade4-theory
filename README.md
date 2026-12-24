# 🦉 Music Theory Quest: Grade 4

Fun, kid-friendly lessons and quizzes for the **new topics in the Trinity College London Grade 4 Theory of Music** written exam. Earlier topics are not repeated here (there are separate Grade 1 and Grade 2 sites), and progress is saved separately.

- 27 illustrated lessons: the alto (C) clef, 5/4, 5/8 and 7/8 and beat grouping, harmonic rhythm, setting words to music, enharmonic equivalents, chromatic scales, A and E♭ major, F♯ and C minor, melodic minor scales, the circle of 5ths, labelling scale degrees, second inversions and chord labels, arpeggios and broken chords (including triplets), finding the key, subdominant chords, chord progressions, plagal cadences, the dominant 7th, augmented 4ths and diminished 5ths, compound intervals and parallel 5ths and octaves, 4-part chords for SATB, writing a bass line or tune, unaccented passing notes, transposing by a 4th or 5th and for transposing instruments, instruments and voices, Grade 4 words and signs, and analysis
- Music notation drawn live as SVG (VexFlow), with 🔊 Listen buttons. Each note bounces and glows as it plays
- Quizzes with freshly generated questions every time. Answers are worked out by the code from the music itself
- Repetition built in: missed questions come back in the same quiz, and a spaced-repetition **Practice** mode brings skills back after 1, 3, 7 and 14 days
- Stars, points, daily streaks, badges and a mock exam
- **Papers**: the sample paper from the Trinity Grade 4 Theory Workbook (Sections 1, 2, 4, 5, 6 and 7) plus two original practice papers covering all 7 sections, each turned into a quiz you can do section by section or as a whole paper
- Progress is saved in the browser (localStorage key `grade4-theory-progress-v1`). No accounts, no server, no tracking

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `music-theory-quest-grade4`).
2. Upload **everything in this folder** (keep the folders `css/` and `js/`) to the repository's main branch. On github.com you can drag the files into "Add file → Upload files".
3. In the repository, go to **Settings → Pages**, set **Source** to "Deploy from a branch", choose `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

## Run it on your computer

Just double-click `index.html`. It works offline, with no build step.

## Files

```
index.html          the page
css/style.css       all the styles
js/music.js         music theory helpers (keys, scales, intervals) + the little piano sound (Web Audio)
js/notation.js      draws staves (treble, bass and alto), grand staves for 4-part chords, triplets, ties, phrase marks and the keyboard
js/questions.js     the question generators (one per skill) and the analysis pieces
js/lessons.js       the lesson text and examples
js/papers.js        the sample and practice papers, section by section (data only)
js/app.js           map, lessons, quizzes, practice, exam, badges, saving
js/vendor/vexflow.js  VexFlow 4.2.5 music engraving library (MIT licence, see VEXFLOW-LICENSE)
```

To add or change a lesson, edit `js/lessons.js`. To add a new kind of question, add a generator to `js/questions.js` and list its id in a lesson's `skills`.

_The sample paper is based on the one in the Trinity Grade 4 Theory Workbook, which is copyright Trinity College London. Keep it for your own practice: don't publish it on a public site without permission. The "Gypsy Rover" song in it is traditional._

_This is an independent practice tool. It is not made or endorsed by Trinity College London. Lesson text and pieces are original and written for young learners._
