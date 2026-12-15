// Synthesized Web Audio studio soundscape (warm sunlit Rhodes lounge music + tactile cues)
// + Natural browser SpeechSynthesis voice casting for Coaches & Peer Mentors.

export type VoiceSpeakerId =
  | 'bob'
  | 'jon'
  | 'josh'
  | 'larry'
  | 'marla'
  | 'brigitte'
  | 'katy'
  | 'david';

interface SpeakerVoiceProfile {
  gender: 'male' | 'female';
  pitch: number;
  rate: number;
  voiceSlot: number;
}

const SPEAKER_PROFILES: Record<VoiceSpeakerId, SpeakerVoiceProfile> = {
  bob: { gender: 'male', pitch: 0.92, rate: 0.94, voiceSlot: 0 },
  jon: { gender: 'male', pitch: 0.98, rate: 1.0, voiceSlot: 1 },
  josh: { gender: 'male', pitch: 1.05, rate: 1.04, voiceSlot: 2 },
  larry: { gender: 'male', pitch: 0.88, rate: 0.92, voiceSlot: 3 },
  david: { gender: 'male', pitch: 0.96, rate: 0.97, voiceSlot: 1 },
  marla: { gender: 'female', pitch: 1.0, rate: 0.98, voiceSlot: 0 },
  brigitte: { gender: 'female', pitch: 0.96, rate: 0.94, voiceSlot: 1 },
  katy: { gender: 'female', pitch: 1.06, rate: 1.02, voiceSlot: 2 },
};

// Warm sunlit major-9th / lo-fi boutique lounge chord progression (Fmaj9 -> Dm9 -> Bbmaj7 -> C13)
const LOUNGE_CHORDS = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
  [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
  [130.81, 196.0, 233.08, 293.66, 329.63], // C9
];

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private muted = false;
  private voiceEnabled = true;
  private unlocked = false;
  private musicPlaying = false;
  private musicTimer: number | null = null;
  private chordStep = 0;
  private beatStep = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const load = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
      load();
      window.speechSynthesis.addEventListener?.('voiceschanged', load);
    }
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          this.unlocked = true;
          this.notify();
        })
        .catch(() => {});
    } else if (this.ctx.state === 'running' && !this.unlocked) {
      this.unlocked = true;
      this.notify();
    }
    return this.ctx;
  }

  public unlockAndStartAmbience() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.muted = false;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    }
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          this.unlocked = true;
          this.startLoungeMusic();
          this.notify();
        })
        .catch(() => {});
    } else {
      this.unlocked = true;
      this.startLoungeMusic();
      this.notify();
    }
  }

  public isUnlocked() {
    return this.unlocked;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 1,
        this.ctx.currentTime,
        0.06
      );
    }
    if (muted) {
      this.stopSpeech();
    } else {
      this.unlockAndStartAmbience();
    }
    this.notify();
  }

  public isMuted() {
    return this.muted;
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stopSpeech();
    }
    this.notify();
  }

  public isVoiceEnabled() {
    return this.voiceEnabled;
  }

  public startLoungeMusic() {
    if (this.musicPlaying || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicPlaying = true;
    this.playLoungeStep();
    // Smooth 88 BPM quarter-note pulse (~680ms)
    this.musicTimer = window.setInterval(() => {
      if (!this.muted && this.ctx?.state === 'running') {
        this.playLoungeStep();
      }
    }, 680);
    this.notify();
  }

  public stopLoungeMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicPlaying = false;
    this.notify();
  }

  private playLoungeStep() {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus || this.muted) return;

    const now = ctx.currentTime;
    const beatInBar = this.beatStep % 4;
    const chord = LOUNGE_CHORDS[this.chordStep % LOUNGE_CHORDS.length];

    // On beat 0: warm electric-piano (Rhodes-like) rolled chord + mellow bass note
    if (beatInBar === 0) {
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, now);

        const peak = idx === 0 ? 0.16 : 0.085;
        gain.gain.setValueAtTime(0.0001, now + idx * 0.03);
        gain.gain.linearRampToValueAtTime(peak, now + idx * 0.03 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.55);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);

        osc.start(now + idx * 0.03);
        osc.stop(now + 2.65);
      });
      this.chordStep += 1;
    }

    // Gentle sunlit studio pulse: soft kick on 0 & 2, subtle brushed shaker on 1 & 3
    if (beatInBar === 0 || beatInBar === 2) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(105, now);
      kick.frequency.exponentialRampToValueAtTime(44, now + 0.14);
      kGain.gain.setValueAtTime(0.18, now);
      kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      kick.connect(kGain);
      kGain.connect(bus);
      kick.start(now);
      kick.stop(now + 0.24);
    } else {
      // Soft filtered brush tap
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3400, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.045, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(bus);
      noise.start(now);
    }

    // Occasional warm Rhodes melody shimmer on beat 2
    if (beatInBar === 2 && Math.random() < 0.7) {
      const note = chord[2 + (this.beatStep % 3)] * 2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.95);
    }

    this.beatStep += 1;
  }

  private pickBestVoice(profile: SpeakerVoiceProfile): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices =
      this.cachedVoices.length > 0
        ? this.cachedVoices
        : window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const english = voices.filter((v) => /^en/i.test(v.lang));
    const pool = english.length ? english : voices;

    const maleHints = /david|mark|guy|andrew|brian|christopher|eric|roger|steffan|ryan|daniel|alex|george|google uk english male/i;
    const femaleHints = /jenny|aria|emma|michelle|ava|sonia|libby|zira|samantha|victoria|karen|google uk english female|google us english/i;

    // Prefer Natural / Online Neural voices when available on Edge/Chrome/macOS
    const neural = pool.filter((v) => /natural|online|neural|google/i.test(v.name));
    const searchOrder = neural.length ? [...neural, ...pool] : pool;

    const matchingGender = searchOrder.filter((v) =>
      profile.gender === 'male'
        ? maleHints.test(v.name)
        : femaleHints.test(v.name)
    );

    const uniqueMatching = Array.from(new Set(matchingGender));
    if (uniqueMatching.length > 0) {
      return uniqueMatching[profile.voiceSlot % uniqueMatching.length];
    }
    return searchOrder[profile.voiceSlot % searchOrder.length] ?? null;
  }

  public speak(text: string, speaker: VoiceSpeakerId = 'jon') {
    if (this.muted || !this.voiceEnabled || !this.unlocked) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const clean = text.replace(/[“”"]/g, '').trim();
    if (!clean) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      const profile = SPEAKER_PROFILES[speaker];
      const voice = this.pickBestVoice(profile);
      if (voice) utter.voice = voice;
      utter.pitch = profile.pitch;
      utter.rate = profile.rate;
      utter.volume = 0.92;

      // Gently duck lounge music while a coach/mentor is speaking
      if (this.ctx && this.musicGain) {
        this.musicGain.gain.setTargetAtTime(0.1, this.ctx.currentTime, 0.12);
      }
      utter.onend = () => {
        if (this.ctx && this.musicGain) {
          this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.25);
        }
      };
      utter.onerror = () => {
        if (this.ctx && this.musicGain) {
          this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.25);
        }
      };

      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted platforms
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.2);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    // Auto-start gentle lounge bed on first user interaction
    if (!this.musicPlaying && ctx.state === 'running') {
      this.startLoungeMusic();
    }

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSoftClick() {
    this.playTone(520, 0.08, 'triangle', 0.1);
  }

  public playBreathChime() {
    this.playTone(392, 0.45, 'sine', 0.12, 0);
    this.playTone(493.88, 0.55, 'sine', 0.11, 0.12);
    this.playTone(587.33, 0.65, 'sine', 0.11, 0.24);
  }

  public playGoodRep() {
    this.playTone(440, 0.16, 'triangle', 0.13, 0);
    this.playTone(554.37, 0.22, 'sine', 0.12, 0.08);
  }

  public playPerfectRep() {
    this.playTone(523.25, 0.18, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.22, 'sine', 0.13, 0.07);
    this.playTone(783.99, 0.3, 'sine', 0.13, 0.14);
    this.playTone(1174.66, 0.35, 'sine', 0.09, 0.21);
  }

  public playHighFive() {
    this.playTone(587.33, 0.12, 'triangle', 0.15, 0);
    this.playTone(880, 0.22, 'sine', 0.14, 0.06);
  }

  public playSwapChime() {
    this.playTone(493.88, 0.16, 'sine', 0.12, 0);
    this.playTone(659.25, 0.24, 'sine', 0.12, 0.09);
  }

  public playCadenceTick() {
    this.playTone(360, 0.07, 'triangle', 0.09, 0);
  }

  public playBistroBell() {
    this.playTone(1046.5, 0.55, 'sine', 0.12, 0);
    this.playTone(1567.98, 0.65, 'sine', 0.09, 0.05);
    this.playTone(2093, 0.75, 'sine', 0.06, 0.12);
  }

  public playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.4, 'triangle', 0.13, idx * 0.09);
    });
  }
}

export const studioAudio = new StudioAudioEngine();
