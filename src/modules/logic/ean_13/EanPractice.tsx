import clsx from 'clsx';
import type React from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Ean13.module.scss';
import { generateEan13 } from './logic';

export const EanPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('ean_13');
  const { t } = useTranslation(['ean_13', 'common']);

  const [targetNumber, setTargetNumber] = useState(() => generateEan13());
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayBase = targetNumber.slice(0, -1);
  const correctDigit = targetNumber.slice(-1);
  const d1 = displayBase.slice(0, 1);
  const g1 = displayBase.slice(1, 7);
  const g2 = displayBase.slice(7, 12);

  const handleNext = () => {
    setTargetNumber(generateEan13());
    setInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleCheck = () => {
    if (feedback !== null) {
      handleNext();
      return;
    }
    if (!input.trim()) return;

    if (input === correctDigit) {
      setFeedback('correct');
      recordCorrect();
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

      <div className={styles.practiceContainer}>
        <p className={styles.label}>{t('practice_prompt')}</p>

        <div className={clsx(styles.barcodeContainer, styles.practiceBarcode)}>
          <div className={styles.digits}>
            <span>{d1}</span>
            <span>{g1}</span>
            <span>{g2}</span>
            <span className={styles.missing}>?</span>
          </div>
        </div>

        <CoreBaseInput
          ref={inputRef}
          aria-label={t('practice_prompt')}
          value={input}
          onChangeValue={(v) => setInput(v.slice(0, 1))}
          onEnter={handleCheck}
          placeholder="?"
          allowedChars={/^[0-9]*$/}
          disabled={feedback !== null}
          autoFocus
          className={styles.checkDigitInput}
        />

        {!feedback && (
          <FUIButton onClick={handleCheck} disabled={!input} variant="solid">
            {t('submit', { ns: 'common' })}
          </FUIButton>
        )}

        {feedback && (
          <div className={styles.feedbackBox}>
            <div className={clsx(styles.feedbackMessage, styles[feedback])}>
              {t(feedback === 'correct' ? 'feedback_correct' : 'feedback_incorrect', {
                digit: correctDigit,
              })}
            </div>
            <FUIButton onClick={handleNext} variant="outline">
              {t('next', { ns: 'common' })}
            </FUIButton>
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
