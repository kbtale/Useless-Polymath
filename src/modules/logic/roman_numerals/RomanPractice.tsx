import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { toRoman } from './logic';
import styles from './Roman.module.scss';

const getRandomVal = () => Math.floor(Math.random() * 1000) + 1;

export const RomanPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('roman_numerals');
  const { t } = useTranslation(['roman_numerals', 'common']);

  const [direction, setDirection] = useState<'to_roman' | 'to_decimal'>('to_roman');
  const [questionVal, setQuestionVal] = useState<number>(getRandomVal);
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
    setQuestionVal(getRandomVal());
    setUserInput('');
    setFeedback(null);
    setDirection(Math.random() > 0.5 ? 'to_roman' : 'to_decimal');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const expectedAnswer = direction === 'to_roman' ? toRoman(questionVal) : String(questionVal);

  const checkAnswer = () => {
    if (feedback !== null) {
      if (feedback === 'incorrect') {
        generateQuestion();
      }
      return;
    }

    const trimmed = userInput.trim();
    if (!trimmed) return;

    let isCorrect = false;
    if (direction === 'to_roman') {
      isCorrect = trimmed.toUpperCase() === toRoman(questionVal);
    } else {
      isCorrect = /^\d+$/.test(trimmed) && parseInt(trimmed, 10) === questionVal;
    }

    if (isCorrect) {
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
          <div className={styles.questionLabel}>
            {direction === 'to_roman'
              ? t('convert_to_roman', { defaultValue: 'Convert to ROMAN' })
              : t('convert_to_decimal', { defaultValue: 'Convert to DECIMAL' })}
          </div>
          <div className={styles.questionValue}>
            {direction === 'to_roman' ? questionVal : toRoman(questionVal)}
          </div>
        </div>

        <div className={styles.inputRow}>
          <CoreBaseInput
            ref={inputRef}
            aria-label={
              direction === 'to_roman'
                ? t('convert_to_roman', { defaultValue: 'Convert to ROMAN' })
                : t('convert_to_decimal', { defaultValue: 'Convert to DECIMAL' })
            }
            value={userInput}
            onChangeValue={setUserInput}
            onEnter={checkAnswer}
            allowedChars={direction === 'to_roman' ? /^[IVXLCDM]*$/i : /^[0-9]*$/}
            transformToUpper={direction === 'to_roman'}
            maxLength={direction === 'to_roman' ? 15 : 4}
            disabled={feedback === 'correct'}
            placeholder="?"
            className={styles.practiceInput}
            autoFocus
          />
          {feedback === null && (
            <FUIButton onClick={checkAnswer} disabled={!userInput.trim()} variant="solid">
              {t('check', { ns: 'common' })}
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
              {t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} ({expectedAnswer})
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
