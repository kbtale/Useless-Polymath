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
  const highNibbleDec = parseInt(highNibble, 2);
  const lowNibbleDec = parseInt(lowNibble, 2);
  const hexDisplay = value.toString(16).toUpperCase().padStart(2, '0');

  const toggleBit = (bitValue: number) => {
    if (activePowers.includes(bitValue)) {
      setValue((v) => v - bitValue);
    } else {
      setValue((v) => v + bitValue);
    }
  };

  const activeWeightTerms = BIT_POWERS.map((power, index) => {
    const exp = 7 - index;
    return activePowers.includes(power) ? `1*2^${exp} (${power})` : null;
  }).filter((term): term is string => term !== null);

  const breakdownSteps: BreakdownStep[] = [
    {
      label: '8-bit binary (nibbles)',
      input: `Decimal ${value}`,
      result: nibbleDisplay,
      detail: `High nibble ${highNibble} (${highNibbleDec} * 16 = ${highNibbleDec * 16}), low nibble ${lowNibble} (${lowNibbleDec})`,
    },
    {
      label: 'Active positional weights',
      input: 'b_i * 2^i',
      result: `${activePowers.length} / 8 bits`,
      detail:
        activeWeightTerms.length > 0
          ? activeWeightTerms.join(' + ')
          : 'All 8 bits are 0 (no active weights)',
    },
    {
      label: 'Sum of active powers',
      input: activePowers.length > 0 ? activePowers.join(' + ') : '0',
      result: String(value),
      detail: `0b${binaryStr} = 0x${hexDisplay} = ${value}`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`0b${nibbleDisplay} = ${activePowers.length > 0 ? activePowers.join(' + ') : '0'}`}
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
