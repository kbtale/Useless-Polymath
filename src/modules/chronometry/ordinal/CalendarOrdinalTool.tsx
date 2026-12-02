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

    breakdownSteps.push(
      {
        label: 'Check leap year',
        input: `Year ${y}`,
        result: leap ? '366 days' : '365 days',
        detail: leap
          ? 'Divisible by 4 (and leap rules met), so February has 29 days'
          : 'Common year, so February has 28 days',
      },
      {
        label: 'Sum completed months',
        input: safeMonth === 1 ? 'Month 1 (no prior months)' : `Months 1..${safeMonth - 1}`,
        result: `${priorSum} days`,
        detail:
          priorMonths.length > 0 ? `${priorMonths.join(' + ')} = ${priorSum}` : '0 prior days',
      },
      {
        label: 'Add day of month',
        input: `Day ${safeDay}`,
        result: `Day ${result.ordinal}`,
        detail: `${priorSum} + ${safeDay} = ${result.ordinal} (${result.remaining} remaining, ${result.percentage}%)`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        hasValidNumbers ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${result.ordinal} / ${result.totalDays} (${result.percentage}%)`}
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
              <div className={styles.fill} style={{ width: `${result.percentage}%` }} />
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
