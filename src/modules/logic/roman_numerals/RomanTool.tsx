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
import { fromRoman, isValidRoman, toRoman } from './logic';
import styles from './Roman.module.scss';

const TOKEN_TABLE: ReadonlyArray<{ value: number; symbol: string; hint?: string }> = [
  { value: 1000, symbol: 'M' },
  { value: 900, symbol: 'CM', hint: '100 before 1000' },
  { value: 500, symbol: 'D' },
  { value: 400, symbol: 'CD', hint: '100 before 500' },
  { value: 100, symbol: 'C' },
  { value: 90, symbol: 'XC', hint: '10 before 100' },
  { value: 50, symbol: 'L' },
  { value: 40, symbol: 'XL', hint: '10 before 50' },
  { value: 10, symbol: 'X' },
  { value: 9, symbol: 'IX', hint: '1 before 10' },
  { value: 5, symbol: 'V' },
  { value: 4, symbol: 'IV', hint: '1 before 5' },
  { value: 1, symbol: 'I' },
];

const getPlaceValues = (num: number): number[] => {
  const digits = String(num).split('');
  const parts: number[] = [];
  for (let i = 0; i < digits.length; i++) {
    const place = 10 ** (digits.length - 1 - i);
    const val = Number(digits[i]) * place;
    if (val > 0) {
      parts.push(val);
    }
  }
  return parts;
};

const decomposeRomanTokens = (num: number): string[] => {
  let remaining = num;
  const groups: string[] = [];

  for (const entry of TOKEN_TABLE) {
    let count = 0;
    while (remaining >= entry.value) {
      remaining -= entry.value;
      count += 1;
    }
    if (count > 0) {
      const subtotal = entry.value * count;
      const repeated = entry.symbol.repeat(count);
      groups.push(
        entry.hint ? `${subtotal} = ${repeated} (${entry.hint})` : `${subtotal} = ${repeated}`,
      );
    }
  }

  return groups;
};

export const RomanTool: React.FC = () => {
  const { t } = useTranslation(['roman_numerals', 'common']);
  const [decimal, setDecimal] = useState('1987');
  const [roman, setRoman] = useState('MCMLXXXVII');
  const [error, setError] = useState('');

  const handleRomanChange = (val: string) => {
    setRoman(val);
    setError('');

    if (!val) {
      setDecimal('');
      return;
    }

    if (isValidRoman(val)) {
      const num = fromRoman(val);
      setDecimal(num.toString());
    } else {
      setDecimal('');
      setError(t('non_standard', { defaultValue: 'Invalid Roman numeral' }));
    }
  };

  const handleDecimalChange = (val: string) => {
    setDecimal(val);
    setError('');

    if (!val) {
      setRoman('');
      return;
    }

    const num = parseInt(val, 10);
    if (Number.isNaN(num)) return;

    if (num < 1 || num > 3999) {
      setRoman('');
      setError(t('range_limit', { defaultValue: 'Max value is 3999 (Standard)' }));
      return;
    }

    setRoman(toRoman(num));
  };

  const clear = () => {
    setRoman('');
    setDecimal('');
    setError('');
  };

  const parsedNum = parseInt(decimal, 10);
  const hasValidValue =
    !error && !Number.isNaN(parsedNum) && parsedNum >= 1 && parsedNum <= 3999 && Boolean(roman);

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  if (hasValidValue) {
    const placeValues = getPlaceValues(parsedNum);
    const tokenGroups = decomposeRomanTokens(parsedNum);
    const canonical = toRoman(parsedNum);
    summaryFormula =
      placeValues.length === 1
        ? `${parsedNum} translates directly to ${canonical}`
        : `${placeValues.join(' + ')} translates piece by piece to ${canonical}`;

    breakdownSteps.push(
      {
        label: 'Split into place values',
        result: placeValues.join(' + '),
        detail:
          placeValues.length === 1
            ? `${parsedNum} is already a single place value, so it converts directly.`
            : `Break ${parsedNum} into separate thousands, hundreds, tens, and ones so each piece is easy to translate: ${placeValues.join(' + ')}.`,
      },
      {
        label: 'Match each piece to Roman letters',
        result: canonical,
        detail: `Work from largest symbol to smallest, using shorter pairs like IV (4) or CM (900) when a smaller letter comes before a larger one: ${tokenGroups.join(', ')}.`,
      },
      {
        label: 'Join the letters together',
        result: canonical,
        detail: `Putting every piece side by side gives ${canonical}, which equals ${parsedNum} in standard Roman numerals (1 to 3999).`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidValue ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={summaryFormula}
            summaryValue={roman}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.inputGroup}>
            <label htmlFor="roman-decimal-input" className={styles.label}>
              {t('decimal', { defaultValue: 'DECIMAL (Integer)' })}
            </label>
            <CoreBaseInput
              id="roman-decimal-input"
              value={decimal}
              onChangeValue={handleDecimalChange}
              allowedChars={/[0-9]/}
              maxLength={4}
              placeholder="e.g. 1987"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="roman-numeral-input" className={styles.label}>
              {t('roman', { defaultValue: 'ROMAN NUMERALS' })}
            </label>
            <CoreBaseInput
              id="roman-numeral-input"
              value={roman}
              onChangeValue={handleRomanChange}
              allowedChars={/[IVXLCDM]/i}
              transformToUpper={true}
              maxLength={15}
              placeholder="e.g. MCMLXXXVII"
            />
            {error && <div className={styles.error}>{error}</div>}
          </div>

          <div className={styles.controls}>
            <FUIButton onClick={clear} variant="outline">
              {t('clear', { ns: 'common' })}
            </FUIButton>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
