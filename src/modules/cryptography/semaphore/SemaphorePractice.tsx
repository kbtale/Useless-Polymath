import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { CoreSemaphoreFigure } from '@/components/core/CoreSemaphoreFigure';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { getSemaphorePattern } from './logic';
import styles from './SemaphorePractice.module.scss';

const getRandomChar = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  return chars[Math.floor(Math.random() * chars.length)];
};

export const SemaphorePractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('semaphore');
  const { t } = useTranslation(['semaphore', 'common']);
  const [targetChar, setTargetChar] = useState(getRandomChar);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateNew = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTargetChar(getRandomChar());
    setInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const checkAnswer = () => {
    if (feedback !== null) {
      if (feedback === 'incorrect') {
        generateNew();
      }
      return;
    }
    const trimmed = input.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === targetChar.toLowerCase()) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateNew, 1000);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  const pattern = getSemaphorePattern(targetChar);

  return (
    <FUIGlassPanel className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.practiceTitle}>{t('common:practice_mode', 'Practice Mode')}</h2>
        <div className={styles.streak}>
          {t('common:streak', 'Streak')}: {streak}
        </div>
      </div>

      <div className={styles.practiceArea}>
        <div className={styles.left}>
          <div className={styles.semaphoreBox}>
            <CoreSemaphoreFigure leftAngle={pattern.left} rightAngle={pattern.right} size={150} />
          </div>
        </div>

        <div className={styles.right}>
          <label htmlFor="semaphore-practice-input" className={styles.inputLabel}>
            {t('enter_character', 'Enter Character')}
          </label>
          <CoreBaseInput
            ref={inputRef}
            id="semaphore-practice-input"
            value={input}
            onChangeValue={setInput}
            onEnter={checkAnswer}
            maxLength={1}
            allowedChars={/^[a-zA-Z]*$/}
            disabled={feedback === 'correct'}
            autoFocus
            transformToUpper
          />
          <div className={styles.submitBtn}>
            {feedback === 'incorrect' ? (
              <FUIButton onClick={generateNew} variant="solid" className={styles.wideButton}>
                {t('common:next', 'Next')}
              </FUIButton>
            ) : (
              <FUIButton
                onClick={checkAnswer}
                variant="solid"
                className={styles.wideButton}
                disabled={!input.trim() || feedback === 'correct'}
              >
                {t('common:submit', 'SUBMIT')}
              </FUIButton>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={clsx(styles.feedback, styles[feedback])}>
          {feedback === 'correct'
            ? t('common:correct', 'Correct!')
            : t('common:correct_answer', {
                answer: targetChar.toUpperCase(),
                defaultValue: 'Correct answer: {{answer}}',
              })}
        </div>
      )}
    </FUIGlassPanel>
  );
};
