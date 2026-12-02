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
import styles from './Ascii.module.scss';
import { charToCode, codeToChar, getPrintableAscii } from './logic';

const ASCII_ANCHORS = [
  { label: 'Space', code: 32 },
  { label: "'0'", code: 48 },
  { label: "'A'", code: 65 },
  { label: "'a'", code: 97 },
] as const;

export const AsciiTool: React.FC = () => {
  const { t } = useTranslation('ascii');
  const [char, setChar] = useState('A');
  const [code, setCode] = useState('65');

  const handleCharChange = (val: string) => {
    const c = val.slice(0, 1);
    setChar(c);
    setCode(c ? charToCode(c).toString() : '');
  };

  const handleCodeChange = (val: string) => {
    setCode(val);
    const num = parseInt(val, 10);
    setChar(codeToChar(num));
  };

  const tableData = getPrintableAscii();
  const parsedCode = parseInt(code, 10);
  const hasValidCode = !Number.isNaN(parsedCode) && parsedCode >= 0 && parsedCode <= 65535;

  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (hasValidCode) {
    const nearest = ASCII_ANCHORS.reduce((best, candidate) =>
      Math.abs(parsedCode - candidate.code) < Math.abs(parsedCode - best.code) ? candidate : best,
    );
    const offset = parsedCode - nearest.code;
    const absOffset = Math.abs(offset);
    const hexCode = parsedCode.toString(16).toUpperCase().padStart(2, '0');
    const bin = parsedCode.toString(2).padStart(8, '0');
    const displayChar = char === ' ' ? 'Space' : char || '?';
    const quotedChar = char === ' ' ? 'Space' : `'${displayChar}'`;

    const isUpper = parsedCode >= 65 && parsedCode <= 90;
    const isLower = parsedCode >= 97 && parsedCode <= 122;
    const toggledCode = isUpper ? parsedCode + 32 : isLower ? parsedCode - 32 : null;
    const toggledChar = toggledCode !== null ? String.fromCharCode(toggledCode) : null;

    const landmarkNote =
      offset === 0
        ? `${nearest.label} is one of those landmarks, sitting right at ${parsedCode}.`
        : offset > 0
          ? `Starting from ${nearest.label} (${nearest.code}), count ${absOffset} ${absOffset === 1 ? 'step' : 'steps'} forward to reach ${quotedChar} at ${parsedCode}.`
          : `Starting from ${nearest.label} (${nearest.code}), count ${absOffset} ${absOffset === 1 ? 'step' : 'steps'} backward to reach ${quotedChar} at ${parsedCode}.`;

    breakdownSteps.push(
      {
        label: 'Count from a landmark number',
        result: `Code ${parsedCode}`,
        detail: `Memorize four landmark numbers: Space is 32, digit '0' is 48, uppercase 'A' is 65, and lowercase 'a' is 97. ${landmarkNote}`,
      },
      {
        label: 'How computers store it',
        result: `Hex ${hexCode}`,
        detail: `Computers save ${quotedChar} as the number ${parsedCode}. Written in base-16 (hex) that is ${hexCode}, and as an 8-digit binary byte it is ${bin}.`,
      },
      {
        label: 'Switch letter case by 32',
        result: toggledChar ? `'${toggledChar}' (${toggledCode})` : 'Not a letter',
        detail: isUpper
          ? `Adding 32 switches an uppercase letter to lowercase. Here, '${char}' at ${parsedCode} plus 32 becomes '${toggledChar}' at ${toggledCode}.`
          : isLower
            ? `Subtracting 32 switches a lowercase letter to uppercase. Here, '${char}' at ${parsedCode} minus 32 becomes '${toggledChar}' at ${toggledCode}.`
            : "Adding 32 switches an uppercase letter to lowercase (for example, 'A' at 65 becomes 'a' at 97). This trick applies only to letters A through Z.",
      },
    );

    summaryFormula = `${quotedChar} is number ${parsedCode} (hex ${hexCode})`;
    summaryValue = String(parsedCode);
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidCode ? (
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
          <div className={styles.converter}>
            <div className={styles.inputGroup}>
              <label htmlFor="ascii-char-input">{t('label_char')}</label>
              <CoreBaseInput
                id="ascii-char-input"
                value={char}
                onChangeValue={handleCharChange}
                maxLength={1}
                className={styles.charInput}
              />
            </div>

            <div className={styles.arrow} aria-hidden="true">
              ⇄
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="ascii-code-input">{t('label_code')}</label>
              <CoreBaseInput
                id="ascii-code-input"
                value={code}
                onChangeValue={handleCodeChange}
                allowedChars={/^[0-9]*$/}
                maxLength={3}
                className={styles.codeInput}
              />
            </div>
          </div>

          <div className={styles.tableSection}>
            <h3 className={clsx(styles.label, styles.tableTitle)}>{t('label_table')}</h3>
            <div className={styles.grid}>
              {tableData.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={clsx(styles.cell, item.code.toString() === code && styles.active)}
                  onClick={() => handleCodeChange(item.code.toString())}
                >
                  <span className={styles.code}>{item.code}</span>
                  <span className={styles.char}>{item.char === ' ' ? 'SP' : item.char}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
