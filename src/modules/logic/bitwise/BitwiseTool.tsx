import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBitRow } from '@/components/core/CoreBitRow';
import { CoreSelect } from '@/components/core/CoreSelect';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Bitwise.module.scss';
import type { BitwiseOperation } from './logic';
import { calculateBitwise, OPERATIONS } from './logic';

const formatNibbles = (n: number): string => {
  const bin = (n & 0xff).toString(2).padStart(8, '0');
  return `${bin.slice(0, 4)} ${bin.slice(4)}`;
};

const formatHex = (n: number): string =>
  `0x${(n & 0xff).toString(16).toUpperCase().padStart(2, '0')}`;

const RULE_DETAILS: Record<BitwiseOperation, { name: string; stepLabel: string; rule: string }> = {
  AND: {
    name: 'AND',
    stepLabel: 'Apply the AND rule to each column',
    rule: 'Compare the two rows column by column: the result is 1 only when both top and bottom switches are 1.',
  },
  OR: {
    name: 'OR',
    stepLabel: 'Apply the OR rule to each column',
    rule: 'Compare the two rows column by column: the result is 1 whenever at least one of the two switches is 1.',
  },
  XOR: {
    name: 'XOR',
    stepLabel: 'Apply the XOR rule to each column',
    rule: 'Compare the two rows column by column: the result is 1 only when the two switches are different (one is 1 and the other is 0).',
  },
  NOT: {
    name: 'NOT',
    stepLabel: 'Flip every switch',
    rule: 'Turn every 0 into a 1 and every 1 into a 0 across all 8 columns.',
  },
  LSHIFT: {
    name: 'left shift',
    stepLabel: 'Slide every bit to the left',
    rule: 'Move each bit to the left, fill the empty spots on the right with 0, and drop any bits that slide past the 8th column.',
  },
  RSHIFT: {
    name: 'right shift',
    stepLabel: 'Slide every bit to the right',
    rule: 'Move each bit to the right, fill the empty spots on the left with 0, and drop any bits that slide off the right end.',
  },
};

export const BitwiseTool: React.FC = () => {
  const { t } = useTranslation(['bitwise', 'common']);

  const [valA, setValA] = useState(172);
  const [valB, setValB] = useState(90);
  const [op, setOp] = useState<BitwiseOperation>('AND');

  const isUnary = op === 'NOT';
  const isShift = op === 'LSHIFT' || op === 'RSHIFT';
  const effectiveB = isShift ? valB & 15 : valB;
  const result = calculateBitwise(valA, effectiveB, op);

  const handleOpChange = (nextVal: string) => {
    const nextOp = nextVal as BitwiseOperation;
    setOp(nextOp);
    if (nextOp === 'LSHIFT' || nextOp === 'RSHIFT') {
      setValB((prev) => prev & 15);
    }
  };

  const nibA = formatNibbles(valA);
  const nibB = formatNibbles(effectiveB);
  const nibRes = formatNibbles(result);
  const hexRes = formatHex(result);
  const meta = RULE_DETAILS[op];
  const shiftDirection = op === 'LSHIFT' ? 'left' : 'right';
  const shiftUnit = effectiveB === 1 ? 'place' : 'places';

  const inputStep: BreakdownStep = isUnary
    ? {
        label: 'Line up the 8 switches',
        result: nibA,
        detail: `Write Input A (${valA}) as 8 switches from 128 on the left down to 1 on the right: ${nibA}.`,
      }
    : isShift
      ? {
          label: 'Set the starting bits and shift count',
          result: `${effectiveB} ${shiftUnit}`,
          detail: `Start with Input A (${valA}), written in binary as ${nibA}, and slide all bits ${shiftDirection} by ${effectiveB} ${shiftUnit}.`,
        }
      : {
          label: 'Line up both numbers in binary',
          result: `${valA} and ${effectiveB}`,
          detail: `Write both numbers as 8 switches from 128 down to 1 so each column lines up: A is ${nibA} (${valA}) and B is ${nibB} (${effectiveB}).`,
        };

  const breakdownSteps: BreakdownStep[] = [
    inputStep,
    {
      label: meta.stepLabel,
      result: nibRes,
      detail: meta.rule,
    },
    {
      label: 'Read the resulting number',
      result: String(result),
      detail: `Add up the column values where the final pattern (${nibRes}) has a 1 to get ${result} in everyday decimal.`,
    },
  ];

  const summaryFormula = isUnary
    ? `Flipping all 8 switches of ${valA} gives ${result}`
    : isShift
      ? `Shifting ${valA} ${shiftDirection} by ${effectiveB} ${shiftUnit} gives ${result}`
      : `Combining ${valA} and ${effectiveB} with ${meta.name} gives ${result}`;

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={summaryFormula}
          summaryValue={String(result)}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.controlRow}>
            <div className={styles.controlField}>
              <CoreSelect
                label={t('operation', { defaultValue: 'OPERATION' })}
                options={OPERATIONS}
                value={op}
                onChange={handleOpChange}
              />
            </div>
          </div>

          <div className={styles.toolLayout}>
            <div className={styles.bitRowWrapper}>
              <div className={styles.sectionTitle}>
                {t('input_a')} ({valA} / {formatHex(valA)})
              </div>
              <CoreBitRow value={valA} onChange={setValA} bits={8} interactive={true} />
            </div>

            <div className={styles.operatorDisplay}>
              {OPERATIONS.find((o) => o.value === op)?.label}
            </div>

            {!isUnary && (
              <div className={styles.bitRowWrapper}>
                <div className={styles.sectionTitle}>
                  {isShift ? t('shift_amount') : t('input_b')} ({effectiveB}
                  {!isShift ? ` / ${formatHex(effectiveB)}` : ''})
                </div>
                <CoreBitRow
                  value={effectiveB}
                  onChange={setValB}
                  bits={isShift ? 4 : 8}
                  interactive={true}
                />
              </div>
            )}

            <div className={styles.resultWrapper}>
              <div className={styles.sectionTitle}>
                {t('result')} ({result} / {hexRes})
              </div>
              <CoreBitRow value={result} onChange={() => {}} bits={8} interactive={false} />
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
