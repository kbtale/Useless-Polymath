import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { audioService } from '@/services/audio';
import { toNato } from './logic';
import styles from './Nato.module.scss';

export const NatoTool: React.FC = () => {
  const { t } = useTranslation(['nato_alphabet', 'common']);
  const [input, setInput] = useState('HELLO');

  const result = toNato(input);
  const spokenWords = result.map((item) => item.word).filter((w): w is string => Boolean(w));
  const trimmed = input.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const mappedItems = result.filter((item) => item.word !== null);
  const skippedCount = result.filter((item) => item.word === null && item.char !== ' ').length;

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (mappedItems.length > 0) {
    const examplePairs = mappedItems
      .slice(0, 4)
      .map((item) => `${item.char} becomes ${item.word}`)
      .join(', ');
    const spokenByWord = words
      .map((word) =>
        toNato(word)
          .map((item) => item.word)
          .filter((w): w is string => Boolean(w))
          .join(' '),
      )
      .filter(Boolean)
      .join(' (pause) ');
    const skippedNote =
      skippedCount > 0
        ? ` ${skippedCount} unsupported ${skippedCount === 1 ? 'symbol is' : 'symbols are'} skipped.`
        : '';

    breakdownSteps.push(
      {
        label: 'Split into individual characters',
        result: `${mappedItems.length} ${mappedItems.length === 1 ? 'character' : 'characters'}`,
        detail:
          words.length === 1
            ? `Break "${words[0].toUpperCase()}" into ${mappedItems.length} individual ${mappedItems.length === 1 ? 'character' : 'characters'} and replace each one with its standard radio word so it stays clear over noisy lines.${skippedNote}`
            : `Break your text into ${words.length} words (${mappedItems.length} characters total), leaving a brief pause at each space between words.${skippedNote}`,
      },
      {
        label: 'Swap each for its radio word',
        result: `${spokenWords.length} radio ${spokenWords.length === 1 ? 'word' : 'words'}`,
        detail: `Every letter and number has a distinct spoken name that is hard to mishear. Here, ${examplePairs}${mappedItems.length > 4 ? ', and so on' : ''}.`,
      },
      {
        label: 'Read the full sequence aloud',
        result: `${words.length} ${words.length === 1 ? 'word' : 'words'}`,
        detail:
          words.length === 1
            ? `Say the codewords clearly in order: ${spokenByWord}.`
            : `Say each group in order with a short pause between words: ${spokenByWord}.`,
      },
    );

    summaryFormula = `${mappedItems.length} ${mappedItems.length === 1 ? 'character' : 'characters'} spelled out`;
    summaryValue =
      spokenWords.length <= 5 ? spokenWords.join(' ') : `${spokenWords.slice(0, 5).join(' ')} ...`;
  }

  return (
    <ModuleWorkbench
      breakdown={
        breakdownSteps.length > 0 ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={summaryFormula}
            summaryValue={summaryValue}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.inputArea}>
            <label htmlFor="nato-text-input" className={styles.label}>
              {t('text_input')}
            </label>
            <CoreBaseInput
              id="nato-text-input"
              value={input}
              onChangeValue={setInput}
              placeholder="Hello World"
              allowedChars={/[a-zA-Z0-9\s]/}
            />
            <div className={styles.audioActions}>
              <FUIButton
                variant="outline"
                disabled={spokenWords.length === 0}
                onClick={() => audioService.speakWords(spokenWords)}
              >
                {t('speak_audio', { ns: 'common', defaultValue: 'Speak Aloud' })}
              </FUIButton>
            </div>
          </div>

          <div className={styles.outputArea}>
            {result.length === 0 && (
              <div className={styles.emptyHint}>
                {t('waiting_for_input', { defaultValue: 'Type above to generate...' })}
              </div>
            )}
            {result.map((item, idx) => (
              <button
                key={`${item.char}-${idx}`}
                type="button"
                disabled={!item.word}
                aria-label={item.word ? `${item.char}: ${item.word}` : 'Space'}
                className={clsx(styles.card, !item.word && styles.unknown)}
                onClick={() => {
                  if (item.word) audioService.speakWords([item.word]);
                }}
              >
                <span className={styles.char}>{item.char === ' ' ? '/' : item.char}</span>
                {item.word && <span className={styles.word}>{item.word}</span>}
              </button>
            ))}
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
