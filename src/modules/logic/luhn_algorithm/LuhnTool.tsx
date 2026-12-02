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
import styles from './LuhnAlgorithm.module.scss';
import { calculateCheckDigit, calculateLuhnSum } from './logic';

export const LuhnTool: React.FC = () => {
  const { t } = useTranslation(['luhn_algorithm', 'common']);
  const [input, setInput] = useState('79927398713');

  const cleanInput = input.replace(/\D/g, '');
  const hasEnoughDigits = cleanInput.length > 1;
  const totalSum = hasEnoughDigits ? calculateLuhnSum(cleanInput) : 0;
  const remainder = totalSum % 10;
  const isValid = hasEnoughDigits && remainder === 0;
  const digits = cleanInput.split('').map(Number);

  const visualization = digits.map((d, index) => {
    const distFromRight = digits.length - 1 - index;
    const isDoubled = distFromRight % 2 === 1;
    let val = d;
    if (isDoubled) {
      val *= 2;
      if (val > 9) val -= 9;
    }
    return { original: d, processed: val, isDoubled };
  });

  const breakdownSteps: BreakdownStep[] = [];
  let expectedCheckDigit = 0;

  if (hasEnoughDigits) {
    const doubledRightToLeft = [...visualization].reverse().filter((item) => item.isDoubled);
    const doubledDetails = doubledRightToLeft.map((item) => {
      const rawDouble = item.original * 2;
      return rawDouble > 9
        ? `${item.original} × 2 = ${rawDouble} (minus 9 gives ${item.processed})`
        : `${item.original} × 2 = ${item.processed}`;
    });
    const doubledSum = doubledRightToLeft.reduce((acc, item) => acc + item.processed, 0);
    const keptSum = totalSum - doubledSum;
    const payload = cleanInput.slice(0, -1);
    const actualCheckDigit = Number(cleanInput.slice(-1));
    expectedCheckDigit = calculateCheckDigit(payload);

    breakdownSteps.push(
      {
        label: 'Double every second digit from the right',
        result: String(doubledSum),
        detail: `Moving from right to left, double every second digit. If doubling makes a 2-digit number, subtract 9: ${doubledDetails.join('; ')}.`,
      },
      {
        label: 'Add all resulting digits together',
        result: String(totalSum),
        detail: `Combine the doubled results (${doubledSum}) with the untouched digits (${keptSum}): ${visualization.map((v) => v.processed).join(' + ')} = ${totalSum}.`,
      },
      {
        label: 'Check if the total divides evenly by 10',
        result: isValid ? 'Passes check' : 'Fails check',
        detail: isValid
          ? `Since ${totalSum} divides evenly by 10 with nothing left over, this number passes the check (final digit ${actualCheckDigit} is right).`
          : `Dividing ${totalSum} by 10 leaves ${remainder} left over instead of 0. The last digit is ${actualCheckDigit}, while a valid check digit here would be ${expectedCheckDigit}.`,
      },
    );
  }

  const summaryFormula = isValid
    ? `Total ${totalSum} divides evenly by 10, so the number is valid`
    : `Total ${totalSum} leaves ${remainder} left over when divided by 10 (expected final digit ${expectedCheckDigit})`;

  return (
    <ModuleWorkbench
      breakdown={
        hasEnoughDigits ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={summaryFormula}
            summaryValue={isValid ? t('label_valid') : t('label_invalid')}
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
            <label htmlFor="luhn-number-input" className={styles.label}>
              {t('label_input')}
            </label>
            <CoreBaseInput
              id="luhn-number-input"
              value={input}
              onChangeValue={setInput}
              allowedChars={/[0-9 ]/}
              placeholder="79927398713"
              className={styles.numberInput}
            />
          </div>

          {hasEnoughDigits && (
            <div className={clsx(styles.statusIndicator, isValid ? styles.valid : styles.invalid)}>
              {isValid ? t('label_valid') : t('label_invalid')}
            </div>
          )}

          {visualization.length > 0 && (
            <div className={styles.visualization}>
              {visualization.map((item, i) => (
                <div key={`${item.original}-${i}`} className={styles.digitBox}>
                  <div className={styles.original}>{item.original}</div>
                  <div className={clsx(styles.processed, item.isDoubled && styles.doubled)}>
                    {item.processed}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
