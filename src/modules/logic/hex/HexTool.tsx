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

const buildDivisionSteps = (n: number): string[] => {
  if (n === 0) return ['0 / 16 = 0 rem 0 (0)'];
  const steps: string[] = [];
  let current = n;
  while (current > 0) {
    const q = Math.floor(current / 16);
    const r = current % 16;
    const hexDigit = r.toString(16).toUpperCase();
    steps.push(`${current} / 16 = ${q} rem ${r} (${hexDigit})`);
    current = q;
  }
  return steps;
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
  if (hasValidValue) {
    const canonicalHex = decimalToHex(parsedDec);
    const divisionSteps = buildDivisionSteps(parsedDec);
    const hexChars = canonicalHex.split('');
    const positionalTerms = hexChars.map((ch, idx) => {
      const power = hexChars.length - 1 - idx;
      const digitVal = parseInt(ch, 16);
      const contribution = digitVal * 16 ** power;
      return `${ch}(${digitVal})*16^${power} = ${contribution}`;
    });
    const nibblePairs = hexChars.map((ch) => {
      const nibble = parseInt(ch, 16).toString(2).padStart(4, '0');
      return `${ch} -> ${nibble}`;
    });
    const exactNibbles = hexChars
      .map((ch) => parseInt(ch, 16).toString(2).padStart(4, '0'))
      .join(' ');

    breakdownSteps.push(
      {
        label: 'Repeated division by 16',
        input: `Decimal ${parsedDec}`,
        result: `0x${canonicalHex}`,
        detail: `${divisionSteps.join(' | ')} (read remainders bottom to top)`,
      },
      {
        label: 'Positional 16^k expansion',
        input: `0x${canonicalHex}`,
        result: String(parsedDec),
        detail: `${positionalTerms.join(' + ')} = ${parsedDec}`,
      },
      {
        label: '4-bit binary nibbles',
        input: `${hexChars.length} hex digit(s)`,
        result: exactNibbles,
        detail: nibblePairs.join(', '),
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidValue ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${parsedDec} (base 10) = 0x${decimalToHex(parsedDec)} (base 16)`}
            summaryValue={`0x${decimalToHex(parsedDec)}`}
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
