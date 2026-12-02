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
import { CoreSelect } from '@/components/core/CoreSelect';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import {
  convertStorageBySymbol,
  formatValue,
  STORAGE_UNITS,
  type StorageUnitSymbol,
} from './logic';
import styles from './StorageUnits.module.scss';

export const StorageUnitsTool: React.FC = () => {
  const { t } = useTranslation('storage_units');
  const [amountInput, setAmountInput] = useState('1');
  const [selectedUnit, setSelectedUnit] = useState<StorageUnitSymbol>('GB');

  const parsedAmount = parseFloat(amountInput);
  const conversionResults = convertStorageBySymbol(parsedAmount, selectedUnit);
  const hasValidAmount = conversionResults.length > 0;

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (hasValidAmount) {
    const unitIdx = STORAGE_UNITS.findIndex((u) => u.symbol === selectedUnit);
    const unitDef = STORAGE_UNITS[unitIdx] ?? STORAGE_UNITS[0];
    const totalBytes = parsedAmount * unitDef.bytes;
    const lowerResult = unitIdx > 0 ? conversionResults[unitIdx - 1] : null;
    const higherResult = unitIdx < STORAGE_UNITS.length - 1 ? conversionResults[unitIdx + 1] : null;

    const stepParts: string[] = [];
    if (lowerResult) {
      stepParts.push(`Down 1 tier (* 1024): ${lowerResult.formatted} ${lowerResult.unit}`);
    }
    if (higherResult) {
      stepParts.push(`Up 1 tier (/ 1024): ${higherResult.formatted} ${higherResult.unit}`);
    }

    breakdownSteps.push(
      {
        label: 'Power-of-2 exponent',
        input: `1 ${selectedUnit} (tier ${unitIdx})`,
        result: `1024^${unitIdx} = 2^${unitIdx * 10} B`,
        detail: `Each binary tier scales by 1024 (2^10); 1 ${selectedUnit} = ${unitDef.bytes.toLocaleString()} bytes`,
      },
      {
        label: 'Byte normalization',
        input: `${parsedAmount} * ${unitDef.bytes.toLocaleString()}`,
        result: `${formatValue(totalBytes)} B`,
        detail: 'Convert the input amount to raw bytes before dividing into each target unit',
      },
      {
        label: 'Tier step rule (x1024)',
        input: `Adjacent tiers from ${selectedUnit}`,
        result: lowerResult
          ? `${lowerResult.formatted} ${lowerResult.unit}`
          : higherResult
            ? `${higherResult.formatted} ${higherResult.unit}`
            : `${formatValue(totalBytes)} B`,
        detail: stepParts.join(' | '),
      },
    );

    summaryFormula = `${parsedAmount} ${selectedUnit} = ${parsedAmount} * 2^${unitIdx * 10} B`;
    summaryValue = `${formatValue(totalBytes)} B`;
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidAmount ? (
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
            <div className={styles.amountField}>
              <label htmlFor="storage-amount-input" className={styles.label}>
                {t('label_amount')}
              </label>
              <CoreBaseInput
                id="storage-amount-input"
                value={amountInput}
                onChangeValue={setAmountInput}
                allowedChars={/^[0-9.]*$/}
              />
            </div>
            <div className={styles.unitField}>
              <label htmlFor="storage-unit-select" className={styles.label}>
                {t('label_unit')}
              </label>
              <CoreSelect
                id="storage-unit-select"
                value={selectedUnit}
                onChange={(val) => setSelectedUnit(val as StorageUnitSymbol)}
                options={STORAGE_UNITS.map((unit) => ({ value: unit.symbol, label: unit.label }))}
              />
            </div>
          </div>

          {hasValidAmount && (
            <div className={styles.resultsGrid}>
              {conversionResults.map((result) => (
                <div
                  key={result.unit}
                  className={clsx(styles.resultCard, selectedUnit === result.unit && styles.active)}
                >
                  <span className={styles.resultUnit}>{result.unit}</span>
                  <span className={styles.resultValue}>{result.formatted}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
