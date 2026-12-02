import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Caesar.module.scss';
import { encrypt } from './logic';

const WORDS = [
  'HELLO',
  'WORLD',
  'SECRET',
  'CIPHER',
  'CODE',
  'PYTHON',
  'REACT',
  'AGENT',
  'FUTURE',
  'HISTORY',
];

const getRandomQuestion = () => {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  const shift = Math.floor(Math.random() * 25) + 1;
  return { word, shift };
};

export const CaesarPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('caesar_cipher');
  const { t } = useTranslation(['caesar_cipher', 'common']);

  const [question, setQuestion] = useState(getRandomQuestion);
  const targetWord = question.word;
  const shift = question.shift;
  const [userInput, setUserInput] = useState('');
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

  const generateQuestion = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setQuestion(getRandomQuestion());
    setUserInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const checkAnswer = () => {
    if (feedback !== null) {
      if (feedback === 'incorrect') {
        generateQuestion();
      }
      return;
    }

    const trimmed = userInput.trim();
    if (!trimmed) return;

    if (trimmed.toUpperCase() === targetWord) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1500);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  const encrypted = encrypt(targetWord, shift);

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.practiceContainer}>
        <div className={styles.cipherText}>{encrypted}</div>

        <div className={styles.hint}>{t('hint_shift', { shift })}</div>

        <div className={styles.answerRow}>
          <div className={styles.answerWrap}>
            <CoreBaseInput
              ref={inputRef}
              aria-label={t('decrypted_placeholder')}
              value={userInput}
              onChangeValue={setUserInput}
              placeholder={t('decrypted_placeholder')}
              onEnter={checkAnswer}
              transformToUpper={true}
              disabled={feedback === 'correct'}
              autoFocus
            />
          </div>

          {feedback === 'incorrect' ? (
            <FUIButton onClick={generateQuestion} variant="solid">
              {t('next', { ns: 'common', defaultValue: 'Next' })}
            </FUIButton>
          ) : (
            <FUIButton
              onClick={checkAnswer}
              variant="solid"
              disabled={!userInput.trim() || feedback === 'correct'}
            >
              {t('submit', { ns: 'common', defaultValue: 'Submit' })}
            </FUIButton>
          )}
        </div>

        {feedback === 'correct' && (
          <div className={clsx(styles.feedback, styles.correct)}>
            {t('correct', { ns: 'common', defaultValue: 'Correct!' })}
          </div>
        )}

        {feedback === 'incorrect' && (
          <div className={clsx(styles.feedback, styles.incorrect)}>
            {t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} -&gt; {targetWord}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
