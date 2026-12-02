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

const UNIT_NAMES: Record<StorageUnitSymbol, string> = {
  B: 'bytes',
  KB: 'kilobytes',
  MB: 'megabytes',
  GB: 'gigabytes',
  TB: 'terabytes',
  PB: 'petabytes',
};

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

    const neighborDetail =
      lowerResult && higherResult
        ? `Each step down multiplies by 1,024, and each step up divides by 1,024. One step smaller is ${lowerResult.formatted} ${lowerResult.unit}, and one step larger is ${higherResult.formatted} ${higherResult.unit}.`
        : lowerResult
          ? `Each step down multiplies by 1,024. Stepping one unit smaller from ${selectedUnit} gives ${lowerResult.formatted} ${lowerResult.unit}.`
          : higherResult
            ? `Each step up divides by 1,024. Stepping one unit larger from ${selectedUnit} gives ${higherResult.formatted} ${higherResult.unit}.`
            : `Total size is ${formatValue(totalBytes)} B.`;

    breakdownSteps.push(
      {
        label: 'How each storage step grows',
        result: unitIdx === 0 ? '1 byte' : `${unitDef.bytes.toLocaleString()} bytes`,
        detail:
          unitIdx === 0
            ? 'Computer memory grows in steps of 1,024 instead of 1,000. A byte is the base unit, so 1 B is simply 1 byte.'
            : `Computer memory grows in steps of 1,024 instead of 1,000. Going up ${unitIdx} ${unitIdx === 1 ? 'step' : 'steps'} from bytes to ${UNIT_NAMES[selectedUnit]} means 1 ${selectedUnit} holds ${unitDef.bytes.toLocaleString()} bytes.`,
      },
      {
        label: 'Convert to plain bytes first',
        result: `${formatValue(totalBytes)} B`,
        detail:
          unitIdx === 0
            ? `Your entry is already in bytes (${formatValue(totalBytes)} B), ready to divide by 1,024 for bigger units.`
            : `Multiply ${parsedAmount.toLocaleString()} by ${unitDef.bytes.toLocaleString()} to get ${formatValue(totalBytes)} total bytes. From bytes, every other unit is just a clean division.`,
      },
      {
        label: 'Step up or down by 1,024',
        result: lowerResult
          ? `${lowerResult.formatted} ${lowerResult.unit}`
          : higherResult
            ? `${higherResult.formatted} ${higherResult.unit}`
            : `${formatValue(totalBytes)} B`,
        detail: neighborDetail,
      },
    );

    summaryFormula = `${parsedAmount.toLocaleString()} ${selectedUnit} in bytes`;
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
