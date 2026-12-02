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
        <h2 className={styles.practiceTitle}>{t('practice_mode', { ns: 'common' })}</h2>
        <span className={styles.streak}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.practiceArea}>
        <div className={styles.left}>
          <div className={styles.semaphoreBox}>
            <CoreSemaphoreFigure
              leftAngle={pattern.left}
              rightAngle={pattern.right}
              size={180}
              className={styles.figureIcon}
            />
          </div>
        </div>

        <div className={styles.right}>
          <label htmlFor="semaphore-practice-input" className={styles.inputLabel}>
            {t('identify_label', { defaultValue: 'Identify Character' })}
          </label>
          <CoreBaseInput
            ref={inputRef}
            id="semaphore-practice-input"
            value={input}
            onChangeValue={setInput}
            onEnter={checkAnswer}
            placeholder="?"
            maxLength={1}
            allowedChars={/^[a-zA-Z]*$/}
            disabled={feedback === 'correct'}
            className={styles.answerInput}
            autoFocus
            transformToUpper
          />
          <div className={styles.submitBtn}>
            {feedback === 'incorrect' ? (
              <FUIButton onClick={generateNew} variant="solid" className={styles.wideButton}>
                {t('next', { ns: 'common', defaultValue: 'Next' })}
              </FUIButton>
            ) : (
              <FUIButton
                onClick={checkAnswer}
                variant="solid"
                className={styles.wideButton}
                disabled={!input.trim() || feedback === 'correct'}
              >
                {t('submit', { ns: 'common', defaultValue: 'Submit' })}
              </FUIButton>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={clsx(styles.feedback, styles[feedback])}>
          {feedback === 'correct'
            ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
            : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} -> ${targetChar.toUpperCase()}`}
        </div>
      )}
    </FUIGlassPanel>
  );
};
