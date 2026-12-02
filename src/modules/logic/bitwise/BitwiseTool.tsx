import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBitRow } from '@/components/core/CoreBitRow';
import { CoreSelect } from '@/components/core/CoreSelect';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Bitwise.module.scss';
import type { BitwiseOperation } from './logic';
import { calculateBitwise, OPERATIONS } from './logic';

export const BitwiseTool: React.FC = () => {
  const { t } = useTranslation(['bitwise', 'common']);

  const [valA, setValA] = useState(0);
  const [valB, setValB] = useState(0);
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

  return (
    <FUIGlassPanel className={styles.panel}>
      <h2 className={styles.title}>{t('title')}</h2>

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
              {t('input_a')} ({valA})
            </div>
            <CoreBitRow value={valA} onChange={setValA} bits={8} interactive={true} />
          </div>

          <div className={styles.operatorDisplay}>
            {OPERATIONS.find((o) => o.value === op)?.label.split(' ')[0]}
          </div>

          {!isUnary && (
            <div className={styles.bitRowWrapper}>
              <div className={styles.sectionTitle}>
                {isShift ? t('shift_amount') : t('input_b')} ({effectiveB})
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
              {t('result')} ({result})
            </div>
            <CoreBitRow value={result} onChange={() => {}} bits={8} interactive={false} />
          </div>
        </div>
      </div>
    </FUIGlassPanel>
  );
};
