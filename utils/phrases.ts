type Phrase = { words: string; time: number };
type Speaker = { name: string; phrases?: Phrase[] };
type Transcript = { pause?: number; speakers?: Speaker[] };

function flattenTranscript(transcript: Transcript) {
  const pause = transcript.pause || 0;
  const speakers = transcript.speakers || [];
  const maxLen = Math.max(...speakers.map(s => (s.phrases || []).length), 0);
  const flattened = [];
  let currentStart = 0;
  for (let i = 0; i < maxLen; i++) {
    for (let s = 0; s < speakers.length; s++) {
      const p = (speakers[s].phrases || [])[i];
      if (p) {
        flattened.push({
          speaker: speakers[s].name,
          words: p.words,
          duration: p.time,
          start: currentStart
        });
        currentStart += p.time + pause;
      }
    }
  }
  return flattened;
}

// Export both CommonJS and ES modules (makes it easy to test with Node and import in RN)
module.exports = { flattenTranscript };
export { flattenTranscript };
