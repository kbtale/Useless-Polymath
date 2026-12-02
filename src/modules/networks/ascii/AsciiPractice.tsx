import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Ascii.module.scss';
import { codeToChar } from './logic';

const getRandomProblem = () => {
  const code = Math.floor(Math.random() * (126 - 33 + 1)) + 33;
  return {
    code,
    char: codeToChar(code),
    mode: Math.random() > 0.5 ? 'charToCode' : 'codeToChar',
  };
};

export const AsciiPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('ascii');
  const { t } = useTranslation(['ascii', 'common']);
  const [problem, setProblem] = useState(getRandomProblem);
  const targetCode = problem.code;
  const targetChar = problem.char;
  const mode = problem.mode;

  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateProblem = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProblem(getRandomProblem());
    setUserAnswer('');
    setFeedback('idle');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const expectedAnswer = mode === 'charToCode' ? String(targetCode) : targetChar;

  const handleSubmit = () => {
    if (feedback !== 'idle') {
      if (feedback === 'incorrect') {
        generateProblem();
      }
      return;
    }

    if (!userAnswer) return;

    let isCorrect = false;
    if (mode === 'charToCode') {
      const trimmed = userAnswer.trim();
      if (!/^\d+$/.test(trimmed)) return;
      isCorrect = parseInt(trimmed, 10) === targetCode;
    } else {
      isCorrect = userAnswer === targetChar;
    }

    if (isCorrect) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateProblem, 1000);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.container}>
        <div className={styles.questionBlock}>
          <p className={styles.label}>
            {mode === 'charToCode' ? t('label_convert_to_dec') : t('label_convert_to_char')}
          </p>
          <div className={styles.targetDisplay}>
            {mode === 'charToCode' ? targetChar : targetCode}
          </div>
        </div>

        <div className={styles.inputWrap}>
          <CoreBaseInput
            ref={inputRef}
            aria-label={
              mode === 'charToCode' ? t('label_convert_to_dec') : t('label_convert_to_char')
            }
            value={userAnswer}
            onChangeValue={setUserAnswer}
            onEnter={handleSubmit}
            maxLength={mode === 'charToCode' ? 3 : 1}
            allowedChars={mode === 'charToCode' ? /^[0-9]*$/ : undefined}
            disabled={feedback === 'correct'}
            placeholder="?"
            autoFocus
            className={clsx(
              styles.practiceInput,
              feedback === 'correct' && styles.correct,
              feedback === 'incorrect' && styles.incorrect,
            )}
          />
        </div>

        <div className={styles.actionRow}>
          {feedback === 'incorrect' ? (
            <FUIButton onClick={generateProblem} variant="solid">
              {t('next', { ns: 'common' })}
            </FUIButton>
          ) : (
            <FUIButton
              onClick={handleSubmit}
              variant="solid"
              disabled={!userAnswer || feedback === 'correct'}
            >
              {t('submit', { ns: 'common' })}
            </FUIButton>
          )}
        </div>

        {feedback !== 'idle' && (
          <div className={clsx(styles.feedbackPanel, styles[feedback])}>
            {feedback === 'correct'
              ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
              : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${expectedAnswer})`}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
