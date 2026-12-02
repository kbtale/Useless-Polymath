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

const TOKEN_TABLE: ReadonlyArray<{ value: number; symbol: string; subtractive: boolean }> = [
  { value: 1000, symbol: 'M', subtractive: false },
  { value: 900, symbol: 'CM', subtractive: true },
  { value: 500, symbol: 'D', subtractive: false },
  { value: 400, symbol: 'CD', subtractive: true },
  { value: 100, symbol: 'C', subtractive: false },
  { value: 90, symbol: 'XC', subtractive: true },
  { value: 50, symbol: 'L', subtractive: false },
  { value: 40, symbol: 'XL', subtractive: true },
  { value: 10, symbol: 'X', subtractive: false },
  { value: 9, symbol: 'IX', subtractive: true },
  { value: 5, symbol: 'V', subtractive: false },
  { value: 4, symbol: 'IV', subtractive: true },
  { value: 1, symbol: 'I', subtractive: false },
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
        entry.subtractive
          ? `${subtotal} -> ${repeated} (subtractive)`
          : `${subtotal} -> ${repeated}`,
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
    summaryFormula = `${placeValues.join(' + ')} = ${parsedNum}`;

    breakdownSteps.push(
      {
        label: 'Place-value decomposition',
        input: String(parsedNum),
        result: placeValues.join(' + '),
        detail: 'Break the integer into thousands, hundreds, tens, and ones',
      },
      {
        label: 'Greedy & subtractive tokens',
        input: `${tokenGroups.length} token group(s)`,
        result: canonical,
        detail: tokenGroups.join(', '),
      },
      {
        label: 'Canonical Roman numeral',
        input: canonical,
        result: String(parsedNum),
        detail: `${canonical} = ${parsedNum} (standard range 1 to 3999)`,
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
