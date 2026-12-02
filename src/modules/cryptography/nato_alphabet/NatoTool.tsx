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
  const spaceCount = result.filter((item) => item.char === ' ').length;
  const skippedCount = result.filter((item) => item.word === null && item.char !== ' ').length;

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (mappedItems.length > 0) {
    const previewMappings = mappedItems
      .slice(0, 6)
      .map((item) => `${item.char} -> ${item.word}`)
      .join(', ');
    const spokenByWord = words
      .map((word) =>
        toNato(word)
          .map((item) => item.word)
          .filter((w): w is string => Boolean(w))
          .join(' - '),
      )
      .filter(Boolean)
      .join(' / ');

    breakdownSteps.push(
      {
        label: 'Character tokenization',
        input: `"${trimmed.toUpperCase()}"`,
        result: `${words.length} ${words.length === 1 ? 'word' : 'words'}, ${mappedItems.length} ${mappedItems.length === 1 ? 'char' : 'chars'}`,
        detail: `Tokens: ${words.map((w) => w.toUpperCase()).join(' | ')}${
          spaceCount > 0
            ? ` (${spaceCount} word ${spaceCount === 1 ? 'boundary' : 'boundaries'})`
            : ''
        }${skippedCount > 0 ? `, ${skippedCount} unmapped skipped` : ''}`,
      },
      {
        label: 'Phonetic mapping rules',
        input: mappedItems
          .slice(0, 6)
          .map((item) => item.char)
          .join(', '),
        result: `${mappedItems.length} ICAO codewords`,
        detail: `${previewMappings}${mappedItems.length > 6 ? ', ...' : ''}. Letters A-Z and digits 0-9 map to distinct radio callouts.`,
      },
      {
        label: 'Full spoken sequence',
        input: `${spokenWords.length} callouts`,
        result: `${spokenWords.length} spoken ${spokenWords.length === 1 ? 'word' : 'words'}`,
        detail: spokenByWord,
      },
    );

    summaryFormula = `${words.length} ${words.length === 1 ? 'word' : 'words'}, ${spokenWords.length} callouts`;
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
