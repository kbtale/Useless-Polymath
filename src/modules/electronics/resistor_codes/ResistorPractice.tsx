import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { BAND_COLORS, calculateResistance, formatOhms, getRandomResistor } from './logic';
import styles from './ResistorCodes.module.scss';

const BAND_SLOTS = ['digit-1', 'digit-2', 'multiplier', 'tolerance'] as const;

export const ResistorPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('resistor_codes');
  const { t } = useTranslation(['resistor_codes', 'common']);

  const [bands, setBands] = useState<string[]>(() => getRandomResistor(4));
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [lastValue, setLastValue] = useState<string>('');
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
    setBands(getRandomResistor(4));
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

    let valStr = input
      .trim()
      .toLowerCase()
      .replace(/[^0-9.kmg]/g, '');
    if (!valStr) return;

    let mult = 1;
    if (valStr.endsWith('k')) {
      mult = 1_000;
      valStr = valStr.slice(0, -1);
    } else if (valStr.endsWith('m')) {
      mult = 1_000_000;
      valStr = valStr.slice(0, -1);
    } else if (valStr.endsWith('g')) {
      mult = 1_000_000_000;
      valStr = valStr.slice(0, -1);
    }

    const numericPart = Number(valStr);
    if (!valStr || !Number.isFinite(numericPart)) return;

    const userVal = numericPart * mult;
    const { value: correctVal } = calculateResistance(bands, 4);
    const toleranceMargin = Math.max(correctVal * 0.01, correctVal < 1 ? 0.005 : 0.1);

    if (Math.abs(userVal - correctVal) <= toleranceMargin) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateNew, 1500);
    } else {
      setFeedback('incorrect');
      setLastValue(formatOhms(correctVal));
      recordIncorrect();
    }
  };

  const getHex = (name: string) => BAND_COLORS.find((c) => c.name === name)?.hex ?? '#ccc';

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.practiceContainer}>
        <div className={clsx(styles.resistorDisplay, styles.resistorDisplayFixed)}>
          <svg viewBox="0 0 400 150">
            <title>{t('title')}</title>
            <path d="M0,75 L50,75 M350,75 L400,75" stroke="#999" strokeWidth="10" />
            <path
              d="M50,40 Q50,25 75,25 L325,25 Q350,25 350,40 L350,110 Q350,125 325,125 L75,125 Q50,125 50,110 Z"
              fill="#E8D5B5"
              stroke="#333"
              strokeWidth="2"
            />

            {bands.map((color, i) => {
              const x = i < 3 ? 100 + i * 40 : 300;
              return (
                <rect
                  key={BAND_SLOTS[i]}
                  x={x}
                  y="25"
                  width="15"
                  height="100"
                  fill={getHex(color)}
                  stroke="rgba(0,0,0,0.2)"
                />
              );
            })}
          </svg>
        </div>

        <label htmlFor="resistor-practice-input" className={styles.label}>
          {t('practice_prompt')}
        </label>

        <div className={styles.inputWrap}>
          <CoreBaseInput
            ref={inputRef}
            id="resistor-practice-input"
            value={input}
            onChangeValue={setInput}
            onEnter={checkAnswer}
            placeholder="e.g. 4700, 4.7k, 10M, 1G"
            className={styles.resistanceInput}
            allowedChars={/^[0-9.kKmMgG]*$/}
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
            disabled={!input.trim() || feedback === 'correct'}
          >
            {t('submit')}
          </FUIButton>
        )}

        {feedback && (
          <div className={clsx(styles.feedbackPanel, styles[feedback])}>
            {feedback === 'correct'
              ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
              : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${lastValue})`}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
