/* ==========================================================================
 * Hammers & Harmony — the composers.
 *
 * window.PIANO_COMPOSERS, keyed by the `composerId` each piece in
 * data/pieces.js references. Fields:
 *
 *   name        display name
 *   born, died  years as strings
 *   nationality one word, shown in the metadata list
 *   wikipedia   curated URL (app.js falls back to a search link if null)
 *   blurb       one or two sentences, shown under "More by this composer"
 * ========================================================================== */

window.PIANO_COMPOSERS = {
  bach: {
    name: "Johann Sebastian Bach",
    born: "1685",
    died: "1750",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Johann_Sebastian_Bach",
    blurb: "Never saw a piano he liked — he tried Silbermann's early fortepianos and complained the treble was weak and the action heavy. The pieces of his that pianists play were written for harpsichord or clavichord, and the household albums he kept for his family are where most students first meet him.",
  },
  clementi: {
    name: "Muzio Clementi",
    born: "1752",
    died: "1832",
    nationality: "Italian-English",
    wikipedia: "https://en.wikipedia.org/wiki/Muzio_Clementi",
    blurb: "Composer, publisher, and piano manufacturer — the rare figure who wrote the music, printed it, and built the instrument it was played on. He was billed as \"the father of the pianoforte\" for writing idiomatically for the new instrument rather than treating it as a loud harpsichord.",
  },
  beethoven: {
    name: "Ludwig van Beethoven",
    born: "1770",
    died: "1827",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Ludwig_van_Beethoven",
    blurb: "His thirty-two sonatas track the piano's own development: the early ones fit a five-octave Viennese instrument, the late ones demand a range and a sustain that makers were still racing to deliver.",
  },
  burgmuller: {
    name: "Friedrich Burgmüller",
    born: "1806",
    died: "1874",
    nationality: "German-French",
    wikipedia: "https://en.wikipedia.org/wiki/Friedrich_Burgm%C3%BCller",
    blurb: "Settled in Paris and made a living from salon music and ballet, but is remembered almost entirely for the 25 Easy and Progressive Studies, Op. 100 — teaching pieces that give each study a title and a character instead of just a technical goal.",
  },
  brahms: {
    name: "Johannes Brahms",
    born: "1833",
    died: "1897",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Johannes_Brahms",
    blurb: "Wrote three large piano sonatas before he was twenty-one and then spent the rest of his life on smaller forms — waltzes, intermezzi, rhapsodies. He was a formidable pianist who premiered most of his own keyboard music.",
  },
  dussek: {
    name: "Jan Ladislav Dussek",
    born: "1760",
    died: "1812",
    nationality: "Czech",
    wikipedia: "https://en.wikipedia.org/wiki/Jan_Ladislav_Dussek",
    blurb: "A Bohemian pianist-composer who toured from Paris to London to St Petersburg and was among the first to print pedal markings in his scores. His easy sonatas were written for the amateur market."
  },
  scriabin: {
    name: "Alexander Scriabin",
    born: "1872",
    died: "1915",
    nationality: "Russian",
    wikipedia: "https://en.wikipedia.org/wiki/Alexander_Scriabin",
    blurb: "A Moscow pianist-composer whose early piano music grew from Chopin, then drifted toward ever stranger harmony. He wrote preludes in all twenty-four keys, and the short ones remain the most approachable way into his music.",
  },
  schubert: {
    name: "Franz Schubert",
    born: "1797",
    died: "1828",
    nationality: "Austrian",
    wikipedia: "https://en.wikipedia.org/wiki/Franz_Schubert",
    blurb: "Wrote more than six hundred songs, nine symphonies and a shelf of chamber and piano music before dying at thirty-one. His piano impromptus and Moments musicaux are among the first great character pieces of the Romantic repertoire.",
  },
};
