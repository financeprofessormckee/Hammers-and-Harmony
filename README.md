# Hammers & Harmony

A piano explorer. The page picks one of 15 piano pieces at random and shows its opening
bars in engraved notation. You can hear the passage, with each note highlighted as it
sounds, then open the whole score, read about the piece, or follow its composer to another.

[Open Hammers & Harmony](https://financeprofessormckee.github.io/Hammers-and-Harmony/)

## Use it

- **▶ Hear it** (or <kbd>Space</kbd>) plays the opening bars.
- **🎹 Whole piece** shows the full score with play, seek and speed controls. The score
  scrolls to follow the music, and playback starts without preparing the whole piece first.
- Click or tap a note, in either view, to play from there.
- To repeat a passage in **Whole piece**, press **Set start** in its first bar and **Set end**
  in its last. The marks move out to the bar lines, and the passage repeats at any speed until
  you press **Clear repeat**, change pieces or go back to the opening bars.
- **🎲 Another piece** (or <kbd>N</kbd>) picks another at random.
- **📚 Browse** searches by title or composer and filters by form. <kbd>Esc</kbd> closes it.
- **More by this composer** opens a related piece, and **← Back** returns to the last one.
- Each piece has its own `?piece=` link, which you can copy from the address bar.

To run it from a copy of this repository, open `index.html` in a browser. Playback
downloads its instrument sounds, so it needs an internet connection. The app has no
accounts or tracking.

## Scores and rights

The scores come from the [Mutopia Project](https://www.mutopiaproject.org/), converted
from LilyPond to ABC notation. Each was compared bar by bar with the Mutopia source and
read against its published PDF. The page names the source file under every piece, and the
`source` and `sourceFull` fields in [`data/pieces.js`](data/pieces.js) record what was
checked and any marks left out.

11 of the 15 scores are in the public domain. The other 4 are adapted from
typesettings under Creative Commons licenses, and those adaptations keep the same license:

| Piece | Typesetter | License |
| --- | --- | --- |
| [Jan Ladislav Dussek, Sonatina in F, Op. 46 No. 2 - I. Allegro moderato](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1607) | Kris Van Bruwaene, © 2008 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Jan Ladislav Dussek, Sonatina in C, Op. 46 No. 1 - I. Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1605) | Kris Van Bruwaene, © 2009 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Alexander Scriabin, Prelude in E-flat minor, Op. 16 No. 4](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=762) | Philippe Hézaine, © 2007 | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |
| [Alexander Scriabin, Prelude in G-sharp minor, Op. 16 No. 2](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=760) | Philippe Hézaine, © 2007 | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |

Code written for the app is released under the [MIT License](LICENSE).

## Edit the repertoire

- [`data/composers.js`](data/composers.js) has one record per composer: name, dates,
  nationality, Wikipedia link and a short note.
- [`data/pieces.js`](data/pieces.js) has one record per piece, with its opening bars and
  whole score in ABC. The comment at the top of the file explains every field.

After changing either file, raise its `?v=` number in `index.html` so that browsers fetch
the new copy. The conversion tools that some records mention aren't part of this repository.

## Tests

Run these from the repository root. They use only Node.js built-ins.

- `node tests/score-tests.cjs` checks that every score loads and plays, that its voices line
  up, and that licensed scores carry their credit.
- `node tests/playback-tests.cjs` checks when notes sound, seeking, speed and repeated
  passages against hand-worked examples.
- `node tests/highlight-tests.cjs` checks that the notes lit, and the place a clicked note
  starts, match the sound.

## Bundled software

[abcjs](https://www.abcjs.net/) 6.4.4 draws the notation and plays it. It is MIT-licensed;
see [`vendor/abcjs.LICENSE`](vendor/abcjs.LICENSE). The sounds come from the
[FluidR3_GM soundfont](https://github.com/paulrosen/midi-js-soundfonts).

## Related apps

- [Pipe & Pedal](https://financeprofessormckee.github.io/Pipe-and-Pedal/): organ music
- [Quills & Quavers](https://financeprofessormckee.github.io/Quills-and-Quavers/): harpsichord music
- [Cantus & Chronicle](https://financeprofessormckee.github.io/Cantus-and-Chronicle/):
  Gregorian chant

## Found a wrong note?

[Open an issue](https://github.com/financeprofessormckee/Hammers-and-Harmony/issues) with the piece's
link, the bar, and what the score should say.
