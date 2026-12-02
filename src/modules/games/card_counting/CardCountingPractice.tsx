import clsx from 'clsx';
import type React from 'react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './CardCounting.module.scss';
import { type Card, createStandardDeck, getHiLoValue, shuffleDeck } from './logic';

const CardDisplay: React.FC<{ card: Card }> = memo(({ card }) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const suitSymbol = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
  }[card.suit];

  return (
    <div className={clsx(styles.card, isRed ? styles.red : styles.black)}>
      <div className={styles.corner}>
        <span>{card.rank}</span>
        <span>{suitSymbol}</span>
      </div>
      <div className={styles.center}>{suitSymbol}</div>
      <div className={styles.cornerFlipped}>
        <span>{card.rank}</span>
        <span>{suitSymbol}</span>
      </div>
    </div>
  );
});

const createPartialShoe = (): Card[] => {
  const runLength = 12 + Math.floor(Math.random() * 13);
  return shuffleDeck(createStandardDeck()).slice(0, runLength);
};

export const CardCountingPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('card_counting');
  const { t } = useTranslation(['card_counting', 'common']);

  const shoeRef = useRef<Card[]>([]);
  const indexRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [dealtCount, setDealtCount] = useState(0);
  const [totalCards, setTotalCards] = useState(0);
  const [trueRunningCount, setTrueRunningCount] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  useEffect(() => {
    if (!isActive || isFinished) return;

    const interval = window.setInterval(() => {
      const idx = indexRef.current;
      const shoe = shoeRef.current;
      if (idx < shoe.length) {
        const card = shoe[idx];
        indexRef.current = idx + 1;
        setCurrentCard(card);
        setDealtCount(idx + 1);
        setTrueRunningCount((prev) => prev + getHiLoValue(card.rank));
      } else {
        setIsFinished(true);
        setIsActive(false);
        setCurrentCard(null);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    }, 1100);

    return () => window.clearInterval(interval);
  }, [isActive, isFinished]);

  const startDrill = useCallback(() => {
    const nextShoe = createPartialShoe();
    shoeRef.current = nextShoe;
    indexRef.current = 0;
    setTotalCards(nextShoe.length);
    setDealtCount(0);
    setIsActive(true);
    setIsFinished(false);
    setTrueRunningCount(0);
    setCurrentCard(null);
    setFeedback(null);
    setInput('');
  }, []);

  const checkAnswer = useCallback(() => {
    if (feedback !== null) {
      startDrill();
      return;
    }

    const trimmed = input.trim();
    if (!/^-?\d+$/.test(trimmed)) return;
    const val = parseInt(trimmed, 10);

    if (val === trueRunningCount) {
      setFeedback('correct');
      recordCorrect();
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  }, [feedback, input, recordCorrect, recordIncorrect, startDrill, trueRunningCount]);

  return (
    <FUIGlassPanel className={styles.panel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakValue}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.practiceContainer}>
        <div className={styles.dealerTable}>
          {isActive && currentCard ? (
            <CardDisplay card={currentCard} />
          ) : (
            <div className={styles.promptPlaceholder}>
              {isFinished ? t('feedback_finished') : t('practice_prompt')}
            </div>
          )}
        </div>

        {isActive && totalCards > 0 && (
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('label_cards_left')}</span>
              <span className={styles.statValue}>{totalCards - dealtCount}</span>
            </div>
          </div>
        )}

        {!isActive && !isFinished && (
          <FUIButton onClick={startDrill} variant="solid">
            {t('start', { ns: 'common' })}
          </FUIButton>
        )}

        {isFinished && (
          <div className={styles.answerColumn}>
            <p className={clsx(styles.label, styles.labelCenter)}>{t('practice_question')}</p>

            <CoreBaseInput
              ref={inputRef}
              id="card-counting-answer-input"
              aria-label={t('practice_question')}
              value={input}
              onChangeValue={setInput}
              onEnter={checkAnswer}
              placeholder="0"
              className={styles.countInput}
              allowedChars={/^-?[0-9]*$/}
              disabled={feedback !== null}
              autoFocus
            />

            {!feedback && (
              <FUIButton
                onClick={checkAnswer}
                variant="solid"
                className={styles.wideButton}
                disabled={!/^-?\d+$/.test(input.trim())}
              >
                {t('submit')}
              </FUIButton>
            )}

            {feedback && (
              <div
                className={styles.feedbackBox}
                style={{
                  color: feedback === 'correct' ? 'var(--text-highlight)' : 'var(--color-error)',
                  border: `1px solid ${
                    feedback === 'correct' ? 'var(--text-highlight)' : 'var(--color-error)'
                  }`,
                }}
              >
                {t(feedback === 'correct' ? 'feedback_correct' : 'feedback_incorrect', {
                  count: trueRunningCount,
                })}
              </div>
            )}

            {feedback && (
              <FUIButton
                onClick={startDrill}
                variant="outline"
                className={clsx(styles.wideButton, styles.retryButton)}
              >
                {t('retry', { ns: 'common' })}
              </FUIButton>
            )}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
