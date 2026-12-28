import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreDateInput } from '@/components/core/CoreDateInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { getDaysInMonth, getOrdinalDate, isLeapYear } from './logic';
import styles from './Ordinal.module.scss';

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

export const CalendarOrdinalTool: React.FC = () => {
  const { t } = useTranslation(['ordinal', 'common']);
  const [day, setDay] = useState('15');
  const [month, setMonth] = useState('03');
  const [year, setYear] = useState('2025');
  const [result, setResult] = useState(() => getOrdinalDate(15, 3, 2025));

  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);

  const handleCalculate = () => {
    if (Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y)) return;
    setResult(getOrdinalDate(d, m, y));
  };

  const handleClear = () => {
    setDay('');
    setMonth('');
    setYear('');
    setResult(null as unknown as ReturnType<typeof getOrdinalDate>);
  };

  const hasValidNumbers = !Number.isNaN(d) && !Number.isNaN(m) && !Number.isNaN(y) && result;
  const breakdownSteps: BreakdownStep[] = [];
  if (hasValidNumbers) {
    const safeMonth = Math.min(Math.max(1, m), 12);
    const leap = isLeapYear(y);
    const priorMonths: number[] = [];
    for (let i = 1; i < safeMonth; i++) {
      priorMonths.push(getDaysInMonth(i, y));
    }
    const priorSum = priorMonths.reduce((acc, v) => acc + v, 0);
    const safeDay = Math.min(Math.max(1, d), getDaysInMonth(safeMonth, y));
    const monthName = MONTH_NAMES[safeMonth - 1] ?? `Month ${safeMonth}`;

    breakdownSteps.push(
      {
        label: 'Check if it is a leap year',
        result: leap ? '366 days' : '365 days',
        detail: leap
          ? `${y} is a leap year, so February has 29 days and the full year has 366 days.`
          : `${y} is a regular year, so February has 28 days and the full year has 365 days.`,
      },
      {
        label: 'Count all finished months before this one',
        result: `${priorSum} days`,
        detail:
          priorMonths.length > 0
            ? `Add the days in every full month before ${monthName}: ${priorMonths.join(' + ')} = ${priorSum} days.`
            : `${monthName} is the first month of the year, so there are 0 earlier days to add.`,
      },
      {
        label: 'Add the day of the month',
        result: `Day ${result.ordinal}`,
        detail: `Add ${safeDay} to ${priorSum} to get day ${result.ordinal} of the year. That leaves ${result.remaining} days remaining (${result.percentage}% through the year).`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidNumbers ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${result.percentage}% of ${y} complete (${result.remaining} days left)`}
            summaryValue={`Day ${result.ordinal}`}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('tool_title')}</h2>
        </div>

        <label htmlFor="ordinal-date-input" className={styles.label}>
          {t('target_date', { ns: 'common' })}
        </label>

        <div className={styles.dateInputContainer}>
          <CoreDateInput
            id="ordinal-date-input"
            day={day}
            month={month}
            year={year}
            setDay={setDay}
            setMonth={setMonth}
            setYear={setYear}
          />
        </div>

        <div className={styles.buttonGroup}>
          <FUIButton onClick={handleClear} variant="outline">
            {t('clear', { ns: 'common' })}
          </FUIButton>
          <FUIButton onClick={handleCalculate} variant="solid">
            {t('calculate', { ns: 'common' })}
          </FUIButton>
        </div>

        {result && (
          <div className={styles.resultContainer}>
            <div className={styles.resultRow}>
              <span className={styles.key}>{t('ordinal_day')}</span>
              <span className={styles.value}>
                {t('days', { ns: 'ordinal', defaultValue: 'Day' })} {result.ordinal}
              </span>
            </div>
            <div className={styles.resultRow}>
              <span className={styles.key}>{t('remaining')}</span>
              <span className={styles.value}>
                {result.remaining} {t('days')}
              </span>
            </div>
            <div className={styles.resultRow}>
              <span className={styles.key}>{t('year_progress')}</span>
              <span className={styles.value}>{result.percentage}%</span>
            </div>

            <div className={styles.progressBar}>
              <div
                className={styles.fill}
                style={{ transform: `scaleX(${Number(result.percentage) / 100})` }}
              />
              <div className={styles.text}>
                {result.percentage}% {t('complete')}
              </div>
            </div>
          </div>
        )}
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
