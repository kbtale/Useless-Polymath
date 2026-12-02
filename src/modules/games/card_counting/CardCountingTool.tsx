import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './CardCounting.module.scss';
import { type Card, createStandardDeck, dealCard, getHiLoValue, shuffleDeck } from './logic';

const SUIT_SYMBOLS = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
} as const;

const CardDisplay: React.FC<{ card: Card }> = ({ card }) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const suitSymbol = SUIT_SYMBOLS[card.suit];

  return (
    <div className={clsx(styles.card, isRed ? styles.red : styles.black)}>
      <div className={styles.corner}>
        <span>{card.rank}</span>
        <span>{suitSymbol}</span>
      </div>
      <div className={styles.center}>{suitSymbol}</div>
      <div className={clsx(styles.corner, styles.cornerFlipped)}>
        <span>{card.rank}</span>
        <span>{suitSymbol}</span>
      </div>
    </div>
  );
};

const formatSigned = (value: number): string => (value > 0 ? `+${value}` : String(value));

const getInitialShoeState = () => {
  const shuffled = shuffleDeck(createStandardDeck());
  const { card, remainingDeck } = dealCard(shuffled);
  const firstTag = card ? getHiLoValue(card.rank) : 0;
  return {
    deck: remainingDeck,
    currentCard: card ?? null,
    previousCount: 0,
    runningCount: firstTag,
  };
};

export const CardCountingTool: React.FC = () => {
  const { t } = useTranslation('card_counting');
  const [shoeState, setShoeState] = useState(getInitialShoeState);
  const { deck, currentCard, previousCount, runningCount } = shoeState;

  const handleDeal = () => {
    const { card, remainingDeck } = dealCard(deck);
    if (!card) return;
    const tag = getHiLoValue(card.rank);
    setShoeState({
      deck: remainingDeck,
      currentCard: card,
      previousCount: runningCount,
      runningCount: runningCount + tag,
    });
  };

  const handleReset = () => {
    setShoeState(getInitialShoeState());
  };

  const cardTag = currentCard ? getHiLoValue(currentCard.rank) : 0;
  const tagGroup =
    cardTag === 1 ? 'Low card (2-6)' : cardTag === 0 ? 'Neutral card (7-9)' : 'High card (10-A)';
  const decksRemaining = Math.max(deck.length / 52, 0.25);
  const trueCount = deck.length > 0 ? runningCount / decksRemaining : runningCount;
  const trueCountStr = `${trueCount > 0 ? '+' : ''}${trueCount.toFixed(1)}`;
  const cardLabel = currentCard ? `${currentCard.rank}${SUIT_SYMBOLS[currentCard.suit]}` : 'None';

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Hi-Lo card tag',
      input: currentCard ? `Dealt ${cardLabel}` : 'No card dealt',
      result: formatSigned(cardTag),
      detail: `${tagGroup}: 2-6 -> +1, 7-9 -> 0, 10/J/Q/K/A -> -1`,
    },
    {
      label: 'Running count update',
      input: `${formatSigned(previousCount)} + (${formatSigned(cardTag)})`,
      result: formatSigned(runningCount),
      detail: `Add the card tag to the prior running count (${formatSigned(previousCount)}) to get ${formatSigned(runningCount)}`,
    },
    {
      label: 'True count estimate',
      input: `${formatSigned(runningCount)} / ${decksRemaining.toFixed(2)} decks`,
      result: trueCountStr,
      detail:
        deck.length > 0
          ? `${deck.length} cards left (~${decksRemaining.toFixed(2)} decks remaining in a 52-card deck)`
          : 'Deck complete (0 cards left); final running count balances to 0',
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`Running ${formatSigned(runningCount)} / ${decksRemaining.toFixed(2)} decks`}
          summaryValue={`TC ${trueCountStr}`}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.dealerTable}>
            {currentCard ? (
              <CardDisplay card={currentCard} />
            ) : (
              <div className={styles.promptPlaceholder}>[DECK READY]</div>
            )}
          </div>

          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('label_running_count')}</span>
              <span className={styles.statValue}>{formatSigned(runningCount)}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('label_cards_left')}</span>
              <span className={styles.statValue}>{deck.length}</span>
            </div>
          </div>

          <div className={styles.controls}>
            <FUIButton onClick={handleDeal} disabled={deck.length === 0} variant="solid">
              {t('action_deal')}
            </FUIButton>
            <FUIButton onClick={handleReset} variant="outline">
              {t('action_reset')}
            </FUIButton>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
