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
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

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

  const yearRemainder = y % 19;
  const golden = yearRemainder + 1;
  const century = Math.floor(y / 100);
  const solar = Math.floor((3 * century) / 4) - 12;
  const lunar = Math.floor((8 * century + 5) / 25) - 5;
  const centuryAdjustment = lunar - solar;
  const rawEpact = 11 * yearRemainder;
  const julianEpact = rawEpact % 30;
  let epact = (julianEpact + centuryAdjustment) % 30;
  if (epact < 0) epact += 30;
  const monthOffset = MONTH_OFFSETS[m - 1];
  const monthName = MONTH_NAMES[m - 1] ?? `Month ${m}`;
  const rawTotal = epact + d + monthOffset;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Find the 19-year cycle number',
      result: `Year ${golden} of 19`,
      detail: `Moon phases repeat on roughly the same calendar dates every 19 years. Dividing ${y} by 19 leaves a remainder of ${yearRemainder}, and adding 1 places ${y} at year ${golden} of the cycle.`,
    },
    {
      label: "Estimate the moon's age on January 1",
      result: `${epact} ${epact === 1 ? 'day' : 'days'}`,
      detail: `Multiply ${yearRemainder} by 11 (${rawEpact}), keep the remainder after dividing by 30 (${julianEpact}), then apply the ${century}00s calendar adjustment (${centuryAdjustment >= 0 ? `+${centuryAdjustment}` : centuryAdjustment}) to get ${epact} days.`,
    },
    {
      label: 'Add the date and month offset',
      result: `Day ${age} of 29.5`,
      detail: `Start from ${epact} days on January 1, add day ${d} and ${monthName}'s offset (+${monthOffset}) for ${rawTotal}.${rawTotal >= 30 ? ` Subtract 30 for a full lunar month to land on day ${age}.` : ` That lands on day ${age} of the 29.5-day cycle.`}`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`Day ${age} of the 29.5-day lunar cycle`}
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
