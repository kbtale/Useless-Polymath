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
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Braille.module.scss';
import { BRAILLE_MAP, getBraillePattern } from './logic';

const classifyBrailleDecade = (
  char: string,
): 'decade1' | 'decade2' | 'decade3' | 'digit' | null => {
  if (/^[A-J]$/.test(char)) return 'decade1';
  if (/^[K-T]$/.test(char)) return 'decade2';
  if (/^[U-Z]$/.test(char)) return 'decade3';
  if (/^[0-9]$/.test(char)) return 'digit';
  return null;
};

export const BrailleTool: React.FC = () => {
  const { t } = useTranslation(['braille', 'common']);
  const [input, setInput] = useState('HELLO');

  const chars = input.toUpperCase().split('');
  const activeChars = chars.filter((char) => char.trim().length > 0);
  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (activeChars.length > 0) {
    let totalRaisedDots = 0;
    let leftTotal = 0;
    let rightTotal = 0;
    const decade1: string[] = [];
    const decade2: string[] = [];
    const decade3: string[] = [];
    const digits: string[] = [];

    for (const char of activeChars) {
      const dots = BRAILLE_MAP[char] || [];
      totalRaisedDots += dots.length;
      for (const dot of dots) {
        if (dot <= 3) leftTotal += 1;
        else rightTotal += 1;
      }
      const group = classifyBrailleDecade(char);
      if (group === 'decade1') decade1.push(char);
      else if (group === 'decade2') decade2.push(char);
      else if (group === 'decade3') decade3.push(char);
      else if (group === 'digit') digits.push(char);
    }

    const dotPreview = activeChars
      .slice(0, 6)
      .map((char) => {
        const dots = BRAILLE_MAP[char] || [];
        return `${char} -> ${dots.length > 0 ? `dots ${dots.join(', ')}` : 'blank'}`;
      })
      .join('; ');

    const decadeParts: string[] = [];
    if (decade1.length > 0) decadeParts.push(`A-J (top 4): ${decade1.join(', ')}`);
    if (decade2.length > 0) decadeParts.push(`K-T (+dot 3): ${decade2.join(', ')}`);
    if (decade3.length > 0) {
      const hasW = decade3.includes('W');
      decadeParts.push(
        `U-Z (+dots 3, 6${hasW ? '; W uses 2, 4, 5, 6' : ''}): ${decade3.join(', ')}`,
      );
    }
    if (digits.length > 0) decadeParts.push(`0-9 (reuse A-J): ${digits.join(', ')}`);

    const columnPreview = activeChars
      .slice(0, 5)
      .map((char) => {
        const dots = BRAILLE_MAP[char] || [];
        const left = dots.filter((d) => d <= 3);
        const right = dots.filter((d) => d >= 4);
        return `${char}(L:${left.length > 0 ? left.join(',') : '-'} | R:${right.length > 0 ? right.join(',') : '-'})`;
      })
      .join(', ');

    breakdownSteps.push(
      {
        label: 'Active dot numbers',
        input: input.trim().toUpperCase(),
        result: `${totalRaisedDots} raised ${totalRaisedDots === 1 ? 'dot' : 'dots'}`,
        detail: `${dotPreview}${activeChars.length > 6 ? '; ...' : ''}`,
      },
      {
        label: 'Braille decade rule',
        input: 'A-J (1,2,4,5), K-T (+3), U-Z (+3,6)',
        result: `${decadeParts.length} ${decadeParts.length === 1 ? 'group' : 'groups'} active`,
        detail:
          decadeParts.length > 0 ? decadeParts.join('; ') : 'Spaces leave all 6 dots unraised.',
      },
      {
        label: 'Left vs right column split',
        input: 'Left col (1,2,3) | Right col (4,5,6)',
        result: `${leftTotal}L / ${rightTotal}R`,
        detail: `${columnPreview}${activeChars.length > 5 ? ', ...' : ''}. Total: ${leftTotal} left-column, ${rightTotal} right-column dots.`,
      },
    );

    summaryFormula = `${activeChars.length} ${activeChars.length === 1 ? 'cell' : 'cells'} (${leftTotal}L / ${rightTotal}R)`;
    summaryValue = `${totalRaisedDots} raised ${totalRaisedDots === 1 ? 'dot' : 'dots'}`;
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
          <div className={styles.inputSection}>
            <label htmlFor="braille-text-input" className={styles.label}>
              {t('text_input', { defaultValue: 'Text to Convert' })}
            </label>
            <CoreBaseInput
              id="braille-text-input"
              value={input}
              onChangeValue={setInput}
              placeholder="A B C"
              allowedChars={/[a-zA-Z0-9\s]/}
              transformToUpper={true}
              className={styles.textInput}
            />
          </div>

          <div className={styles.outputArea}>
            {input.length === 0 && (
              <div className={styles.emptyHint}>
                {t('output_placeholder', {
                  defaultValue: 'Type above to generate dotted patterns...',
                })}
              </div>
            )}
            {input.split('').map((char, idx) => {
              const pattern = getBraillePattern(char);
              return (
                <div key={`${char}-${idx}`} className={styles.brailleCell}>
                  <div className={styles.dotsGrid}>
                    {[0, 1, 2, 3, 4, 5].map((dotIndex) => (
                      <div
                        key={dotIndex}
                        className={clsx(styles.dot, pattern[dotIndex] && styles.active)}
                      />
                    ))}
                  </div>
                  <div className={styles.charLabel}>{char === ' ' ? '/' : char.toUpperCase()}</div>
                </div>
              );
            })}
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
