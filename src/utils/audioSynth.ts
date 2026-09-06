/**
 * Synthesizes procedural musical tracks offline to WAV Data URLs.
 * Ensures zero dead links and reliable playback in any environment.
 */

// Simple WAV encoder for Float32Array stereo audio
function bufferToWave(abuffer: AudioBuffer): Blob {
  const numOfChan = abuffer.numberOfChannels;
  const length = abuffer.length * numOfChan * 2 + 44;
  const outBuffer = new ArrayBuffer(length);
  const view = new DataView(outBuffer);
  const channels: Float32Array[] = [];
  let sample: number = 0;
  let offset = 0;
  let pos = 0;

  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }

  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }

  // RIFF identifier
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  // fmt sub-chunk
  setUint32(0x20746d66); // "fmt "
  setUint32(16); // SubChunk1Size (16 for PCM)
  setUint16(1); // AudioFormat (1 for PCM)
  setUint16(numOfChan);
  setUint32(abuffer.sampleRate);
  setUint32(abuffer.sampleRate * 2 * numOfChan); // byte rate
  setUint16(numOfChan * 2); // block align
  setUint16(16); // bits per sample

  // data sub-chunk
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4); // SubChunk2Size

  for (let i = 0; i < abuffer.numberOfChannels; i++) {
    channels.push(abuffer.getChannelData(i));
  }

  while (offset < abuffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([outBuffer], { type: 'audio/wav' });
}

// Frequencies for musical notes (A4 = 440)
const NOTE_FREQS: Record<string, number> = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
};

export async function generateMusicalTrack(
  style: 'chill' | 'synthwave' | 'piano' | 'ambient' | 'funk',
  durationSec: number = 32
): Promise<string> {
  const sampleRate = 22050; // efficient sample rate for snappy generation
  const ctx = new OfflineAudioContext(2, sampleRate * durationSec, sampleRate);

  const tempo = style === 'synthwave' ? 120 : style === 'funk' ? 108 : 84;
  const beatDuration = 60 / tempo;
  const totalBeats = Math.floor(durationSec / beatDuration);

  // Reverb simulation
  const convolver = ctx.createConvolver();
  const revLength = sampleRate * 1.5;
  const revBuffer = ctx.createBuffer(2, revLength, sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = revBuffer.getChannelData(c);
    for (let i = 0; i < revLength; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLength, 2.5);
    }
  }
  convolver.buffer = revBuffer;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.55;
  masterGain.connect(ctx.destination);

  const revGain = ctx.createGain();
  revGain.gain.value = 0.25;
  convolver.connect(revGain);
  revGain.connect(masterGain);

  // Chord progression
  let chords: string[][];
  if (style === 'synthwave') {
    chords = [
      ['A3', 'C4', 'E4'],
      ['F3', 'A3', 'C4'],
      ['C3', 'E3', 'G3'],
      ['G3', 'B3', 'D4'],
    ];
  } else if (style === 'piano') {
    chords = [
      ['C4', 'E4', 'G4', 'B4'],
      ['A3', 'C4', 'E4', 'G4'],
      ['F3', 'A3', 'C4', 'E4'],
      ['G3', 'B3', 'D4', 'F4'],
    ];
  } else {
    chords = [
      ['D3', 'F3', 'A3', 'C4'],
      ['G3', 'B3', 'D4', 'F4'],
      ['C3', 'E3', 'G3', 'B3'],
      ['A3', 'C4', 'E4', 'G4'],
    ];
  }

  // Generate chords / pads
  for (let beat = 0; beat < totalBeats; beat += 4) {
    const chordIndex = Math.floor(beat / 4) % chords.length;
    const currentChord = chords[chordIndex];
    const startTime = beat * beatDuration;
    const noteDuration = beatDuration * 3.8;

    currentChord.forEach((note) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = style === 'synthwave' ? 'sawtooth' : style === 'piano' ? 'triangle' : 'sine';
      osc.frequency.value = NOTE_FREQS[note] || 261.63;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = style === 'synthwave' ? 1800 : 900;

      noteGain.gain.setValueAtTime(0.001, startTime);
      noteGain.gain.linearRampToValueAtTime(0.12, startTime + 0.15);
      noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(masterGain);
      noteGain.connect(convolver);

      osc.start(startTime);
      osc.stop(startTime + noteDuration);
    });
  }

  // Bass line
  for (let beat = 0; beat < totalBeats; beat++) {
    const chordIndex = Math.floor(beat / 4) % chords.length;
    const rootNote = chords[chordIndex][0];
    const startTime = beat * beatDuration;
    const rootFreq = (NOTE_FREQS[rootNote] || 130.81) / 2;

    const osc = ctx.createOscillator();
    const bGain = ctx.createGain();

    osc.type = style === 'synthwave' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(rootFreq, startTime);

    bGain.gain.setValueAtTime(0.2, startTime);
    bGain.gain.exponentialRampToValueAtTime(0.001, startTime + beatDuration * 0.85);

    osc.connect(bGain);
    bGain.connect(masterGain);

    osc.start(startTime);
    osc.stop(startTime + beatDuration);
  }

  // Percussion (kick and hi-hat)
  for (let beat = 0; beat < totalBeats; beat++) {
    const startTime = beat * beatDuration;

    // Kick on 1 and 3
    if (beat % 2 === 0) {
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.frequency.setValueAtTime(140, startTime);
      kickOsc.frequency.exponentialRampToValueAtTime(35, startTime + 0.15);

      kickGain.gain.setValueAtTime(0.4, startTime);
      kickGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

      kickOsc.connect(kickGain);
      kickGain.connect(masterGain);

      kickOsc.start(startTime);
      kickOsc.stop(startTime + 0.22);
    }

    // Hi-hat on offbeats
    const hatTime = startTime + beatDuration * 0.5;
    const hatBuffer = ctx.createBuffer(1, sampleRate * 0.05, sampleRate);
    const hatData = hatBuffer.getChannelData(0);
    for (let i = 0; i < hatData.length; i++) {
      hatData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / hatData.length, 3);
    }

    const hatSource = ctx.createBufferSource();
    hatSource.buffer = hatBuffer;
    const hatFilter = ctx.createBiquadFilter();
    hatFilter.type = 'highpass';
    hatFilter.frequency.value = 6000;

    const hatGain = ctx.createGain();
    hatGain.gain.value = 0.08;

    hatSource.connect(hatFilter);
    hatFilter.connect(hatGain);
    hatGain.connect(masterGain);

    hatSource.start(hatTime);
  }

  const renderedBuffer = await ctx.startRendering();
  const blob = bufferToWave(renderedBuffer);
  return URL.createObjectURL(blob);
}
