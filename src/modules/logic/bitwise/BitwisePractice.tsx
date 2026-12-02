import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBitRow } from '@/components/core/CoreBitRow';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Bitwise.module.scss';
import type { BitwiseOperation } from './logic';
import { calculateBitwise } from './logic';

const createQuestion = () => {
  const ops: BitwiseOperation[] = ['AND', 'OR', 'XOR'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const a = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return { a, b, op };
};

export const BitwisePractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('bitwise');
  const { t } = useTranslation(['bitwise', 'common']);

  const [question, setQuestion] = useState(createQuestion);
  const [userResult, setUserResult] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [score, setScore] = useState(0);
  const timerRef = useRef<number | null>(null);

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
    setQuestion(createQuestion());
    setUserResult(0);
    setFeedback(null);
  };

  const expected = calculateBitwise(question.a, question.b, question.op);

  const checkAnswer = () => {
    if (feedback !== null) return;

    if (userResult === expected) {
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
        <div className={styles.toolLayout}>
          <div className={styles.bitRowWrapper}>
            <div className={styles.sectionTitle}>A ({question.a})</div>
            <CoreBitRow value={question.a} onChange={() => {}} bits={8} interactive={false} />
          </div>

          <div className={styles.operatorDisplay}>{question.op}</div>

          <div className={styles.bitRowWrapper}>
            <div className={styles.sectionTitle}>B ({question.b})</div>
            <CoreBitRow value={question.b} onChange={() => {}} bits={8} interactive={false} />
          </div>

          <div className={styles.resultWrapper}>
            <div className={styles.sectionTitle}>
              {t('result_click')} ({userResult})
            </div>
            <CoreBitRow
              value={userResult}
              onChange={setUserResult}
              bits={8}
              interactive={feedback === null}
            />
          </div>
        </div>

        {feedback === 'correct' ? (
          <div className={clsx(styles.feedback, styles.correct)}>
            {t('correct', { ns: 'common' })}
          </div>
        ) : feedback === 'incorrect' ? (
          <div className={styles.feedbackActions}>
            <div className={clsx(styles.feedback, styles.incorrect)}>
              {t('incorrect', { ns: 'common' })} ({expected} /{' '}
              {expected.toString(2).padStart(8, '0')})
            </div>
            <FUIButton onClick={generateQuestion} variant="outline">
              {t('next', { ns: 'common' })}
            </FUIButton>
          </div>
        ) : (
          <FUIButton onClick={checkAnswer} variant="solid">
            {t('check', { ns: 'common' })}
          </FUIButton>
        )}
      </div>
    </FUIGlassPanel>
  );
};
