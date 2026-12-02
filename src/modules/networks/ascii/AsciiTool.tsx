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
  { label: "' ' (Space)", code: 32 },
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
    const offsetSign = offset >= 0 ? '+' : '-';
    const hex = `0x${parsedCode.toString(16).toUpperCase().padStart(2, '0')}`;
    const bin = parsedCode.toString(2).padStart(8, '0');
    const displayChar = char === ' ' ? 'SPACE' : char || '?';

    const isUpper = parsedCode >= 65 && parsedCode <= 90;
    const isLower = parsedCode >= 97 && parsedCode <= 122;
    const toggledCode = isUpper ? parsedCode + 32 : isLower ? parsedCode - 32 : null;
    const toggledChar = toggledCode !== null ? String.fromCharCode(toggledCode) : null;

    breakdownSteps.push(
      {
        label: 'Nearest anchor landmark',
        input: `'${displayChar}'`,
        result: `${nearest.code} ${offsetSign} ${Math.abs(offset)}`,
        detail: `Nearest landmark ${nearest.label} = ${nearest.code}; apply offset ${offset >= 0 ? `+${offset}` : offset} to reach ${parsedCode}`,
      },
      {
        label: 'Multi-base encoding',
        input: `Dec ${parsedCode}`,
        result: hex,
        detail: `Dec: ${parsedCode} | Hex: ${hex} | 8-bit Binary: ${bin}`,
      },
      {
        label: 'Bit-5 (+/-32) case toggle',
        input: isUpper ? `${parsedCode} + 32` : isLower ? `${parsedCode} - 32` : 'Non-letter',
        result: toggledChar ? `'${toggledChar}' (${toggledCode})` : 'N/A',
        detail: isUpper
          ? `Set bit 5 (+32) to switch uppercase '${char}' to lowercase '${toggledChar}' (${toggledCode})`
          : isLower
            ? `Clear bit 5 (-32) to switch lowercase '${char}' to uppercase '${toggledChar}' (${toggledCode})`
            : 'Bit-5 (+/-32) case flipping applies only to A-Z (65-90) and a-z (97-122)',
      },
    );

    summaryFormula = `'${displayChar}' = ${hex} / ${bin}`;
    summaryValue = `Dec ${parsedCode}`;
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
