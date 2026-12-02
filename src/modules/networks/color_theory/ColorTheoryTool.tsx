import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './ColorTheory.module.scss';
import { rgbToHex } from './logic';

const getDominantChannel = (r: number, g: number, b: number): string => {
  if (r === g && g === b) {
    if (r === 0) return 'Black';
    if (r === 255) return 'White';
    return 'Neutral grey';
  }
  const maxVal = Math.max(r, g, b);
  const leaders: string[] = [];
  if (r === maxVal) leaders.push('Red');
  if (g === maxVal) leaders.push('Green');
  if (b === maxVal) leaders.push('Blue');
  if (leaders.length === 2) {
    const mix =
      leaders.includes('Red') && leaders.includes('Green')
        ? 'Yellow'
        : leaders.includes('Green') && leaders.includes('Blue')
          ? 'Cyan'
          : 'Magenta';
    return `${leaders.join(' and ')} (${mix})`;
  }
  return leaders[0];
};

export const ColorTheoryTool: React.FC = () => {
  const { t } = useTranslation('color_theory');
  const [r, setR] = useState(100);
  const [g, setG] = useState(149);
  const [b, setB] = useState(237);

  const hex = rgbToHex(r, g, b);

  const rHex = r.toString(16).toUpperCase().padStart(2, '0');
  const gHex = g.toString(16).toUpperCase().padStart(2, '0');
  const bHex = b.toString(16).toUpperCase().padStart(2, '0');

  const rPct = Math.round((r / 255) * 100);
  const gPct = Math.round((g / 255) * 100);
  const bPct = Math.round((b / 255) * 100);

  const luminance = Math.round(((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * 100);
  const dominant = getDominantChannel(r, g, b);
  const brightnessDetail =
    r === g && g === b
      ? r === 0
        ? 'All three color sliders are at 0, which gives pure black at 0% brightness.'
        : r === 255
          ? 'All three color sliders are at full strength (255), which gives pure white at 100% brightness.'
          : `All three sliders match equally, creating a neutral grey at ${luminance}% brightness (${luminance >= 50 ? 'a light shade' : 'a dark shade'}).`
      : `Human eyes notice Green light the most and Blue the least. Weighting the three sliders puts this color at ${luminance}% brightness (${luminance >= 50 ? 'a light swatch' : 'a dark swatch'}), led by ${dominant}.`;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Turn each color into a hex pair',
      result: `${rHex} ${gHex} ${bHex}`,
      detail: `Computers write colors as three 2-digit base-16 pairs for Red, Green, and Blue. Divide each number (0 to 255) by 16 for its first character and use the remainder for the second: Red ${r} becomes ${rHex}, Green ${g} becomes ${gHex}, and Blue ${b} becomes ${bHex}.`,
    },
    {
      label: 'Join the pairs into a hex code',
      result: hex,
      detail: `Place a # in front of the three pairs to build ${hex}. Out of full brightness (255), this color uses ${rPct}% Red, ${gPct}% Green, and ${bPct}% Blue.`,
    },
    {
      label: 'Check brightness and main hue',
      result: `${luminance}% bright`,
      detail: brightnessDetail,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`Red ${r}, Green ${g}, Blue ${b}`}
          summaryValue={hex}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.flexRow}>
            <div className={styles.colorPreview} style={{ backgroundColor: hex }}>
              <span className={styles.hexDisplay}>{hex}</span>
            </div>

            <div className={styles.controls}>
              <div className={styles.sliderGroup}>
                <label htmlFor="color-tool-r" className={styles.labelRed}>
                  {t('label_red')} ({r})
                </label>
                <CoreSlider id="color-tool-r" min={0} max={255} value={r} onChange={setR} />
              </div>
              <div className={styles.sliderGroup}>
                <label htmlFor="color-tool-g" className={styles.labelGreen}>
                  {t('label_green')} ({g})
                </label>
                <CoreSlider id="color-tool-g" min={0} max={255} value={g} onChange={setG} />
              </div>
              <div className={styles.sliderGroup}>
                <label htmlFor="color-tool-b" className={styles.labelBlue}>
                  {t('label_blue')} ({b})
                </label>
                <CoreSlider id="color-tool-b" min={0} max={255} value={b} onChange={setB} />
              </div>
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
