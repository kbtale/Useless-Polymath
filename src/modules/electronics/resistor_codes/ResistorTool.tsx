import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreSelect } from '@/components/core/CoreSelect';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { BAND_COLORS, calculateResistance, formatOhms } from './logic';
import styles from './ResistorCodes.module.scss';

export const ResistorTool: React.FC = () => {
  const { t } = useTranslation('resistor_codes');
  const [mode, setMode] = useState<4 | 5>(4);
  const [bands, setBands] = useState<string[]>(['brown', 'black', 'red', 'gold']);

  const resetBands = (m: 4 | 5) => {
    setMode(m);
    setBands(
      m === 4 ? ['brown', 'black', 'red', 'gold'] : ['brown', 'black', 'black', 'brown', 'brown'],
    );
  };

  const updateBand = (index: number, color: string) => {
    const newBands = [...bands];
    newBands[index] = color;
    setBands(newBands);
  };

  const { value, tolerance, multiplier } = calculateResistance(bands, mode);

  const bandMeta =
    mode === 4
      ? [
          { id: 'digit-1', label: 'Band 1' },
          { id: 'digit-2', label: 'Band 2' },
          { id: 'multiplier', label: 'Multiplier' },
          { id: 'tolerance', label: 'Tolerance' },
        ]
      : [
          { id: 'digit-1', label: 'Band 1' },
          { id: 'digit-2', label: 'Band 2' },
          { id: 'digit-3', label: 'Band 3' },
          { id: 'multiplier', label: 'Multiplier' },
          { id: 'tolerance', label: 'Tolerance' },
        ];

  const getBand = (name: string) => BAND_COLORS.find((c) => c.name === name);
  const getHex = (name: string) => getBand(name)?.hex ?? '#ccc';

  const digitCount = mode === 4 ? 2 : 3;
  const digitBands = bands.slice(0, digitCount);
  const digitValues = digitBands.map((c) => getBand(c)?.value ?? 0);
  const significantDigits =
    mode === 4
      ? digitValues[0] * 10 + digitValues[1]
      : digitValues[0] * 100 + digitValues[1] * 10 + digitValues[2];
  const multiplierColor = bands[digitCount];
  const toleranceColor = bands[digitCount + 1];
  const minOhms = value * (1 - tolerance / 100);
  const maxOhms = value * (1 + tolerance / 100);

  const digitPairs = digitBands.map((c, idx) => `${t(`color_${c}`)} (${digitValues[idx]})`);
  const digitListText =
    digitPairs.length === 2
      ? `${digitPairs[0]} and ${digitPairs[1]}`
      : `${digitPairs[0]}, ${digitPairs[1]}, and ${digitPairs[2]}`;
  const multiplierText = multiplier >= 1 ? multiplier.toLocaleString() : String(multiplier);
  const ohmsDetail =
    value >= 1000 ? `${value.toLocaleString()} ohms (${formatOhms(value)})` : formatOhms(value);

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Read the digit bands',
      result: String(significantDigits),
      detail: `Read the first ${digitCount} colored bands as digits side by side: ${digitListText} form ${significantDigits}.`,
    },
    {
      label: 'Apply the multiplier band',
      result: formatOhms(value),
      detail: `Multiply by the multiplier band: ${t(`color_${multiplierColor}`)} means multiply by ${multiplierText}, turning ${significantDigits} into ${ohmsDetail}.`,
    },
    {
      label: 'Check the tolerance band',
      result: `±${tolerance}%`,
      detail: `The ${t(`color_${toleranceColor}`)} tolerance band means the real resistance can vary by ±${tolerance}% (between ${formatOhms(minOhms)} and ${formatOhms(maxOhms)}).`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`${significantDigits} × ${multiplierText} ohms (±${tolerance}%)`}
          summaryValue={`${formatOhms(value)} ±${tolerance}%`}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.modeToggle}>
            <FUIButton onClick={() => resetBands(4)} variant={mode === 4 ? 'solid' : 'outline'}>
              {t('label_bands_4')}
            </FUIButton>
            <FUIButton onClick={() => resetBands(5)} variant={mode === 5 ? 'solid' : 'outline'}>
              {t('label_bands_5')}
            </FUIButton>
          </div>

          <div className={styles.resistorDisplay}>
            <svg viewBox="0 0 400 150">
              <title>Resistor color band diagram</title>
              <path d="M0,75 L50,75 M350,75 L400,75" stroke="#999" strokeWidth="10" />
              <path
                d="M50,40 Q50,25 75,25 L325,25 Q350,25 350,40 L350,110 Q350,125 325,125 L75,125 Q50,125 50,110 Z"
                fill="#E8D5B5"
                stroke="#333"
                strokeWidth="2"
              />
              {bands.map((color, i) => {
                let x = 0;
                if (mode === 4) {
                  if (i < 3) x = 100 + i * 40;
                  else x = 300;
                } else {
                  if (i < 4) x = 90 + i * 40;
                  else x = 310;
                }

                return (
                  <rect
                    key={bandMeta[i].id}
                    x={x}
                    y="25"
                    width="15"
                    height="100"
                    fill={getHex(color)}
                    stroke="rgba(0,0,0,0.2)"
                  />
                );
              })}
            </svg>
          </div>

          <div className={styles.controls}>
            {bands.map((color, i) => {
              const selectId = `resistor-band-${bandMeta[i].id}`;
              return (
                <div key={bandMeta[i].id} className={styles.controlGroup}>
                  <label htmlFor={selectId} className={styles.bandLabel}>
                    {bandMeta[i].label}
                  </label>
                  <CoreSelect
                    id={selectId}
                    aria-label={bandMeta[i].label}
                    value={color}
                    onChange={(val) => updateBand(i, val)}
                    options={BAND_COLORS.filter((c) => {
                      if (i < digitCount) return c.value !== null;
                      if (i === digitCount) return c.multipliers[mode] !== undefined;
                      if (i === digitCount + 1) return c.tolerance !== null;
                      return true;
                    }).map((c) => ({
                      value: c.name,
                      label: t(`color_${c.name}`),
                    }))}
                    className={styles.colorSelect}
                  />
                  <div className={styles.bandSwatch} style={{ background: getHex(color) }} />
                </div>
              );
            })}
          </div>

          <div className={styles.result}>
            <div className={styles.value}>{formatOhms(value)}</div>
            <div className={styles.tol}>±{tolerance}%</div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
