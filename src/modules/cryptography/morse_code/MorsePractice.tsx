import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { audioService } from '@/services/audio';
import { MORSE_CODE } from './logic';
import styles from './Morse.module.scss';

const getRandomQuestion = () => {
  const keys = Object.keys(MORSE_CODE).filter((k) => k !== ' ');
  const char = keys[Math.floor(Math.random() * keys.length)];
  return { char, morse: MORSE_CODE[char] };
};

export const MorsePractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('morse_code');
  const { t } = useTranslation(['morse_code', 'common']);

  const [question, setQuestion] = useState(getRandomQuestion);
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
    setQuestion(getRandomQuestion());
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
    if (!trimmed) return;

    if (trimmed.toUpperCase() === question.char) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateQuestion, 1000);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  return (
    <FUIGlassPanel className={styles.panel}>
      <h2 className={styles.title}>{t('practice_title')}</h2>

      <div className={styles.practiceContainer}>
        <div>
          {t('streak', { ns: 'common' })}: {streak}
        </div>

        <div className={styles.flashcard}>{question.morse}</div>

        <FUIButton variant="outline" onClick={() => audioService.playMorseSequence(question.morse)}>
          {t('play_audio', { ns: 'common', defaultValue: 'Play Audio' })}
        </FUIButton>

        <div className={styles.inputWrap}>
          <CoreBaseInput
            ref={inputRef}
            aria-label={t('text_input')}
            value={input}
            onChangeValue={setInput}
            placeholder="?"
            maxLength={1}
            allowedChars={/^[a-zA-Z0-9]*$/}
            transformToUpper={true}
            onEnter={checkAnswer}
            disabled={feedback === 'correct'}
            className={styles.answerInput}
            autoFocus
          />
        </div>

        {feedback === 'incorrect' ? (
          <FUIButton onClick={generateQuestion}>{t('next', { ns: 'common' })}</FUIButton>
        ) : (
          <FUIButton onClick={checkAnswer} disabled={!input.trim() || feedback === 'correct'}>
            {t('submit', { ns: 'common' })}
          </FUIButton>
        )}

        {feedback === 'correct' && (
          <div className={`${styles.feedback} ${styles.correct}`}>
            {t('correct', { ns: 'common' })}
          </div>
        )}

        {feedback === 'incorrect' && (
          <div className={`${styles.feedback} ${styles.incorrect}`}>
            {t('incorrect', { ns: 'common' })} -&gt; {question.char}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
