import { storageService } from './storage';

const SFX_STORAGE_KEY = 'polymath_sfx_enabled';

class AudioService {
  private ctx: AudioContext | null = null;
  private activeOscillators: OscillatorNode[] = [];
  private telegraphOsc: OscillatorNode | null = null;
  private telegraphGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  isSfxEnabled(): boolean {
    const val = storageService.getItem<boolean | string>(SFX_STORAGE_KEY, false);
    return val === true || val === 'true';
  }

  setSfxEnabled(enabled: boolean): void {
    storageService.setItem(SFX_STORAGE_KEY, enabled);
  }

  stopMorse(): void {
    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        void osc;
      }
    }
    this.activeOscillators = [];
  }

  playMorseSequence(morse: string, wpm = 18): void {
    const ctx = this.getContext();
    if (!ctx || !morse.trim()) return;

    this.stopMorse();
    const unit = 1.2 / Math.max(5, Math.min(40, wpm));
    let t = ctx.currentTime + 0.03;

    for (const ch of morse) {
      if (ch === '.' || ch === '-') {
        const dur = ch === '.' ? unit : unit * 3;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.005);
        gain.gain.setValueAtTime(0.18, t + Math.max(0.01, dur - 0.005));
        gain.gain.linearRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.005);
        this.activeOscillators.push(osc);
        t += dur + unit;
      } else if (ch === ' ') {
        t += unit * 2;
      } else if (ch === '/') {
        t += unit * 4;
      }
    }
  }

  startTelegraphTone(): void {
    const ctx = this.getContext();
    if (!ctx || this.telegraphOsc) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.005);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    this.telegraphOsc = osc;
    this.telegraphGain = gain;
  }

  stopTelegraphTone(): void {
    const ctx = this.ctx;
    if (!ctx || !this.telegraphOsc || !this.telegraphGain) return;
    const now = ctx.currentTime;
    try {
      this.telegraphGain.gain.cancelScheduledValues(now);
      this.telegraphGain.gain.linearRampToValueAtTime(0.0001, now + 0.008);
      this.telegraphOsc.stop(now + 0.012);
    } catch {
      this.telegraphOsc.disconnect();
    }
    this.telegraphOsc = null;
    this.telegraphGain = null;
  }

  playSfx(kind: 'correct' | 'incorrect' | 'achievement'): void {
    if (!this.isSfxEnabled()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'incorrect' ? 'triangle' : 'sine';

    if (kind === 'correct') {
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === 'incorrect') {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } else {
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  speakWords(words: string[]): void {
    if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') return;
    const text = words.filter(Boolean).join('. ');
    if (!text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch {
      return;
    }
  }
}

export const audioService = new AudioService();
