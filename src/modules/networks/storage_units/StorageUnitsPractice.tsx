import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { calculateAnswer, formatValue, generatePracticeProblem } from './logic';
import styles from './StorageUnits.module.scss';

export const StorageUnitsPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('storage_units');
  const { t } = useTranslation(['storage_units', 'common']);
  const [problem, setProblem] = useState(generatePracticeProblem);

  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showAnswer, setShowAnswer] = useState(false);
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const newProblem = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProblem(generatePracticeProblem());
    setUserAnswer('');
    setFeedback('idle');
    setShowAnswer(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const correctAnswer = calculateAnswer(problem.amount, problem.fromIdx, problem.toIdx);

  const handleSubmit = () => {
    if (feedback !== 'idle') {
      if (feedback === 'incorrect') {
        newProblem();
      }
      return;
    }

    const trimmed = userAnswer.trim();
    if (!trimmed) return;
    const parsedNumericAnswer = Number(trimmed);
    if (!Number.isFinite(parsedNumericAnswer)) return;

    const relativeMargin = Math.abs(correctAnswer) * 0.02;
    const isCorrect =
      correctAnswer === 0
        ? parsedNumericAnswer === 0
        : Math.abs(parsedNumericAnswer - correctAnswer) <= relativeMargin;

    if (isCorrect) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(newProblem, 1200);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
      setShowAnswer(true);
    }
  };

  return (
    <div className={styles.toolContainer}>
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.container}>
          <div className={styles.headerRow}>
            <h2 className={styles.title}>{t('practice_title')}</h2>
            <span className={styles.streakDisplay}>
              {t('streak', { ns: 'common' })}: {streak}
            </span>
          </div>

          <div className={styles.questionBlock}>
            <p className={styles.label}>{t('practice_question_convert')}</p>
            <div className={styles.problemDisplay}>
              <span className={styles.problemAmount}>{problem.amount}</span>
              <span className={styles.problemUnit}>{problem.fromSymbol}</span>
              <span className={styles.problemArrow}>→</span>
              <span className={styles.problemUnit}>{problem.toSymbol}</span>
            </div>
          </div>

          <div className={styles.inputWrap}>
            <CoreBaseInput
              ref={inputRef}
              aria-label={t('practice_question_convert')}
              value={userAnswer}
              onChangeValue={setUserAnswer}
              onEnter={handleSubmit}
              placeholder="?"
              allowedChars={/^[0-9.eE+-]*$/}
              disabled={feedback === 'correct'}
              autoFocus
              className={clsx(
                styles.practiceInput,
                feedback === 'correct' && styles.correct,
                feedback === 'incorrect' && styles.incorrect,
              )}
            />
          </div>

          {feedback === 'incorrect' ? (
            <FUIButton onClick={newProblem}>{t('next', { ns: 'common' })}</FUIButton>
          ) : (
            <FUIButton
              onClick={handleSubmit}
              disabled={!userAnswer.trim() || feedback === 'correct'}
            >
              {t('submit', { ns: 'common' })}
            </FUIButton>
          )}

          {showAnswer && (
            <p className={clsx(styles.label, styles.answerDisplay)}>
              {t('practice_answer')}: {formatValue(correctAnswer)}
            </p>
          )}

          <p className={clsx(styles.label, styles.hintDisplay)}>{t('practice_hint_convert')}</p>
        </div>
      </FUIGlassPanel>
    </div>
  );
};
