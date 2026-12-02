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

  const breakdownSteps: BreakdownStep[] = [];
  if (isValid) {
    const growthFactor = 1 + rateNum / 100;
    const ln2 = Math.LN2;
    const lnFactor = Math.log(growthFactor);

    breakdownSteps.push(
      {
        label: 'Mental shortcut (72 / r)',
        input: `r = ${rateNum}%`,
        result: `${rule72Result.toFixed(2)} yrs`,
        detail: `72 / ${rateNum} = ${rule72Result.toFixed(2)} years to double`,
      },
      {
        label: 'Exact compound formula',
        input: `ln(2) / ln(1 + ${rateNum}/100)`,
        result: `${preciseResult.toFixed(2)} yrs`,
        detail: `${ln2.toFixed(4)} / ln(${growthFactor.toFixed(4)}) = ${ln2.toFixed(4)} / ${lnFactor.toFixed(4)} = ${preciseResult.toFixed(2)} years`,
      },
      {
        label: 'Absolute & % deviation',
        input: `|${rule72Result.toFixed(2)} - ${preciseResult.toFixed(2)}|`,
        result: `${diff.toFixed(2)} yrs (${percentError.toFixed(2)}%)`,
        detail: `${signedDiff >= 0 ? 'Overestimates' : 'Underestimates'} exact doubling time by ${diff.toFixed(2)} years (${percentError.toFixed(2)}%)`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        isValid ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`72 / ${rateNum} = ${rule72Result.toFixed(2)} vs exact ${preciseResult.toFixed(2)}`}
            summaryValue={`${rule72Result.toFixed(2)} yrs`}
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
