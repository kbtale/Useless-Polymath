import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { getMoonPhase } from './logic';
import styles from './Moon.module.scss';

export const MoonPractice: React.FC = () => {
  const { streak, setStreak } = usePracticeStreak('moon');
  const { t } = useTranslation(['moon', 'common']);
  const getRandomRound = () => {
    const y = new Date().getFullYear();
    const m = Math.floor(Math.random() * 12) + 1;
    const d = Math.floor(Math.random() * 28) + 1;
    const correct = getMoonPhase(d, m, y).phaseName;
    const allPhases = [
      'New Moon',
      'Waxing Crescent',
      'First Quarter',
      'Waxing Gibbous',
      'Full Moon',
      'Waning Gibbous',
      'Last Quarter',
      'Waning Crescent',
    ];
    const opts = new Set<string>();
    opts.add(correct);
    while (opts.size < 4) {
      opts.add(allPhases[Math.floor(Math.random() * allPhases.length)]);
    }
    return {
      targetDate: { d, m, y },
      options: Array.from(opts).sort(),
    };
  };

  const [round, setRound] = useState(getRandomRound);
  const targetDate = round.targetDate;
  const options = round.options;
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const generateRound = () => {
    setRound(getRandomRound());
    setFeedback(null);
  };

  const handleGuess = (guess: string) => {
    if (!targetDate) return;
    const correct = getMoonPhase(targetDate.d, targetDate.m, targetDate.y).phaseName;

    if (guess === correct) {
      setFeedback('correct');
      setStreak((s) => s + 1);
      setTimeout(generateRound, 1000);
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  };

  if (!targetDate) return null;

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.header}>
        <h2 className={styles.practiceTitle}>{t('practice_mode', { ns: 'common' })}</h2>
        <div className={styles.streak}>
          {t('streak', { ns: 'common' })}: {streak}
        </div>
      </div>

      <div className={styles.targetDisplay}>
        <div className={styles.label}>
          {t('predict_phase', { defaultValue: 'Predict the moon phase for:' })}
        </div>
        <div className={styles.date}>
          {targetDate.y}-{String(targetDate.m).padStart(2, '0')}-
          {String(targetDate.d).padStart(2, '0')}
        </div>
      </div>

      <div className={styles.optionsGrid}>
        {options.map((opt) => {
          const optKey = opt.toLowerCase().replace(/ /g, '_');
          return (
            <FUIButton
              key={opt}
              variant="outline"
              onClick={() => handleGuess(opt)}
              className={styles.optionBtn}
            >
              {t(`phases.${optKey}`, { defaultValue: opt })}
            </FUIButton>
          );
        })}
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
