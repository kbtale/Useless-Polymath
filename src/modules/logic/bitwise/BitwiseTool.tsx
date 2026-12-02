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

const RULE_DETAILS: Record<BitwiseOperation, { symbol: string; rule: string }> = {
  AND: {
    symbol: '&',
    rule: 'Output bit is 1 only when both A and B bits are 1',
  },
  OR: {
    symbol: '|',
    rule: 'Output bit is 1 when either A or B bit (or both) is 1',
  },
  XOR: {
    symbol: '^',
    rule: 'Output bit is 1 only when A and B bits differ',
  },
  NOT: {
    symbol: '~',
    rule: 'Flips every bit (0 -> 1, 1 -> 0) and masks to 8 bits (& 0xFF)',
  },
  LSHIFT: {
    symbol: '<<',
    rule: 'Shifts bits left, fills right with 0, drops overflow past bit 7 (& 0xFF)',
  },
  RSHIFT: {
    symbol: '>>',
    rule: 'Logical right shift fills vacated left bits with 0',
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

  const inputStep: BreakdownStep = isUnary
    ? {
        label: 'Aligned 8-bit input',
        input: `A = ${valA} (${formatHex(valA)})`,
        result: nibA,
        detail: 'Unary operator ~ acts on all 8 bits of A from MSB (128) to LSB (1)',
      }
    : isShift
      ? {
          label: 'Aligned 8-bit input & shift',
          input: `A = ${valA} (${formatHex(valA)}), shift = ${effectiveB}`,
          result: `${nibA} ${meta.symbol} ${effectiveB}`,
          detail: `Shift count is constrained to 4 bits (0..15); shifting ${effectiveB} bit(s)`,
        }
      : {
          label: 'Aligned 8-bit inputs',
          input: `A = ${valA} (${formatHex(valA)}), B = ${effectiveB} (${formatHex(effectiveB)})`,
          result: `${nibA} ${meta.symbol} ${nibB}`,
          detail: `A: ${nibA} | B: ${nibB} (bit 7 = 128 down to bit 0 = 1)`,
        };

  const breakdownSteps: BreakdownStep[] = [
    inputStep,
    {
      label: 'Per-bit operation rule',
      input: `${op} (${meta.symbol})`,
      result: nibRes,
      detail: meta.rule,
    },
    {
      label: '8-bit masked result',
      input: 'Mask & 0xFF',
      result: `${result} (${hexRes})`,
      detail: `Binary: ${nibRes} | Hex: ${hexRes} | Decimal: ${result}`,
    },
  ];

  const summaryFormula = isUnary
    ? `~${nibA} = ${nibRes} (${hexRes})`
    : isShift
      ? `${nibA} ${meta.symbol} ${effectiveB} = ${nibRes} (${hexRes})`
      : `${nibA} ${meta.symbol} ${nibB} = ${nibRes} (${hexRes})`;

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={summaryFormula}
          summaryValue={`${result} (${hexRes})`}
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
