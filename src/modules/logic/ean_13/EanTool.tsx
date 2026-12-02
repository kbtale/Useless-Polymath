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
import styles from './Ean13.module.scss';
import { calculateEanChecksum, isValidEan13 } from './logic';

export const EanTool: React.FC = () => {
  const { t } = useTranslation(['ean_13', 'common']);
  const [input, setInput] = useState('4006381333931');

  const cleanInput = input.replace(/\D/g, '');
  const isValid = isValidEan13(cleanInput);

  const d1 = cleanInput.slice(0, 1);
  const g1 = cleanInput.slice(1, 7);
  const g2 = cleanInput.slice(7, 13);

  const hasPrefix = cleanInput.length >= 12;
  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (hasPrefix) {
    const first12 = cleanInput.slice(0, 12).split('').map(Number);
    const oddDigits = first12.filter((_, idx) => idx % 2 === 0);
    const evenDigits = first12.filter((_, idx) => idx % 2 === 1);
    const sumOdd = oddDigits.reduce((acc, d) => acc + d, 0);
    const sumEven = evenDigits.reduce((acc, d) => acc + d, 0);
    const weightedEven = sumEven * 3;
    const weightedTotal = sumOdd + weightedEven;
    const expectedCheck = calculateEanChecksum(cleanInput);
    const hasThirteenth = cleanInput.length === 13;
    const actualCheck = hasThirteenth ? Number(cleanInput[12]) : null;

    summaryFormula = `${sumOdd} + (${sumEven} * 3) = ${weightedTotal} -> check ${expectedCheck}`;
    summaryValue = hasThirteenth
      ? isValid
        ? t('label_valid')
        : t('label_invalid')
      : String(expectedCheck);

    breakdownSteps.push(
      {
        label: 'Odd positions (x1)',
        input: oddDigits.join(' + '),
        result: String(sumOdd),
        detail: `Positions 1, 3, 5, 7, 9, 11: ${oddDigits.join(' + ')} = ${sumOdd} * 1 = ${sumOdd}`,
      },
      {
        label: 'Even positions (x3)',
        input: `(${evenDigits.join(' + ')}) * 3`,
        result: String(weightedEven),
        detail: `Positions 2, 4, 6, 8, 10, 12: ${sumEven} * 3 = ${weightedEven}`,
      },
      {
        label: 'Weighted total & check digit',
        input: `${sumOdd} + ${weightedEven} = ${weightedTotal}`,
        result: `Check digit ${expectedCheck}`,
        detail: hasThirteenth
          ? `(10 - (${weightedTotal} % 10)) % 10 = ${expectedCheck}; 13th digit is ${actualCheck} (${isValid ? 'match' : 'mismatch'})`
          : `(10 - (${weightedTotal} % 10)) % 10 = ${expectedCheck}`,
      },
    );
  }

  const renderBars = () => {
    if (cleanInput.length < 13) return null;
    return (
      <div className={styles.bars}>
        <div className={clsx(styles.bar, styles.thin)} />
        <div className={clsx(styles.bar, styles.thin)} />

        {cleanInput.split('').map((d, i) => (
          <div
            key={`${d}-${i}`}
            className={clsx(styles.bar, styles.short, styles.digitBar)}
            style={{ opacity: Number(d) % 2 === 0 ? 1 : 0.3 }}
          />
        ))}

        <div className={clsx(styles.bar, styles.thin)} />
        <div className={clsx(styles.bar, styles.thin)} />
      </div>
    );
  };

  return (
    <ModuleWorkbench
      breakdown={
        hasPrefix ? (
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
          <div className={styles.inputGroup}>
            <label htmlFor="ean-input" className={styles.label}>
              {t('label_input')}
            </label>
            <CoreBaseInput
              id="ean-input"
              value={input}
              onChangeValue={setInput}
              allowedChars={/^[0-9]*$/}
              maxLength={13}
              placeholder="4006381333931"
              className={styles.numberInput}
            />
          </div>

          {cleanInput.length === 13 && (
            <div className={clsx(styles.statusIndicator, isValid ? styles.valid : styles.invalid)}>
              {isValid ? t('label_valid') : t('label_invalid')}
            </div>
          )}

          {cleanInput.length > 0 && (
            <div className={styles.barcodeContainer}>
              {renderBars()}
              <div className={styles.digits}>
                <span>{d1}</span>
                <span>{g1}</span>
                <span>{g2}</span>
              </div>
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
