"use strict";

// When each printed note sounds, worked out from abcjs's own audio events.
window.Playback = (function () {
  function scoreNotes(tune) {
    const result = [];
    (tune.lines || []).forEach((line) => (line.staff || []).forEach((staff, si) =>
      (staff.voices || []).forEach((voice, vi) => voice.forEach((el) => {
        if (el.el_type === "note") result.push({ el, staff: si, voice: vi, key: si + ":" + vi });
      }))));
    return result;
  }

  // abcjs mistimes three kinds of tuplet when it builds the audio: one holding
  // a single note stretches every note after it, one with uneven notes ends
  // with the wrong length, and rounding can leave a voice a hair off the beat,
  // where it misses tempo changes. Give it each note's sounding length instead
  // of the tuplet, on a grid that adds up exactly, then restore the score.
  function exactTuplets(tune) {
    const GRID = 1 << 20;
    const sequence = tune.setUpAudio;
    tune.setUpAudio = function (options) {
      const saved = [], voices = new Map();
      try {
        scoreNotes(tune).forEach(({ el, key }) => {
          if (el.rest && el.rest.type === "spacer") return;
          const voice = voices.get(key) || { at: 0, scale: 1 };
          voices.set(key, voice);
          const { startTriplet, endTriplet, duration } = el;
          if (startTriplet) voice.scale = el.tripletMultiplier;
          const end = voice.at + duration * voice.scale;
          if (voice.scale !== 1) {
            saved.push([el, { startTriplet, endTriplet, duration }]);
            el.duration = (Math.round(end * GRID) - Math.round(voice.at * GRID)) / GRID;
            delete el.startTriplet;
            delete el.endTriplet;
          }
          voice.at = end;
          if (endTriplet) voice.scale = 1;
        });
        return sequence.call(this, options);
      } finally {
        saved.forEach(([el, values]) => Object.entries(values).forEach(([name, value]) => {
          if (value !== undefined) el[name] = value;
        }));
      }
    };
    return tune;
  }

  // abcjs takes a fixed step off the volume at each diminuendo, so one that starts
  // from p ends at or near 0, and the notes after it stay silent until the next
  // dynamic mark. Let nothing sound quieter than abcjs's own ppp.
  const QUIETEST = 20;
  function keepAudible(tune) {
    const sequence = tune.setUpAudio;
    tune.setUpAudio = function (options) {
      const audio = sequence.call(this, options);
      audio.tracks.forEach((track) => track.forEach((event) => {
        if (event.cmd === "note") event.volume = Math.max(QUIETEST, event.volume);
      }));
      return audio;
    };
    return tune;
  }

  // Call once on a rendered tune, before anything sequences it.
  function prepare(tune) {
    return tune && keepAudible(exactTuplets(tune));
  }

  // Sequencing annotates every printed note, including tied continuations and
  // each repeat occurrence. Highlight snapshots instead describe held sounds,
  // so they cannot tell us where an individual printed note starts.
  function noteStarts(tune) {
    const audio = tune.setUpAudio({});
    const meter = tune.getMeterFraction();
    const unit = tune.millisecondsPerMeasure(audio.tempo) / 1000 / (meter.num / meter.den);
    const attacks = new Map();
    audio.tracks.forEach((track) => track.forEach((n) => {
      if (n.cmd !== "note") return;
      const seconds = n.start * unit;
      attacks.set(n.startChar, Math.min(attacks.get(n.startChar) ?? Infinity, seconds));
    }));
    return scoreNotes(tune).filter(({ el }) => el.pitches && el.pitches.length)
      .map(({ el }) => {
        // Not currentTrackMilliseconds: abcjs works that out from the beat of the meter in
        // force, so it is wrong throughout 6/4 and after a change such as 4/4 to 3/2.
        const printed = Math.min(...[].concat(el.currentTrackWholeNotes)) * unit;
        // Grace notes belong to their main note's group; start the ornament too.
        const seconds = el.gracenotes
          ? Math.min(printed, attacks.get(el.startChar) ?? printed) : printed;
        return { el, seconds };
      }).filter(({ seconds }) => Number.isFinite(seconds));
  }
  return { prepare, noteStarts };
})();
