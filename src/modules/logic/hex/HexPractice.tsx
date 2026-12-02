import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Hex.module.scss';
import { decimalToHex, hexToDecimal } from './logic';

const getRandomRound = () => {
  const newTarget = Math.floor(Math.random() * 255) + 1;
  const correct = decimalToHex(newTarget);
  const wrong = new Set<string>();
  while (wrong.size < 3) {
    const w = Math.floor(Math.random() * 255) + 1;
    if (w !== newTarget) wrong.add(decimalToHex(w));
  }
  const all = [...Array.from(wrong), correct].sort(() => Math.random() - 0.5);
  return {
    target: newTarget,
    options: all,
  };
};

export const HexPractice: React.FC = () => {
  const { streak, setStreak } = usePracticeStreak('hexadecimal');
  const { t } = useTranslation(['hexadecimal', 'common']);

  const [round, setRound] = useState(getRandomRound);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateRound = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRound(getRandomRound());
    setFeedback(null);
  };

  const handleGuess = (guess: string) => {
    if (feedback === 'correct') return;
    if (hexToDecimal(guess) === round.target) {
      setFeedback('correct');
      setStreak((s) => s + 1);
      timerRef.current = window.setTimeout(generateRound, 1000);
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  };

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.header}>
        <h2 className={styles.practiceTitle}>{t('practice_mode', { ns: 'common' })}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.targetDisplay}>
        <div className={styles.label}>
          {t('target', { ns: 'common' })} ({t('title')})
        </div>
        <div className={styles.targetValue}>{round.target}</div>
      </div>

      <div className={styles.optionsGrid}>
        {round.options.map((opt) => (
          <FUIButton
            key={opt}
            variant="outline"
            onClick={() => handleGuess(opt)}
            className={styles.optionBtn}
          >
            0x{opt}
          </FUIButton>
        ))}
      </div>

      {feedback && (
        <div className={clsx(styles.feedback, styles[feedback])}>
          {feedback === 'correct'
            ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
            : t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })}
        </div>
      )}
    </FUIGlassPanel>
  );
};
