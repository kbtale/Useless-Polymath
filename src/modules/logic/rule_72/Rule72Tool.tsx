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
import { calculateDoublingTime, preciseDoublingTime } from './logic';
import styles from './Rule72.module.scss';

const formatCleanNumber = (value: number): string => Number(value.toFixed(2)).toString();

export const Rule72Tool: React.FC = () => {
  const { t } = useTranslation(['rule_72', 'common']);
  const [rate, setRate] = useState('8');

  const rateNum = parseFloat(rate);
  const isValid = !Number.isNaN(rateNum) && rateNum > 0;

  const rule72Result = isValid ? calculateDoublingTime(rateNum) : 0;
  const preciseResult = isValid ? preciseDoublingTime(rateNum) : 0;

  const signedDiff = rule72Result - preciseResult;
  const diff = Math.abs(signedDiff);
  const percentError = preciseResult > 0 ? (diff / preciseResult) * 100 : 0;

  const rule72Display = formatCleanNumber(rule72Result);
  const preciseDisplay = formatCleanNumber(preciseResult);
  const diffDisplay = formatCleanNumber(diff);
  const percentErrorDisplay = formatCleanNumber(percentError);
  const rule72Years = rule72Display === '1' ? 'year' : 'years';
  const preciseYears = preciseDisplay === '1' ? 'year' : 'years';
  const diffYears = diffDisplay === '1' ? 'year' : 'years';

  const breakdownSteps: BreakdownStep[] = [];
  if (isValid) {
    const growthFactorDisplay = Number((1 + rateNum / 100).toFixed(4)).toString();

    breakdownSteps.push(
      {
        label: 'Divide 72 by the interest rate',
        result: `${rule72Display} ${rule72Years}`,
        detail: `Divide 72 by the interest rate (${rateNum}%) to estimate how many years it takes to double your money: 72 ÷ ${rateNum} = ${rule72Display} ${rule72Years}.`,
      },
      {
        label: 'Compare with exact compound growth',
        result: `${preciseDisplay} ${preciseYears}`,
        detail: `Growing by ${rateNum}% every year (multiplying your balance by ${growthFactorDisplay} each year) actually doubles your money in ${preciseDisplay} ${preciseYears}.`,
      },
      {
        label: 'See how close the shortcut is',
        result: diff < 0.005 ? 'Spot on' : `${percentErrorDisplay}% off`,
        detail:
          diff < 0.005
            ? `At ${rateNum}%, the Rule of 72 matches exact compounding almost to the day.`
            : `The quick mental estimate is ${diffDisplay} ${diffYears} ${signedDiff >= 0 ? 'longer' : 'shorter'} than exact compounding, a difference of ${percentErrorDisplay}%.`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        isValid ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`At ${rateNum}% interest, money doubles in roughly ${rule72Display} ${rule72Years}`}
            summaryValue={`${rule72Display} ${rule72Years}`}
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
            <label htmlFor="rule72-rate-input" className={styles.label}>
              {t('interest_rate')}
            </label>
            <CoreBaseInput
              id="rule72-rate-input"
              value={rate}
              onChangeValue={setRate}
              allowedChars={/^[0-9]*\.?[0-9]*$/}
              maxLength={6}
              placeholder="e.g. 8"
            />
          </div>

          {isValid && (
            <div className={styles.results}>
              <div className={styles.resultBox}>
                <span className={styles.resultLabel}>{t('years_rule_72')}</span>
                <span className={styles.resultValue}>{rule72Result.toFixed(2)}</span>
              </div>

              <div className={styles.resultBox}>
                <span className={styles.resultLabel}>{t('years_precise')}</span>
                <div className={clsx(styles.resultValue, styles.resultValueDetail)}>
                  {preciseResult.toFixed(2)}
                </div>
                <div className={styles.difference}>
                  {t('error')}: {percentError.toFixed(2)}%
                </div>
              </div>
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
