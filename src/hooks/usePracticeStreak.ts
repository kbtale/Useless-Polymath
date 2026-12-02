import { useCallback, useEffect, useRef, useState } from 'react';
import { audioService } from '@/services/audio';
import { SCORES_RESET_EVENT, storageService } from '@/services/storage';

export function usePracticeStreak(moduleId: string) {
  const [streak, setStreakState] = useState<number>(() => {
    return storageService.getStreak(moduleId);
  });

  const [highScore, setHighScoreState] = useState<number>(() => {
    return storageService.getHighScore(moduleId);
  });

  const streakRef = useRef(streak);
  streakRef.current = streak;

  useEffect(() => {
    const currentStreak = storageService.getStreak(moduleId);
    const currentHigh = storageService.getHighScore(moduleId);
    streakRef.current = currentStreak;
    setStreakState(currentStreak);
    setHighScoreState(currentHigh);
  }, [moduleId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleReset = () => {
      const nextStreak = storageService.getStreak(moduleId);
      const nextHigh = storageService.getHighScore(moduleId);
      streakRef.current = nextStreak;
      setStreakState(nextStreak);
      setHighScoreState(nextHigh);
    };
    window.addEventListener(SCORES_RESET_EVENT, handleReset);
    return () => window.removeEventListener(SCORES_RESET_EVENT, handleReset);
  }, [moduleId]);

  const recordCorrect = useCallback(() => {
    const result = storageService.recordPracticeAttempt(moduleId, true);
    audioService.playSfx(result.newlyUnlocked.length > 0 ? 'achievement' : 'correct');
    streakRef.current = result.telemetry.currentStreak;
    setStreakState(result.telemetry.currentStreak);
    setHighScoreState(result.telemetry.highScore);
    return result;
  }, [moduleId]);

  const recordIncorrect = useCallback(() => {
    const result = storageService.recordPracticeAttempt(moduleId, false);
    audioService.playSfx('incorrect');
    streakRef.current = result.telemetry.currentStreak;
    setStreakState(result.telemetry.currentStreak);
    setHighScoreState(result.telemetry.highScore);
    return result;
  }, [moduleId]);

  const setStreak = useCallback(
    (newStreakOrUpdater: number | ((prev: number) => number)) => {
      const prevStreak = streakRef.current;
      const nextVal =
        typeof newStreakOrUpdater === 'function'
          ? newStreakOrUpdater(prevStreak)
          : newStreakOrUpdater;

      if (nextVal > prevStreak) {
        storageService.recordPracticeAttempt(moduleId, true);
        storageService.setStreak(moduleId, nextVal);
      } else if (nextVal === 0 && prevStreak > 0) {
        storageService.recordPracticeAttempt(moduleId, false);
        storageService.setStreak(moduleId, 0);
      } else {
        storageService.setStreak(moduleId, nextVal);
      }

      const newHigh = Math.max(storageService.getHighScore(moduleId), nextVal);
      storageService.setHighScore(moduleId, newHigh);
      streakRef.current = nextVal;
      setStreakState(nextVal);
      setHighScoreState(newHigh);
    },
    [moduleId],
  );

  const resetStreak = useCallback(() => {
    storageService.setStreak(moduleId, 0);
    streakRef.current = 0;
    setStreakState(0);
  }, [moduleId]);

  return {
    streak,
    highScore,
    setStreak,
    resetStreak,
    recordCorrect,
    recordIncorrect,
  };
}
