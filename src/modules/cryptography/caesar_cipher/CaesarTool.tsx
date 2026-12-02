import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Caesar.module.scss';
import { encrypt } from './logic';

const truncatePreview = (text: string, max = 18): string => {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max)}...`;
};

export const CaesarTool: React.FC = () => {
  const { t } = useTranslation(['caesar_cipher', 'common']);
  const [input, setInput] = useState('HELLO');
  const [shift, setShift] = useState(3);

  const output = encrypt(input, shift);
  const inverseShift = (26 - (shift % 26)) % 26;
  const alphaChars = input.toUpperCase().match(/[A-Z]/g) || [];
  const sampleChars = alphaChars.slice(0, 5);

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (input.trim().length > 0) {
    const indexPairs = sampleChars.map((char) => `${char}=${char.charCodeAt(0) - 65}`).join(', ');

    const shiftTraces = sampleChars
      .map((char) => {
        const p = char.charCodeAt(0) - 65;
        const raw = p + shift;
        const mod = raw % 26;
        const outChar = String.fromCharCode(mod + 65);
        return raw >= 26
          ? `${char}(${p}) + ${shift} = ${raw} mod 26 = ${mod} -> ${outChar}`
          : `${char}(${p}) + ${shift} = ${mod} -> ${outChar}`;
      })
      .join('; ');

    breakdownSteps.push(
      {
        label: 'Alphabet indexing (A=0..Z=25)',
        input: sampleChars.length > 0 ? sampleChars.join(', ') : 'No A-Z letters',
        result: `${alphaChars.length} ${alphaChars.length === 1 ? 'letter' : 'letters'}`,
        detail:
          sampleChars.length > 0
            ? `${indexPairs}${alphaChars.length > sampleChars.length ? ', ...' : ''}. Non-letters stay unchanged.`
            : 'Only letters A-Z are shifted; digits, spaces, and punctuation pass through unchanged.',
      },
      {
        label: 'Modular shift (P + k) mod 26',
        input: `k = +${shift}`,
        result: `A -> ${encrypt('A', shift)}`,
        detail:
          sampleChars.length > 0
            ? `${shiftTraces}${alphaChars.length > sampleChars.length ? '; ...' : ''}`
            : `Rule: E(P) = (P + ${shift}) mod 26 (ROT${shift}).`,
      },
      {
        label: 'Inverse decryption shift (26 - k)',
        input: `k = ${shift}`,
        result: `+${inverseShift} (ROT${inverseShift})`,
        detail: `(26 - ${shift}) mod 26 = ${inverseShift}. Shifting "${truncatePreview(output, 14)}" forward by ${inverseShift} recovers "${truncatePreview(input, 14)}".`,
      },
    );

    summaryFormula = `E(P) = (P + ${shift}) mod 26`;
    summaryValue = truncatePreview(output, 22);
  }

  return (
    <ModuleWorkbench
      breakdown={
        breakdownSteps.length > 0 ? (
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
          <div className={styles.controls}>
            <label htmlFor="caesar-shift" className={styles.label}>
              {t('shift_key')}
              <span className={styles.shiftValue}>{shift}</span>
            </label>
            <CoreSlider id="caesar-shift" min={0} max={25} value={shift} onChange={setShift} />
            <div className={styles.shiftDisplay}>
              A -&gt; {encrypt('A', shift)} (ROT{shift})
            </div>
          </div>

          <div className={styles.ioSection}>
            <div className={styles.column}>
              <label htmlFor="caesar-plain-input" className={styles.label}>
                {t('plaintext')}
              </label>
              <CoreBaseInput
                id="caesar-plain-input"
                value={input}
                onChangeValue={setInput}
                placeholder="HELLO WORLD"
                allowedChars={/[a-zA-Z0-9\s.,!?-]/}
                transformToUpper={true}
              />
            </div>

            <div className={styles.arrow} aria-hidden="true">
              <span className={styles.arrowPill}>+{shift}</span>
            </div>

            <div className={styles.column}>
              <label htmlFor="caesar-cipher-input" className={styles.label}>
                {t('ciphertext')}
              </label>
              <CoreBaseInput
                id="caesar-cipher-input"
                value={output}
                onChangeValue={() => {}}
                readOnly
                placeholder={encrypt('HELLO WORLD', shift)}
              />
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
