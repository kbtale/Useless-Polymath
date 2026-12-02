import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Binary.module.scss';
import { BitBulb } from './components/BitBulb';
import { decimalToBinary, getActivePowers } from './logic';

const BIT_POWERS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

export const BinaryTool: React.FC = () => {
  const { t } = useTranslation(['binary', 'common']);
  const [value, setValue] = useState(42);
  const activePowers = getActivePowers(value);
  const binaryStr = decimalToBinary(value);
  const highNibble = binaryStr.slice(0, 4);
  const lowNibble = binaryStr.slice(4);
  const nibbleDisplay = `${highNibble} ${lowNibble}`;
  const hexDisplay = value.toString(16).toUpperCase().padStart(2, '0');

  const toggleBit = (bitValue: number) => {
    if (activePowers.includes(bitValue)) {
      setValue((v) => v - bitValue);
    } else {
      setValue((v) => v + bitValue);
    }
  };

  const activeCountLabel =
    activePowers.length === 1 ? '1 switch on' : `${activePowers.length} switches on`;

  const switchDetail =
    activePowers.length === 0
      ? 'Each switch represents a power of 2 (128, 64, 32, 16, 8, 4, 2, 1). None of the 8 switches are turned on right now.'
      : activePowers.length === 1
        ? `Each switch represents a power of 2 (128, 64, 32, 16, 8, 4, 2, 1). Only the ${activePowers[0]} switch is turned on.`
        : `Each switch represents a power of 2 (128, 64, 32, 16, 8, 4, 2, 1). You have ${activePowers.length} switches turned on: ${activePowers.join(', ')}.`;

  const sumDetail =
    activePowers.length === 0
      ? `With all switches off, the total value is 0 (written as ${hexDisplay} in base 16).`
      : activePowers.length === 1
        ? `The single active switch gives a total of ${value} (written as ${hexDisplay} in base 16).`
        : `Add the values of the active switches: ${activePowers.join(' + ')} = ${value} (written as ${hexDisplay} in base 16).`;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Count the switched-on columns',
      result: activeCountLabel,
      detail: switchDetail,
    },
    {
      label: 'Write the switches as 1s and 0s',
      result: nibbleDisplay,
      detail: `Write 1 for each switch that is on and 0 for each switch that is off, reading left to right in two groups of 4: ${nibbleDisplay}.`,
    },
    {
      label: 'Add the active values',
      result: String(value),
      detail: sumDetail,
    },
  ];

  const summaryFormula =
    activePowers.length === 0
      ? 'With all switches off, the total is 0'
      : `All switched-on column values add up to ${value}`;

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={summaryFormula}
          summaryValue={String(value)}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title', { defaultValue: 'Binary' })}</h2>
          <FUIButton variant="outline" onClick={() => setValue(0)}>
            {t('clear', { ns: 'common' })}
          </FUIButton>
        </div>

        <div className={styles.bulbContainer}>
          {BIT_POWERS.map((bit) => (
            <BitBulb
              key={bit}
              value={bit}
              active={activePowers.includes(bit)}
              onClick={() => toggleBit(bit)}
            />
          ))}
        </div>

        <div className={styles.resultArea}>
          <div className={styles.label}>
            {t('result_label', { ns: 'common', defaultValue: 'Result' })}
          </div>
          <div className={styles.valueDisplay}>{value}</div>
          <div className={styles.metaRow}>
            <span className={styles.metaPill}>0b{nibbleDisplay}</span>
            <span className={styles.metaPill}>0x{hexDisplay}</span>
          </div>
          <div className={styles.equation}>
            {activePowers.length > 0 ? `${activePowers.join(' + ')} = ${value}` : '0 = 0'}
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
