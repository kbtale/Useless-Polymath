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
import styles from './Doomsday.module.scss';
import { calculateDoomsdayWithLog, DAY_KEYS, type DoomsdayLog, isLeapYear } from './logic';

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

export const DoomsdayTool: React.FC = () => {
  const { t } = useTranslation(['doomsday', 'common']);
  const [day, setDay] = useState('12');
  const [month, setMonth] = useState('03');
  const [year, setYear] = useState('2025');
  const [activeDate, setActiveDate] = useState<{ y: number; m: number; d: number } | null>({
    y: 2025,
    m: 3,
    d: 12,
  });
  const [log, setLog] = useState<DoomsdayLog | null>(() => calculateDoomsdayWithLog(2025, 3, 12));

  const handleCalculate = () => {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y)) {
      setLog(null);
      setActiveDate(null);
      return;
    }

    setActiveDate({ y, m: Math.min(Math.max(1, m), 12), d: Math.min(Math.max(1, d), 31) });
    setLog(calculateDoomsdayWithLog(y, m, d));
  };

  const handleClear = () => {
    setDay('');
    setMonth('');
    setYear('');
    setActiveDate(null);
    setLog(null);
  };

  const dayName = (idx: number) =>
    t(`days.${DAY_KEYS[((idx % 7) + 7) % 7]}`, { ns: 'doomsday' });

  const weekdayLabel = log?.finalDayIndex !== undefined ? dayName(log.finalDayIndex) : null;

  const breakdownSteps: BreakdownStep[] = [];
  if (log && activeDate && weekdayLabel) {
    const century = Math.floor(activeDate.y / 100);
    const centuryAnchor = (((5 * (century % 4) + 2) % 7) + 7) % 7;
    const twoDigitYear = ((activeDate.y % 100) + 100) % 100;
    const dozens = Math.floor(twoDigitYear / 12);
    const remainder = twoDigitYear % 12;
    const leaps = Math.floor(remainder / 4);
    const yearDoomsday = (((centuryAnchor + dozens + remainder + leaps) % 7) + 7) % 7;
    const leap = isLeapYear(activeDate.y);
    const anchors = [leap ? 4 : 3, leap ? 29 : 28, 14, 4, 9, 6, 11, 8, 5, 10, 7, 12];
    const monthAnchor = anchors[activeDate.m - 1] ?? 4;
    const monthName = MONTH_NAMES[activeDate.m - 1] ?? `Month ${activeDate.m}`;
    const diff = activeDate.d - monthAnchor;
    const absDiff = Math.abs(diff);

    breakdownSteps.push(
      {
        label: t('step_century_anchor', { ns: 'doomsday', defaultValue: 'Century anchor' }),
        result: dayName(centuryAnchor),
        detail: `Every century starts on a fixed anchor weekday. For the ${century}00s, that anchor day is ${dayName(centuryAnchor)}.`,
      },
      {
        label: t('step_year_anchor', { ns: 'doomsday', defaultValue: 'Year anchor' }),
        result: dayName(yearDoomsday),
        detail: `Take the last two digits (${String(twoDigitYear).padStart(2, '0')}): 12 fits in ${dozens} ${dozens === 1 ? 'time' : 'times'}, with ${remainder} left over and ${leaps} leap ${leaps === 1 ? 'year' : 'years'} inside that remainder. Advancing ${dozens + remainder + leaps} days from ${dayName(centuryAnchor)} gives ${dayName(yearDoomsday)} for ${activeDate.y}.`,
      },
      {
        label: t('step_month_anchor', { ns: 'doomsday', defaultValue: 'Month anchor date' }),
        result: `${monthName} ${monthAnchor}`,
        detail: `In ${leap ? 'a leap year' : 'a regular year'}, the easy-to-remember anchor date for ${monthName} is ${monthName} ${monthAnchor}, which falls on ${dayName(yearDoomsday)}.`,
      },
      {
        label: t('step_summation', { ns: 'doomsday', defaultValue: 'Count to your date' }),
        result: weekdayLabel,
        detail:
          diff === 0
            ? `${monthName} ${activeDate.d} is the anchor date itself, so it falls directly on ${weekdayLabel}.`
            : `${monthName} ${activeDate.d} is ${absDiff} ${absDiff === 1 ? 'day' : 'days'} ${diff > 0 ? 'after' : 'before'} ${monthName} ${monthAnchor}. Counting ${absDiff} ${absDiff === 1 ? 'day' : 'days'} ${diff > 0 ? 'forward' : 'backward'} from ${dayName(yearDoomsday)} lands on ${weekdayLabel}.`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        log && activeDate && weekdayLabel ? (
          <CalculationBreakdown
            title={t('log_title')}
            steps={breakdownSteps}
            summaryLabel={t('final_result', { defaultValue: 'Final answer' })}
            summaryFormula={`${MONTH_NAMES[activeDate.m - 1]} ${activeDate.d}, ${activeDate.y} falls on`}
            summaryValue={weekdayLabel}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.inputPanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <label htmlFor="doomsday-date-input" className={styles.label}>
          {t('target_date', { ns: 'common' })}
        </label>

        <div className={styles.dateInputContainer}>
          <CoreDateInput
            id="doomsday-date-input"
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

        {log && weekdayLabel && (
          <div className={styles.resultDisplay}>
            <div className={styles.resultTopRow}>
              <span className={styles.resultLabel}>{t('calculated_day', { ns: 'common' })}</span>
              <span className={styles.modBadge}>Day {log.finalNumber} of week</span>
            </div>
            <div className={styles.resultValue}>{weekdayLabel}</div>
            <div className={styles.helperText}>{t('see_full_calculations', { ns: 'common' })}</div>
          </div>
        )}
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
