import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { getDaysInMonth, getOrdinalDate } from './logic';
import styles from './Ordinal.module.scss';

export const CalendarOrdinalPractice: React.FC = () => {
  const { t } = useTranslation(['ordinal', 'common']);
  const { streak, setStreak } = usePracticeStreak('ordinal');
  const getRandomDate = () => {
    const y = 2020 + Math.floor(Math.random() * 10);
    const m = Math.floor(Math.random() * 12) + 1;
    const maxDays = getDaysInMonth(m, y);
    const d = Math.floor(Math.random() * maxDays) + 1;
    return { d, m, y };
  };

  const [targetDate, setTargetDate] = useState(getRandomDate);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const generateProblem = () => {
    setTargetDate(getRandomDate());
    setInput('');
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (!targetDate) return;

    const { ordinal } = getOrdinalDate(targetDate.d, targetDate.m, targetDate.y);

    if (parseInt(input, 10) === ordinal) {
      setFeedback('correct');
      setStreak((s) => s + 1);
      setTimeout(generateProblem, 1400);
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  };

  if (!targetDate) return null;

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_mode', { ns: 'common' })}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.questionBlock}>
        <div className={styles.targetLabel}>{t('target_date', { ns: 'common' })}</div>
        <div className={styles.targetValue}>
          {targetDate.y}-{targetDate.m.toString().padStart(2, '0')}-
          {targetDate.d.toString().padStart(2, '0')}
        </div>
      </div>

      <div className={styles.practiceInputRow}>
        <CoreBaseInput
          value={input}
          onChangeValue={setInput}
          placeholder="1 - 366"
          allowedChars={/[0-9]/}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className={styles.practiceInput}
        />
        <FUIButton onClick={handleSubmit} variant="solid">
          {t('check', { ns: 'common' })}
        </FUIButton>
      </div>

      {feedback && (
        <div className={clsx(styles.feedbackPanel, styles[feedback])}>
          {feedback === 'correct'
            ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
            : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${t('correct_answer', { ns: 'common', defaultValue: 'Answer' })}: ${getOrdinalDate(targetDate.d, targetDate.m, targetDate.y).ordinal})`}
        </div>
      )}
    </FUIGlassPanel>
  );
};
