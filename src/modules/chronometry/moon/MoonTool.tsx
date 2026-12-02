import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreDateInput } from '@/components/core/CoreDateInput';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { getMoonPhase } from './logic';
import styles from './Moon.module.scss';

const MONTH_OFFSETS = [0, 2, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const MoonTool: React.FC = () => {
  const { t } = useTranslation(['moon', 'common']);
  const [day, setDay] = useState(new Date().getDate().toString().padStart(2, '0'));
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString().padStart(2, '0'));
  const [year, setYear] = useState(new Date().getFullYear().toString());

  const d = Math.min(Math.max(parseInt(day, 10) || 1, 1), 31);
  const m = Math.min(Math.max(parseInt(month, 10) || 1, 1), 12);
  const y = parseInt(year, 10) || 2000;

  const { age, phaseName, phaseIcon } = getMoonPhase(d, m, y);
  const phaseKey = phaseName.toLowerCase().replace(/ /g, '_');
  const translatedPhase = t(`phases.${phaseKey}`, { defaultValue: phaseName });

  const golden = (y % 19) + 1;
  const century = Math.floor(y / 100);
  const solar = Math.floor((3 * century) / 4) - 12;
  const lunar = Math.floor((8 * century + 5) / 25) - 5;
  const julianEpact = (11 * (golden - 1)) % 30;
  let epact = (julianEpact - solar + lunar) % 30;
  if (epact < 0) epact += 30;
  const monthOffset = MONTH_OFFSETS[m - 1];

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Golden number (19-year Metonic cycle)',
      input: `Year ${y}`,
      result: `G = ${golden}`,
      detail: `(${y} mod 19) + 1 = ${golden}`,
    },
    {
      label: 'Gregorian epact (Jan 1 moon age)',
      input: `Century ${century} (S=${solar}, L=${lunar})`,
      result: `E = ${epact}`,
      detail: `((11 * ${golden - 1}) mod 30 - ${solar} + ${lunar}) mod 30 = ${epact}`,
    },
    {
      label: 'Add day and month offset',
      input: `Day ${d}, Month ${m} (offset +${monthOffset})`,
      result: `Age ${age}d`,
      detail: `(${epact} + ${d} + ${monthOffset}) mod 30 = ${age} days into 29.5-day cycle`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`Lunar age ${age} / 29.5 days`}
          summaryValue={translatedPhase}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.inputRow}>
            <CoreDateInput
              day={day}
              month={month}
              year={year}
              setDay={setDay}
              setMonth={setMonth}
              setYear={setYear}
            />
          </div>

          <div className={styles.phaseHero}>
            <div className={styles.phaseIcon} aria-hidden="true">
              {phaseIcon}
            </div>
            <div className={styles.phaseName}>{translatedPhase}</div>
            <div className={styles.phaseAge}>
              {t('lunar_age', { age, defaultValue: `Lunar age: ${age} / 29.5 days` })}
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
