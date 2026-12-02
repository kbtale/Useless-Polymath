import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreDateInput } from '@/components/core/CoreDateInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import styles from './Doomsday.module.scss';
import { calculateDoomsdayWithLog, DAY_KEYS, type DoomsdayLog } from './logic';

export const DoomsdayTool: React.FC = () => {
  const { t } = useTranslation(['doomsday', 'common']);
  const [day, setDay] = useState('12');
  const [month, setMonth] = useState('03');
  const [year, setYear] = useState('2025');
  const [log, setLog] = useState<DoomsdayLog | null>(() => calculateDoomsdayWithLog(2025, 3, 12));

  const handleCalculate = () => {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y)) {
      setLog(null);
      return;
    }

    const resultLog = calculateDoomsdayWithLog(y, m, d);
    setLog(resultLog);
  };

  const handleClear = () => {
    setDay('');
    setMonth('');
    setYear('');
    setLog(null);
  };

  const weekdayLabel =
    log?.finalDayIndex !== undefined
      ? t(`days.${DAY_KEYS[log.finalDayIndex]}`, { ns: 'doomsday' })
      : null;

  return (
    <div className={styles.toolLayout}>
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
              <span className={styles.modBadge}>MOD 7 = {log.finalNumber}</span>
            </div>
            <div className={styles.resultValue}>{weekdayLabel}</div>
            <div className={styles.helperText}>{t('see_full_calculations', { ns: 'common' })}</div>
          </div>
        )}
      </FUIGlassPanel>

      {log && weekdayLabel && (
        <FUIGlassPanel className={styles.logPanel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.title}>{t('log_title')}</h2>
            <span className={styles.stepCountBadge}>{log.steps.length}</span>
          </div>

          <div className={styles.logContainer}>
            {log.steps.map((step, idx) => (
              <div key={step.titleKey} className={styles.logStep}>
                <div className={styles.stepIndex} aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className={styles.stepBody}>
                  <div className={styles.stepHeader}>
                    <span className={styles.stepTitle}>
                      <span className={styles.stepPrefix}>
                        {t('step', { ns: 'common' })} {idx + 1}:
                      </span>{' '}
                      {t(step.titleKey, { ns: 'doomsday' })}
                    </span>
                    <span className={styles.stepResultPill}>
                      {t('result_label', { ns: 'common' })}: {step.result}
                    </span>
                  </div>
                  <div className={styles.stepContent}>
                    <div className={styles.stepInputRow}>
                      <span className={styles.stepMetaKey}>
                        {t('input_label', { ns: 'common' })}
                      </span>
                      <span className={styles.stepMetaVal}>{step.input}</span>
                    </div>
                    {step.details && <div className={styles.stepDetails}>{step.details}</div>}
                  </div>
                </div>
              </div>
            ))}

            <div className={styles.finalResult}>
              <div className={styles.finalResultMeta}>
                <span className={styles.finalResultLabel}>{t('final_result')}</span>
                <span className={styles.finalResultFormula}>
                  {t('total')} ({log.finalNumber}) MOD 7 = {log.finalNumber}
                </span>
              </div>
              <div className={styles.finalResultDay}>{weekdayLabel}</div>
            </div>
          </div>
        </FUIGlassPanel>
      )}
    </div>
  );
};
