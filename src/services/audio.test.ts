import { beforeEach, describe, expect, it } from 'vitest';
import { audioService } from './audio';

describe('AudioService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults tactile SFX to false and persists toggle state', () => {
    expect(audioService.isSfxEnabled()).toBe(false);
    audioService.setSfxEnabled(true);
    expect(audioService.isSfxEnabled()).toBe(true);
    audioService.setSfxEnabled(false);
    expect(audioService.isSfxEnabled()).toBe(false);
  });

  it('handles missing AudioContext and speechSynthesis gracefully in jsdom', () => {
    expect(() => audioService.playMorseSequence('... --- ...')).not.toThrow();
    expect(() => audioService.playSfx('correct')).not.toThrow();
    expect(() => audioService.speakWords(['Alpha', 'Bravo'])).not.toThrow();
  });
});
