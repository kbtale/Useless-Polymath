import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import {
  BENCHMARKS,
  celsiusToFahrenheit,
  celsiusToFahrenheitMental,
  fahrenheitToCelsius,
} from './logic';
import styles from './Thermodynamics.module.scss';

export const ThermodynamicsTool: React.FC = () => {
  const { t } = useTranslation('thermodynamics');

  const [celsius, setCelsius] = useState<number>(20);

  const fExact = celsiusToFahrenheit(celsius);
  const fMental = celsiusToFahrenheitMental(celsius);
  const diff = Math.abs(fExact - fMental);
  const deviation = diff.toFixed(1);

  const handleFahrenheitChange = (f: number) => {
    setCelsius(Math.round(fahrenheitToCelsius(f)));
  };

  const handleBenchmark = (c: number) => {
    setCelsius(c);
  };

  const minC = -20;
  const maxC = 120;
  const percentC = Math.min(100, Math.max(0, ((celsius - minC) / (maxC - minC)) * 100));

  const minF = -4;
  const maxF = 248;
  const percentF = Math.min(100, Math.max(0, ((fExact - minF) / (maxF - minF)) * 100));

  const scaledC = (celsius * 9) / 5;
  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Mental shortcut (C * 2 + 30)',
      input: `${celsius}°C`,
      result: `${Math.round(fMental)}°F`,
      detail: `Double Celsius and add 30: (${celsius} * 2) + 30 = ${celsius * 2} + 30 = ${fMental}°F`,
    },
    {
      label: 'Exact conversion (C * 9 / 5 + 32)',
      input: `(${celsius} * 9 / 5) + 32`,
      result: `${fExact.toFixed(1)}°F`,
      detail: `${celsius} * 1.8 = ${scaledC.toFixed(1)}, then + 32 = ${fExact.toFixed(1)}°F`,
    },
    {
      label: 'Deviation check',
      input: `|${fExact.toFixed(1)} - ${fMental.toFixed(1)}|`,
      result: diff === 0 ? '0.0°F (Exact)' : `±${deviation}°F`,
      detail:
        diff === 0
          ? 'Mental shortcut matches exact Fahrenheit at 10°C = 50°F'
          : 'Error grows by 0.2°F per °C away from 10°C (where 10°C = 50°F is exact)',
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`${celsius}°C = ${fExact.toFixed(1)}°F (mental ~${Math.round(fMental)}°F)`}
          summaryValue={`${fExact.toFixed(1)}°F`}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.thermometerWrapper}>
            <div className={styles.scale}>
              <span className={styles.label}>{t('label_celsius')}</span>
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} style={{ height: `${percentC}%` }} />
              </div>
              <span className={styles.valueDisplay}>{Math.round(celsius)}°C</span>
            </div>

            <div className={styles.scale}>
              <span className={styles.label}>{t('label_fahrenheit')}</span>
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} style={{ height: `${percentF}%` }} />
              </div>
              <span className={styles.valueDisplay}>{Math.round(fExact)}°F</span>
            </div>
          </div>

          <div className={styles.slidersGroup}>
            <CoreSlider
              id="thermo-celsius-slider"
              label={t('label_celsius')}
              unit="°C"
              min={minC}
              max={maxC}
              value={celsius}
              onChange={setCelsius}
            />
            <CoreSlider
              id="thermo-fahrenheit-slider"
              label={t('label_fahrenheit')}
              unit="°F"
              min={minF}
              max={maxF}
              value={Math.round(fExact)}
              onChange={handleFahrenheitChange}
            />
          </div>

          <div className={styles.comparison}>
            <div className={styles.compItem}>
              <span className={styles.compLabel}>{t('label_mental_math')}</span>
              <span className={clsx(styles.compValue, styles.mental)}>{Math.round(fMental)}°F</span>
            </div>
            <div className={styles.compItem}>
              <span className={styles.compLabel}>{t('label_exact')}</span>
              <span className={clsx(styles.compValue, styles.exact)}>{fExact.toFixed(1)}°F</span>
            </div>
            <div className={styles.compItem}>
              <span className={styles.compLabel}>{t('label_deviation')}</span>
              <span className={clsx(styles.compValue, styles.deviation)}>{deviation}°F</span>
            </div>
          </div>

          <div className={styles.benchmarks}>
            {BENCHMARKS.map((b) => (
              <FUIButton
                key={b.celsius}
                onClick={() => handleBenchmark(b.celsius)}
                variant={celsius === b.celsius ? 'solid' : 'outline'}
              >
                {t(b.labelKey)} ({b.celsius}°)
              </FUIButton>
            ))}
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
