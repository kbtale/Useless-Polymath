import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { celsiusToFahrenheit, celsiusToFahrenheitMental } from './logic';
import styles from './Thermodynamics.module.scss';

const getRandomC = () => Math.floor(Math.random() * 40);

export const ThermodynamicsPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('thermodynamics');
  const { t } = useTranslation(['thermodynamics', 'common']);

  const [targetC, setTargetC] = useState<number>(getRandomC);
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
    setTargetC(getRandomC());
    setInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const mentalExpected = celsiusToFahrenheitMental(targetC);
  const exactExpected = Math.round(celsiusToFahrenheit(targetC));

  const checkAnswer = () => {
    if (feedback !== null) {
      if (feedback === 'incorrect') {
        generateNew();
      }
      return;
    }

    const trimmed = input.trim();
    if (!/^-?\d+$/.test(trimmed)) return;
    const val = parseInt(trimmed, 10);

    if (val === mentalExpected || Math.abs(val - exactExpected) <= 1) {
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

      <div className={styles.practiceLayout}>
        <div className={styles.questionBlock}>
          <span className={styles.label}>{t('practice_convert')}</span>
          <div className={styles.targetTemp}>{targetC}°C</div>
        </div>

        <div className={styles.section}>
          <CoreBaseInput
            ref={inputRef}
            id="thermo-practice-input"
            aria-label={t('practice_convert')}
            value={input}
            onChangeValue={setInput}
            onEnter={checkAnswer}
            placeholder={t('practice_hint')}
            className={styles.practiceInput}
            allowedChars={/^-?[0-9]*$/}
            disabled={feedback === 'correct'}
            autoFocus
          />
        </div>

        {feedback === 'incorrect' ? (
          <FUIButton onClick={generateNew} variant="solid" className={styles.wideButton}>
            {t('next', { ns: 'common' })}
          </FUIButton>
        ) : (
          <FUIButton
            onClick={checkAnswer}
            variant="solid"
            className={styles.wideButton}
            disabled={!/^-?\d+$/.test(input.trim()) || feedback === 'correct'}
          >
            {t('submit')}
          </FUIButton>
        )}

        {feedback && (
          <div className={clsx(styles.feedbackPanel, styles[feedback])}>
            {feedback === 'correct'
              ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
              : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${exactExpected}°F / ~${mentalExpected}°F)`}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
