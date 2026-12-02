import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { NATO_DICTIONARY } from './logic';
import styles from './Nato.module.scss';

const LETTER_KEYS = Object.keys(NATO_DICTIONARY).filter((k) => /^[A-Z]$/.test(k));

const getRandomQuestion = () => {
  const char = LETTER_KEYS[Math.floor(Math.random() * LETTER_KEYS.length)];
  const correct = NATO_DICTIONARY[char];

  const allWords = LETTER_KEYS.filter((k) => k !== char).map((k) => NATO_DICTIONARY[k]);
  const distractors: string[] = [];
  while (distractors.length < 3) {
    const d = allWords[Math.floor(Math.random() * allWords.length)];
    if (!distractors.includes(d)) distractors.push(d);
  }

  const nextOptions = [...distractors, correct].sort(() => Math.random() - 0.5);
  return { char, correct, options: nextOptions };
};

export const NatoPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('nato_alphabet');
  const { t } = useTranslation(['nato_alphabet', 'common']);

  const [question, setQuestion] = useState(getRandomQuestion);
  const questionChar = question.char;
  const correctAnswer = question.correct;
  const options = question.options;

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
    setQuestion(getRandomQuestion());
    setFeedback(null);
  };

  const handleSelect = (selected: string) => {
    if (feedback !== null) return;

    if (selected === correctAnswer) {
      setFeedback('correct');
      setScore((s) => s + 10 + streak * 2);
      recordCorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1000);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1500);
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
        <div className={styles.flashcard}>
          <span className={styles.flashLabel}>{t('what_is_nato')}</span>
          <span className={styles.flashContent}>{questionChar}</span>
        </div>

        <div className={styles.optionsGrid}>
          {options.map((opt, idx) => (
            <FUIButton
              key={`${opt}-${idx}`}
              onClick={() => handleSelect(opt)}
              variant="outline"
              disabled={feedback !== null}
              className={clsx(
                styles.optionButton,
                feedback !== null && opt === correctAnswer && styles.correctOption,
              )}
            >
              {opt}
            </FUIButton>
          ))}
        </div>

        {feedback === 'correct' && (
          <div className={clsx(styles.feedback, styles.correct)}>
            {t('correct', { ns: 'common', defaultValue: 'Correct!' })}
          </div>
        )}

        {feedback === 'incorrect' && (
          <div className={clsx(styles.feedback, styles.incorrect)}>
            {t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} -&gt; {correctAnswer}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
