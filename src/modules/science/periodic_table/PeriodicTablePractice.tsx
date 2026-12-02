import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { ELEMENTS, type Element } from './logic';
import styles from './PeriodicTablePractice.module.scss';

const getRandomElement = () => ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];

export const PeriodicTablePractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('periodic_table');
  const { t } = useTranslation(['periodic_table', 'common']);
  const [target, setTarget] = useState<Element>(getRandomElement);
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
    setTarget(getRandomElement());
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

    if (trimmed.toLowerCase() === target.symbol.toLowerCase()) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateNew, 1200);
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

      <div className={styles.grid}>
        <div className={styles.card}>
          <span className={styles.prompt}>{t('element_name')}</span>
          <span className={styles.value}>{t(`elements.${target.symbol}`)}</span>
        </div>

        <div className={styles.inputArea}>
          <label htmlFor="periodic-symbol-input" className={styles.label}>
            {t('enter_symbol')}
          </label>
          <CoreBaseInput
            ref={inputRef}
            id="periodic-symbol-input"
            value={input}
            onChangeValue={setInput}
            onEnter={checkAnswer}
            maxLength={3}
            allowedChars={/^[a-zA-Z]*$/}
            disabled={feedback === 'correct'}
            autoFocus
            transformToUpper
            className={styles.symbolInput}
            placeholder={t('placeholder_example')}
          />
          {feedback === 'incorrect' ? (
            <FUIButton onClick={generateNew} variant="solid" className={styles.wideButton}>
              {t('next', { ns: 'common' })}
            </FUIButton>
          ) : (
            <FUIButton
              onClick={checkAnswer}
              variant="solid"
              className={styles.wideButton}
              disabled={!input.trim() || feedback === 'correct'}
            >
              {t('submit')}
            </FUIButton>
          )}
        </div>
      </div>

      {feedback && (
        <div className={clsx(styles.feedbackPanel, styles[feedback])}>
          {feedback === 'correct'
            ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
            : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${target.symbol})`}
        </div>
      )}
    </FUIGlassPanel>
  );
};
