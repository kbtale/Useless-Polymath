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
  const sampleChars = alphaChars.slice(0, 2);

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (input.trim().length > 0) {
    const wrappedChar =
      shift > 0 ? alphaChars.find((char) => char.charCodeAt(0) - 65 + shift >= 26) : undefined;
    const spotsWord = shift === 1 ? 'spot' : 'spots';
    const lettersWord = shift === 1 ? 'letter' : 'letters';

    let shiftDetail: string;
    if (shift === 0) {
      shiftDetail =
        'With a shift of 0, every letter stays right where it is and the message does not change.';
    } else if (sampleChars.length >= 2) {
      const first = sampleChars[0];
      const second = sampleChars[1];
      shiftDetail = `Move each letter forward by ${shift} ${spotsWord} in the alphabet. For example, ${first} moves ${shift} ${lettersWord} forward to ${encrypt(first, shift)}, and ${second} moves to ${encrypt(second, shift)}.`;
    } else if (sampleChars.length === 1) {
      const first = sampleChars[0];
      shiftDetail = `Move each letter forward by ${shift} ${spotsWord} in the alphabet. Here, ${first} moves ${shift} ${lettersWord} forward to ${encrypt(first, shift)}.`;
    } else {
      shiftDetail = `Only letters from A to Z get moved forward by ${shift} ${spotsWord}. Numbers, spaces, and punctuation stay as they are.`;
    }

    let wrapDetail: string;
    if (shift === 0) {
      wrapDetail =
        'Because no letters move, nothing passes Z and any spaces or punctuation stay untouched.';
    } else if (wrappedChar) {
      wrapDetail = `If shifting pushes past Z, wrap straight back around to A. Here, ${wrappedChar} passes Z and lands on ${encrypt(wrappedChar, shift)}.`;
    } else {
      wrapDetail =
        'If shifting pushes past Z, wrap straight back around to A. None of your letters pass Z with this shift, and spaces or punctuation stay untouched.';
    }

    breakdownSteps.push(
      {
        label: 'Shift each letter forward',
        result: shift === 0 ? 'No shift' : `${shift} ${spotsWord} forward`,
        detail: shiftDetail,
      },
      {
        label: 'Wrap past Z back to A',
        result: wrappedChar
          ? `${wrappedChar} wraps to ${encrypt(wrappedChar, shift)}`
          : 'Loops A to Z',
        detail: wrapDetail,
      },
      {
        label: 'How to decode it back',
        result: shift === 0 ? 'Already plain' : `Back ${shift} (or forward ${inverseShift})`,
        detail:
          shift === 0
            ? 'Since the shift is 0, no decoding is needed to read the original message.'
            : `To decode "${truncatePreview(output, 16)}" back to "${truncatePreview(input, 16)}", shift each letter backward by ${shift} ${spotsWord} (or forward by ${inverseShift}).`,
      },
    );

    summaryFormula =
      shift === 0 ? 'No alphabet shift applied' : `Every letter shifted forward by ${shift}`;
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
