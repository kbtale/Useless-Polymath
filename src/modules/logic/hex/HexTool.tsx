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
import styles from './Hex.module.scss';
import { decimalToHex, hexToDecimal } from './logic';

const describeHexConversion = (num: number, canonicalHex: string): string => {
  const intro = 'Base 16 groups numbers into sixteens (0-9, then A=10 through F=15).';
  if (num === 0) {
    return `${intro} Zero stays 0 in base 16.`;
  }
  if (num < 16) {
    return `${intro} Since ${num} is less than 16, it fits into a single base-16 digit: ${canonicalHex}.`;
  }
  if (num < 256) {
    const sixteens = Math.floor(num / 16);
    const ones = num % 16;
    const sixteensHex = sixteens.toString(16).toUpperCase();
    const onesHex = ones.toString(16).toUpperCase();
    const unit = sixteens === 1 ? 'sixteen' : 'sixteens';
    return `${intro} Divide ${num} by 16 to get ${sixteens} ${unit} (${sixteensHex}) with ${ones} left over (${onesHex}), giving ${canonicalHex}.`;
  }

  const steps: string[] = [];
  let current = num;
  while (current > 0) {
    const quotient = Math.floor(current / 16);
    const remainder = current % 16;
    const hexDigit = remainder.toString(16).toUpperCase();
    steps.push(`${current} ÷ 16 = ${quotient} with ${remainder} left over (${hexDigit})`);
    current = quotient;
  }
  return `${intro} Divide by 16 repeatedly and read the remainders from last to first: ${steps.join('; ')}.`;
};

export const HexTool: React.FC = () => {
  const { t } = useTranslation(['hexadecimal', 'common']);
  const [dec, setDec] = useState('255');
  const [hex, setHex] = useState('FF');
  const [bin, setBin] = useState('11111111');

  const handleDecChange = (val: string) => {
    setDec(val);
    if (!val) {
      setHex('');
      setBin('');
      return;
    }
    try {
      const n = parseInt(val, 10);
      if (Number.isNaN(n)) return;
      const nextHex = decimalToHex(n);
      setHex(nextHex);
      setBin(n.toString(2).padStart(Math.max(8, nextHex.length * 4), '0'));
    } catch (_e) {}
  };

  const handleHexChange = (val: string) => {
    const upper = val.toUpperCase();
    setHex(upper);
    if (!upper) {
      setDec('');
      setBin('');
      return;
    }
    try {
      const n = hexToDecimal(upper);
      setDec(n.toString());
      setBin(n.toString(2).padStart(Math.max(8, upper.length * 4), '0'));
    } catch (_e) {}
  };

  const formattedBin = bin
    ? (bin
        .padStart(Math.ceil(bin.length / 4) * 4, '0')
        .match(/.{1,4}/g)
        ?.join(' ') ?? '')
    : '';

  const parsedDec = parseInt(dec, 10);
  const hasValidValue = dec !== '' && hex !== '' && !Number.isNaN(parsedDec) && parsedDec >= 0;

  const breakdownSteps: BreakdownStep[] = [];
  let canonicalHex = '';
  if (hasValidValue) {
    canonicalHex = decimalToHex(parsedDec);
    const hexChars = canonicalHex.split('');
    const positionalTerms = hexChars.map((ch, idx) => {
      const power = hexChars.length - 1 - idx;
      const placeValue = 16 ** power;
      const digitVal = parseInt(ch, 16);
      const contribution = digitVal * placeValue;
      return digitVal >= 10
        ? `${ch} (${digitVal}) × ${placeValue} = ${contribution}`
        : `${digitVal} × ${placeValue} = ${contribution}`;
    });
    const nibblePairs = hexChars.map((ch) => {
      const nibble = parseInt(ch, 16).toString(2).padStart(4, '0');
      return `${ch} is ${nibble}`;
    });
    const exactNibbles = hexChars
      .map((ch) => parseInt(ch, 16).toString(2).padStart(4, '0'))
      .join(' ');

    breakdownSteps.push(
      {
        label: 'Group into sixteens (base 16)',
        result: canonicalHex,
        detail: describeHexConversion(parsedDec, canonicalHex),
      },
      {
        label: 'Check each column value',
        result: String(parsedDec),
        detail:
          hexChars.length === 1
            ? `A single base-16 digit simply counts ones: ${positionalTerms[0]}.`
            : `Each column is worth 16 times the column to its right: ${positionalTerms.join(', ')}, adding up to ${parsedDec}.`,
      },
      {
        label: 'Match each digit to 4 binary switches',
        result: exactNibbles,
        detail: `Every base-16 digit maps cleanly to its own group of 4 binary switches: ${nibblePairs.join(', ')}.`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidValue ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${parsedDec} in everyday decimal is written as ${canonicalHex} in base 16`}
            summaryValue={canonicalHex}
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
            <label htmlFor="hex-dec-input" className={styles.label}>
              {t('decimal_label', { defaultValue: 'Decimal (Base 10)' })}
            </label>
            <CoreBaseInput
              id="hex-dec-input"
              value={dec}
              onChangeValue={handleDecChange}
              allowedChars={/[0-9]/}
              maxLength={8}
              placeholder="255"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="hex-value-input" className={styles.label}>
              {t('hex_label', { defaultValue: 'Hexadecimal (Base 16)' })}
            </label>
            <CoreBaseInput
              id="hex-value-input"
              value={hex}
              onChangeValue={handleHexChange}
              allowedChars={/[0-9A-Fa-f]/}
              transformToUpper={true}
              maxLength={6}
              placeholder="FF"
            />
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.label}>
              {t('binary_label', { defaultValue: 'Binary (Base 2)' })}
            </div>
            <div className={styles.binGroup}>{formattedBin || '0000 0000'}</div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
