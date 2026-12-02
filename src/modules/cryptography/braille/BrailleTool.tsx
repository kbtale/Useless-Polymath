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

const formatDotList = (dots: readonly number[]): string => {
  if (dots.length === 0) return 'no raised dots';
  if (dots.length === 1) return `dot ${dots[0]}`;
  if (dots.length === 2) return `dots ${dots[0]} and ${dots[1]}`;
  return `dots ${dots.slice(0, -1).join(', ')}, and ${dots[dots.length - 1]}`;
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
    const activeGroups = new Set<string>();
    const uniqueChars: string[] = [];

    for (const char of activeChars) {
      const dots = BRAILLE_MAP[char] || [];
      totalRaisedDots += dots.length;
      for (const dot of dots) {
        if (dot <= 3) leftTotal += 1;
        else rightTotal += 1;
      }
      if (!uniqueChars.includes(char)) {
        uniqueChars.push(char);
      }
      const group = classifyBrailleDecade(char);
      if (group) activeGroups.add(group);
    }

    const dotPreview = uniqueChars
      .slice(0, 4)
      .map((char) => {
        const dots = BRAILLE_MAP[char] || [];
        return `${char} raises ${formatDotList(dots)}`;
      })
      .join('; ');
    const hasDigits = activeGroups.has('digit');

    breakdownSteps.push(
      {
        label: 'Read the 6-dot cell layout',
        result: `${activeChars.length} ${activeChars.length === 1 ? 'cell' : 'cells'}`,
        detail: `Braille cells are arranged in two vertical columns of 3 dots (dots 1 to 3 on the left, dots 4 to 6 on the right). Across your text, ${leftTotal} raised ${leftTotal === 1 ? 'dot sits' : 'dots sit'} on the left and ${rightTotal} on the right.`,
      },
      {
        label: 'Follow the repeating alphabet pattern',
        result: `${activeGroups.size} ${activeGroups.size === 1 ? 'group' : 'groups'} used`,
        detail: hasDigits
          ? 'A through J use only the top four dots, and numbers 0 through 9 borrow those same shapes. K through T reuse them plus bottom-left dot 3, and U through Z add both bottom dots (except W).'
          : 'A through J use only the top four dots. K through T reuse the same shapes plus bottom-left dot 3, and U through Z add both bottom dots (except W).',
      },
      {
        label: 'Raised dots for your letters',
        result: `${totalRaisedDots} raised ${totalRaisedDots === 1 ? 'dot' : 'dots'}`,
        detail: `${dotPreview}${uniqueChars.length > 4 ? ', and so on' : ''}.`,
      },
    );

    summaryFormula = `${activeChars.length} Braille ${activeChars.length === 1 ? 'cell' : 'cells'} (${leftTotal} left, ${rightTotal} right)`;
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
