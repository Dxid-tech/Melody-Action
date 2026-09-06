import { EQUALIZER_FREQUENCIES } from '../data/equalizerPresets';

class AudioEngine {
  private audio: HTMLAudioElement;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private bassBoostFilter: BiquadFilterNode | null = null;
  private virtualizerDelay: DelayNode | null = null;
  private virtualizerGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;

  private isInitialized = false;
  private timeUpdateCallbacks: Set<(currentTime: number) => void> = new Set();
  private durationChangeCallbacks: Set<(duration: number) => void> = new Set();
  private endedCallbacks: Set<() => void> = new Set();
  private playStateCallbacks: Set<(isPlaying: boolean) => void> = new Set();

  constructor() {
    this.audio = new Audio();
    this.audio.crossOrigin = 'anonymous';
    this.audio.preload = 'auto';

    this.audio.addEventListener('timeupdate', () => {
      const cur = this.audio.currentTime;
      this.timeUpdateCallbacks.forEach((cb) => cb(cur));
    });

    this.audio.addEventListener('durationchange', () => {
      const dur = this.audio.duration;
      if (!isNaN(dur) && isFinite(dur)) {
        this.durationChangeCallbacks.forEach((cb) => cb(dur));
      }
    });

    this.audio.addEventListener('ended', () => {
      this.endedCallbacks.forEach((cb) => cb());
    });

    this.audio.addEventListener('play', () => {
      this.playStateCallbacks.forEach((cb) => cb(true));
    });

    this.audio.addEventListener('pause', () => {
      this.playStateCallbacks.forEach((cb) => cb(false));
    });
  }

  public initAudioContext() {
    if (this.isInitialized) return;

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();

      // Create Analyser
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      // Master Gain
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 1.0;

      // Connect media element source
      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);

      // Create 5-band Equalizer
      this.eqFilters = EQUALIZER_FREQUENCIES.map((freq, index) => {
        const filter = this.audioCtx!.createBiquadFilter();
        if (index === 0) {
          filter.type = 'lowshelf';
        } else if (index === EQUALIZER_FREQUENCIES.length - 1) {
          filter.type = 'highshelf';
        } else {
          filter.type = 'peaking';
          filter.Q.value = 1.4;
        }
        filter.frequency.value = freq;
        filter.gain.value = 0;
        return filter;
      });

      // Bass Boost Filter (LowShelf at 90Hz)
      this.bassBoostFilter = this.audioCtx.createBiquadFilter();
      this.bassBoostFilter.type = 'lowshelf';
      this.bassBoostFilter.frequency.value = 90;
      this.bassBoostFilter.gain.value = 0;

      // Virtualizer (Subtle stereophonic spatial delay)
      this.virtualizerDelay = this.audioCtx.createDelay();
      this.virtualizerDelay.delayTime.value = 0.025; // 25ms delay for Haas effect
      this.virtualizerGain = this.audioCtx.createGain();
      this.virtualizerGain.gain.value = 0;

      // Wire nodes in series:
      // source -> eq[0] -> eq[1] -> eq[2] -> eq[3] -> eq[4] -> bassBoost -> analyser -> masterGain -> destination
      let lastNode: AudioNode = this.sourceNode;
      for (const filter of this.eqFilters) {
        lastNode.connect(filter);
        lastNode = filter;
      }
      lastNode.connect(this.bassBoostFilter);
      lastNode = this.bassBoostFilter;

      // Connect to virtualizer in parallel
      lastNode.connect(this.virtualizerDelay);
      this.virtualizerDelay.connect(this.virtualizerGain);
      this.virtualizerGain.connect(this.masterGain);

      // Main path
      lastNode.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);

      this.isInitialized = true;
    } catch (err) {
      console.warn('AudioContext initialisation note:', err);
    }
  }

  public async loadAndPlay(url: string): Promise<void> {
    this.initAudioContext();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }

    if (this.audio.src !== url) {
      this.audio.src = url;
      this.audio.load();
    }

    try {
      await this.audio.play();
    } catch (err) {
      console.warn('Playback error or blocked by autoplay policy:', err);
    }
  }

  public async play(): Promise<void> {
    this.initAudioContext();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
    return this.audio.play();
  }

  public pause(): void {
    this.audio.pause();
  }

  public seek(seconds: number): void {
    if (!isNaN(seconds) && isFinite(seconds)) {
      this.audio.currentTime = Math.max(0, Math.min(seconds, this.audio.duration || seconds));
    }
  }

  public setVolume(volume: number): void {
    // 0 to 1
    const clamped = Math.max(0, Math.min(1, volume));
    this.audio.volume = clamped;
  }

  public getVolume(): number {
    return this.audio.volume;
  }

  public isPaused(): boolean {
    return this.audio.paused;
  }

  public getCurrentTime(): number {
    return this.audio.currentTime;
  }

  public getDuration(): number {
    return isNaN(this.audio.duration) ? 0 : this.audio.duration;
  }

  public applyEqualizer(
    bands: number[],
    bassBoost: number,
    virtualizer: number,
    enabled: boolean
  ): void {
    if (!this.isInitialized) return;

    if (!enabled) {
      this.eqFilters.forEach((f) => {
        f.gain.value = 0;
      });
      if (this.bassBoostFilter) this.bassBoostFilter.gain.value = 0;
      if (this.virtualizerGain) this.virtualizerGain.gain.value = 0;
      return;
    }

    // Apply bands (-12dB to +12dB)
    bands.forEach((gainVal, idx) => {
      if (this.eqFilters[idx]) {
        this.eqFilters[idx].gain.value = gainVal;
      }
    });

    // Apply Bass Boost (0 to 100% -> 0 to 12dB boost)
    if (this.bassBoostFilter) {
      this.bassBoostFilter.gain.value = (bassBoost / 100) * 12;
    }

    // Apply Virtualizer (0 to 100% -> wet mix 0 to 0.4)
    if (this.virtualizerGain) {
      this.virtualizerGain.gain.value = (virtualizer / 100) * 0.35;
    }
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(64);
    }
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  public getWaveformData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(64);
    }
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }

  public onTimeUpdate(cb: (t: number) => void): () => void {
    this.timeUpdateCallbacks.add(cb);
    return () => this.timeUpdateCallbacks.delete(cb);
  }

  public onDurationChange(cb: (d: number) => void): () => void {
    this.durationChangeCallbacks.add(cb);
    return () => this.durationChangeCallbacks.delete(cb);
  }

  public onEnded(cb: () => void): () => void {
    this.endedCallbacks.add(cb);
    return () => this.endedCallbacks.delete(cb);
  }

  public onPlayState(cb: (playing: boolean) => void): () => void {
    this.playStateCallbacks.add(cb);
    return () => this.playStateCallbacks.delete(cb);
  }
}

export const audioEngine = new AudioEngine();
