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

  const formatTemp = (val: number): string =>
    Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');

  const scaledC = (celsius * 9) / 5;
  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Quick head trick',
      result: `${Math.round(fMental)}°F`,
      detail: `Double ${celsius}°C to get ${celsius * 2}, then add 30 for a fast estimate of ${Math.round(fMental)}°F.`,
    },
    {
      label: 'Exact conversion',
      result: `${formatTemp(fExact)}°F`,
      detail: `For the exact value, multiply ${celsius}°C by 1.8 (${formatTemp(scaledC)}) and add 32 to get ${formatTemp(fExact)}°F.`,
    },
    {
      label: 'How close the shortcut is',
      result: diff === 0 ? 'Spot-on' : `Off by ${formatTemp(diff)}°F`,
      detail:
        diff === 0
          ? 'The quick head trick matches the exact temperature here. It is always spot-on at 10°C (50°F).'
          : `The shortcut is ${diff <= 4 ? 'just ' : ''}${formatTemp(diff)}°F off here. It is spot-on at 10°C (50°F) and drifts slightly farther away from there.`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`${celsius}°C equals ${formatTemp(fExact)}°F (quick estimate: ${Math.round(fMental)}°F)`}
          summaryValue={`${formatTemp(fExact)}°F`}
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
                <div
                  className={styles.fill}
                  style={{ transform: `scaleY(${percentC / 100})` }}
                />
              </div>
              <span className={styles.valueDisplay}>{Math.round(celsius)}°C</span>
            </div>

            <div className={styles.scale}>
              <span className={styles.label}>{t('label_fahrenheit')}</span>
              <div className={styles.track} aria-hidden="true">
                <div
                  className={styles.fill}
                  style={{ transform: `scaleY(${percentF / 100})` }}
                />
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
