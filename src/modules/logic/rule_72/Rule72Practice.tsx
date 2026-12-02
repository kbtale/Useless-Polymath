import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { calculateDoublingTime } from './logic';
import styles from './Rule72.module.scss';

const RATES = [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72];
const getRandomRate = () => RATES[Math.floor(Math.random() * RATES.length)];

export const Rule72Practice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('rule_72');
  const { t } = useTranslation(['rule_72', 'common']);

  const [questionRate, setQuestionRate] = useState<number>(getRandomRate);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [score, setScore] = useState(0);
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateQuestion = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setQuestionRate(getRandomRate());
    setUserInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const expected = calculateDoublingTime(questionRate);

  const checkAnswer = () => {
    if (feedback !== null) {
      if (feedback === 'incorrect') {
        generateQuestion();
      }
      return;
    }

    const trimmed = userInput.trim();
    if (!trimmed) return;
    const userVal = Number(trimmed);
    if (!Number.isFinite(userVal)) return;

    if (Math.abs(userVal - expected) < 0.1) {
      setFeedback('correct');
      setScore((s) => s + 10 + streak * 2);
      recordCorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1500);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_mode', { ns: 'common' })}</h2>
        <div className={styles.badgeGroup}>
          <span className={styles.scoreBadge}>
            {t('score', { ns: 'common' })}: {score}
          </span>
          <span className={styles.streakBadge}>
            {t('streak', { ns: 'common' })}: {streak}
          </span>
        </div>
      </div>

      <div className={styles.practiceContainer}>
        <div className={styles.question}>
          <div className={styles.questionLabel}>{t('interest_rate')}</div>
          <div className={styles.questionValue}>{questionRate}%</div>
        </div>

        <div className={styles.inputRow}>
          <CoreBaseInput
            ref={inputRef}
            aria-label={t('interest_rate')}
            value={userInput}
            onChangeValue={setUserInput}
            onEnter={checkAnswer}
            allowedChars={/^[0-9]*\.?[0-9]*$/}
            maxLength={6}
            disabled={feedback === 'correct'}
            placeholder="?"
            className={styles.practiceInput}
            autoFocus
          />
          {feedback === null && (
            <FUIButton onClick={checkAnswer} disabled={!userInput.trim()} variant="solid">
              {t('check', { ns: 'common', defaultValue: 'CHECK' })}
            </FUIButton>
          )}
        </div>

        {feedback === 'correct' && (
          <div className={clsx(styles.feedback, styles.correct)}>
            {t('correct', { ns: 'common', defaultValue: 'Correct!' })}
          </div>
        )}

        {feedback === 'incorrect' && (
          <div className={styles.feedbackActions}>
            <div className={clsx(styles.feedback, styles.incorrect)}>
              {t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} ({expected})
            </div>
            <FUIButton onClick={generateQuestion} variant="outline">
              {t('next', { ns: 'common' })}
            </FUIButton>
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
