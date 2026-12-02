import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Braille.module.scss';
import { ALPHABET, getBraillePattern } from './logic';

const getRandomChar = () => {
  return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
};

export const BraillePractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('braille');
  const { t } = useTranslation(['braille', 'common']);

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

  const generateQuestion = () => {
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
        generateQuestion();
      }
      return;
    }
    const trimmed = input.trim();
    if (!targetChar || !trimmed) return;

    if (trimmed.toUpperCase() === targetChar) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1000);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  const pattern = targetChar ? getBraillePattern(targetChar) : [];

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.practiceContainer}>
        {targetChar && (
          <div className={styles.flashcard}>
            <div className={styles.dotsGrid}>
              {pattern.map((isActive, i) => (
                <div key={`dot-${i}`} className={clsx(styles.dot, isActive && styles.active)} />
              ))}
            </div>
          </div>
        )}

        <div className={styles.answerRow}>
          <div className={styles.inputWrap}>
            <CoreBaseInput
              ref={inputRef}
              aria-label={t('text_input', { defaultValue: 'Text to Convert' })}
              value={input}
              onChangeValue={setInput}
              placeholder="?"
              maxLength={1}
              allowedChars={/^[a-zA-Z]*$/}
              transformToUpper={true}
              onEnter={checkAnswer}
              disabled={feedback === 'correct'}
              className={styles.answerInput}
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
              disabled={!input.trim() || feedback === 'correct'}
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
            {t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} -&gt; {targetChar}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
