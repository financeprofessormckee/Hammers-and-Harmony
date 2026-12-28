"use strict";

// Checks the whole-piece player against hand-worked examples: when notes sound, seeking,
// speed and repeated passages. Run `node tests/playback-tests.cjs` from the repository root.
const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./load-app.cjs");

const { window, score, player } = loadApp();
const { FullPlayback, Playback, ScoreLayout } = window;

// One beat a second in 4/4, so a full bar lasts four seconds.
const HEAD = "X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:C\n";
const voices = (...parts) => HEAD + parts.map((music, i) => `V:${i + 1}\n${music}\n`).join("");

// Arrays made inside the app's window have a different Array type, so compare copies.
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const rounded = (values) => Array.from(values, (value) => Math.round(value * 1000) / 1000);

const barLines = (abc) => rounded(FullPlayback.barLines(score(abc)));
const starts = (abc) => rounded(Playback.noteStarts(score(abc)).map((note) => note.seconds));
const sounds = (abc) => FullPlayback.sequence(score(abc));

/* ---- Bar lines and note starts ------------------------------------------- */

test("bar lines fall every four seconds at one beat a second in 4/4", () => {
  same(barLines(HEAD + "C4|D4|E4|]"), [0, 4, 8]);
});

test("a pickup makes the first bar line come early", () => {
  same(barLines(HEAD + "C|D4|E4|]"), [0, 1, 5]);
});

test("a repeated bar has a bar line each time through", () => {
  same(barLines(HEAD + "|:C4|D4:|E4|]"), [0, 4, 8, 12, 16]);
});

test("a tempo change in one voice moves every voice's bar lines", () => {
  same(barLines(voices("C4|[Q:1/4=30]C4|C4|]", "E4|E4|E4|]")), [0, 4, 12]);
});

test("one voice out of step doesn't add bar lines of its own", () => {
  same(barLines(voices("C4|C4|C4|]", "E4|E4|E4|]", "G3|G4|G4|]")), [0, 4, 8]);
});

test("clicking a repeated note starts from its first time through", () => {
  same(starts(HEAD + "|:C2D2:|E4|]"), [0, 2, 8]);
});

test("clicking the far end of a tie starts there, though nothing new sounds", () => {
  const abc = HEAD + "C2D2-|D2E2|]";
  same(starts(abc), [0, 2, 4, 6]);
  const { notes } = sounds(abc);
  same(notes.map((note) => note.pitch), [60, 62, 64]);
  same(rounded(notes.map((note) => note.start)), [0, 2, 6]);
  assert.ok(notes[1].length > 3.5, "the tied D should be held across the bar line");
});

test("rests can't be clicked", () => {
  same(starts(HEAD + "C z D2|]"), [0, 2]);
});

test("ordinary triplets share their beats evenly", () => {
  same(starts(HEAD + "(3CDE F2|G4|]"), [0, 0.667, 1.333, 2, 4]);
});

/* ---- Tempo and voice alignment ------------------------------------------- */

test("the piece's tempo applies only when the score has none", () => {
  const untimed = "X:1\nM:4/4\nL:1/4\nK:C\nC4|D4|]";
  const seconds = (abc, piece) => FullPlayback.sequence(score(abc, piece)).duration;
  assert.equal(Math.round(seconds(untimed, { qpm: 120 })), 4);
  assert.equal(Math.round(seconds(HEAD + "C4|D4|]", { qpm: 120 })), 8);
});

test("voices wrapped at different bars are broken into the same systems", () => {
  const abc = HEAD + "V:1\nC4|D4|\nE4|F4|]\nV:2\nG4|\nA4|B4|c4|]\n";
  const systems = (name) => {
    const lines = ScoreLayout.alignSystems(abc).split("\n");
    const from = lines.indexOf(name) + 1, next = lines.findIndex((line, i) => i > from && /^V:/.test(line));
    return lines.slice(from, next < 0 ? undefined : next).map((line) => (line.match(/[A-Ga-g]4/g) || []).join(" "));
  };
  const first = systems("V:1"), second = systems("V:2");
  assert.equal(first.join(" "), "C4 D4 E4 F4");
  assert.equal(second.join(" "), "G4 A4 B4 c4");
  same(first.map((line) => line.length), second.map((line) => line.length));
});

test("a bar line inside a label or an inline field doesn't split the bar", () => {
  const abc = HEAD + 'V:1\n"a|b"C4|\n[I:x|y]D4|]\nV:2\nE4|F4|]\n';
  const aligned = ScoreLayout.alignSystems(abc);
  assert.notEqual(aligned, abc, "both voices have two bars, so they should be aligned");
  assert.ok(aligned.includes('"a|b"C4|') && aligned.includes("[I:x|y]D4|]"));
});

test("one voice, or voices with different bar counts, keep their line breaks", (t) => {
  const warned = t.mock.method(console, "warn", () => {});
  const single = HEAD + "C4|\nD4|]";
  assert.equal(ScoreLayout.alignSystems(single), single);
  assert.equal(warned.mock.callCount(), 0);
  const uneven = voices("C4|D4|]", "E4|]");
  assert.equal(ScoreLayout.alignSystems(uneven), uneven);
  assert.equal(warned.mock.callCount(), 1);
});

/* ---- Whole piece: seeking, speed and repeats ----------------------------- */

// Four bars, with lines at 0, 4, 8 and 12 seconds and the end at 16.
const FOUR_BARS = HEAD + "CDEF|GABc|cBAG|FEDC|]";
const marks = (p) => rounded([p.marks.start, p.marks.end]);

test("repeat marks move out to the bar lines around them", async () => {
  const { player: p } = player(FOUR_BARS);
  assert.equal(p.duration, 16);
  await p.seek(5.5 / 16); p.markStart();
  assert.equal(p.repeating, false, "one mark alone shouldn't repeat");
  await p.seek(9 / 16); p.markEnd();
  same(marks(p), [4, 12]);
  assert.equal(p.repeating, true);
});

test("a mark set on a bar line stays on it", async () => {
  const { player: p } = player(FOUR_BARS);
  await p.seek(4 / 16); p.markStart();
  await p.seek(8 / 16); p.markEnd();
  same(marks(p), [4, 8]);
});

test("an end mark needs a start before it", async () => {
  const { player: p } = player(FOUR_BARS);
  await p.seek(6 / 16); p.markEnd();
  same([p.marks.start, p.marks.end], [null, null]);
  p.markStart(); // bar 2, from 4 seconds
  await p.seek(2 / 16); p.markEnd();
  same([p.marks.start, p.marks.end], [4, null]);
});

test("a new start after the old end drops the old end", async () => {
  const { player: p } = player(FOUR_BARS);
  p.markStart(); await p.seek(3 / 16); p.markEnd();
  same(marks(p), [0, 4]);
  p.setMarks({ start: null, end: p.marks.end });
  await p.seek(9 / 16); p.markStart();
  same([p.marks.start, p.marks.end], [8, null]);
});

test("seeking outside a repeated passage goes to its start", async () => {
  const { player: p } = player(FOUR_BARS);
  p.setMarks({ start: 4, end: 12 });
  await p.seek(14 / 16);
  assert.equal(p.currentTime, 4);
  await p.seek(2 / 16);
  assert.equal(p.currentTime, 4);
  await p.seek(10 / 16);
  assert.equal(p.currentTime, 10);
  p.clearMarks(); await p.seek(14 / 16);
  assert.equal(p.currentTime, 14);
});

test("seeking stays within the piece", async () => {
  const { player: p } = player(FOUR_BARS);
  await p.seek(2); assert.equal(p.currentTime, 16);
  await p.seek(-1); assert.equal(p.currentTime, 0);
});

test("speed changes how fast the position moves, not where it is", async () => {
  const { player: p, audio } = player(FOUR_BARS);
  await p.playFrom(4);
  audio.currentTime = p.anchor + 2;
  assert.equal(p.currentTime, 6);
  await p.setWarp(50);
  assert.equal(p.currentTime, 6);
  audio.currentTime = p.anchor + 2;
  assert.equal(p.currentTime, 7);
  p.destroy();
});

test("speed is kept between 25 and 300 percent", async () => {
  const { player: p } = player(FOUR_BARS);
  for (const [asked, used] of [[10, 25], [1000, 300], ["", 100], ["80", 80]]) {
    await p.setWarp(asked);
    assert.equal(p.warp, used);
  }
});

test("notes are scheduled at their written times, stretched by the speed", async () => {
  const { player: p, audio } = player(FOUR_BARS);
  await p.setWarp(50);
  await p.playFrom(12);
  same(rounded(audio.started.filter((s) => s.offset === 0).map((s) => s.at - p.anchor)), [0, 2, 4, 6]);
  p.destroy();
});

test("a repeated passage starts again when it reaches the end mark", async () => {
  const { player: p, audio } = player(FOUR_BARS);
  p.setMarks({ start: 4, end: 8 });
  await p.playFrom(4);
  audio.currentTime = p.anchor + 3.9; p.tick();
  assert.equal(rounded([p.currentTime])[0], 7.9);
  audio.currentTime = p.anchor + 4; p.tick();
  assert.equal(p.currentTime, 4);
  p.destroy();
});

test("the highlight finds what is sounding at any position", () => {
  const { player: p } = player(FOUR_BARS);
  const pitches = (seconds) => p.events[p.eventAt(seconds)].performedVoices.flatMap((voice) => voice.pitches);
  same(pitches(0), [60]);
  same(pitches(5.2), [69]);
  assert.equal(p.events[p.eventAt(16)].type, "end");
});

/* ---- Tuplets, tempo changes and source notation --------------------------- */

test("voices stay together after a tuplet with one note", () => {
  same(starts(HEAD + "(3:2:1C3 D2|E4|]"), [0, 2, 4]);
});

test("voices stay together after a tuplet with uneven notes", () => {
  same(starts(HEAD + "(3C3D2E|F4|]"), [0, 2, 3.333, 4]);
});

test("a voice with triplets still follows another voice's tempo change", () => {
  const triplets = "(3C/C/C/ (3C/C/C/ (3C/C/C/ (3C/C/C/|";
  const abc = voices(triplets + triplets + "C4|C4|]", "E4|E4|[Q:1/4=30]E4|E4|]");
  // The slower tempo starts at 8 seconds, so both last bars start at 16.
  same(starts(abc).filter((seconds) => seconds >= 8), [8, 16, 8, 16]);
});

/* ---- The repertoire ------------------------------------------------------ */

test("the whole piece plays every note of every score on the piano", () => {
  window.PIANO_PIECES.forEach((piece) => [piece.abc, piece.abcFull].filter(Boolean).forEach((abc) => {
    // app.js adds this line to choose the piano; 0 is the acoustic grand.
    const tune = score(abc.replace(/(K:[^\n]*\n)/, "$1%%MIDI program 0\n"), piece);
    const { notes, duration } = FullPlayback.sequence(tune);
    const written = tune.setUpAudio({}).tracks.flat().filter((event) => event.cmd === "note" && event.duration > 0);
    assert.ok(notes.length > 0 && notes.length === written.length, `${piece.id}: ${notes.length} of ${written.length} notes`);
    assert.ok(notes.every((note) => note.volume >= 20), `${piece.id}: a note can't be heard`);
    assert.ok(notes.every((note) => note.instrument === 0 && note.length > 0 && note.start + note.length <= duration + 0.01), piece.id);
  }));
});
