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

const SUIT_NAMES: Record<Card['suit'], string> = {
  hearts: 'Hearts',
  diamonds: 'Diamonds',
  clubs: 'Clubs',
  spades: 'Spades',
};

const RANK_NAMES: Record<Card['rank'], string> = {
  A: 'Ace',
  K: 'King',
  Q: 'Queen',
  J: 'Jack',
  '10': '10',
  '9': '9',
  '8': '8',
  '7': '7',
  '6': '6',
  '5': '5',
  '4': '4',
  '3': '3',
  '2': '2',
};

const formatCardName = (card: Card): string =>
  `${RANK_NAMES[card.rank]} of ${SUIT_NAMES[card.suit]}`;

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
  const cardGroup = cardTag === 1 ? 'a low card' : cardTag === 0 ? 'a middle card' : 'a high card';
  const decksRemaining = Math.max(deck.length / 52, 0.25);
  const trueCount = deck.length > 0 ? runningCount / decksRemaining : runningCount;
  const trueCountStr = `${trueCount > 0 ? '+' : ''}${trueCount.toFixed(1)}`;
  const cardName = currentCard ? formatCardName(currentCard) : null;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Find the card value',
      result: formatSigned(cardTag),
      detail: cardName
        ? `Low cards (2 to 6) count as +1, middle cards (7 to 9) count as 0, and high cards (10 through Ace) count as -1. ${cardName} is ${cardGroup}, so it counts as ${formatSigned(cardTag)}.`
        : 'Low cards (2 to 6) count as +1, middle cards (7 to 9) count as 0, and high cards (10 through Ace) count as -1.',
    },
    {
      label: 'Update the running count',
      result: formatSigned(runningCount),
      detail: `Add ${formatSigned(cardTag)} to your previous running count (${formatSigned(previousCount)}) to get ${formatSigned(runningCount)}.`,
    },
    {
      label: 'Adjust for decks remaining',
      result: trueCountStr,
      detail:
        deck.length > 0
          ? `Divide your running count (${formatSigned(runningCount)}) by the decks remaining (about ${decksRemaining.toFixed(2)} decks left, or ${deck.length} ${deck.length === 1 ? 'card' : 'cards'}) for a true count of ${trueCountStr}.`
          : 'All 52 cards have been dealt. A full standard deck always balances back to a running count of 0.',
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={
            deck.length > 0
              ? `Running count ${formatSigned(runningCount)} across ${decksRemaining.toFixed(2)} decks left`
              : 'Full 52-card deck finished'
          }
          summaryValue={`True count ${trueCountStr}`}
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
