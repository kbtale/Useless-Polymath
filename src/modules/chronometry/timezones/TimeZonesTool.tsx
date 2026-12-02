import type React from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreSelect } from '@/components/core/CoreSelect';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { COMMON_ZONES, calculateDestinationTime } from './logic';
import styles from './TimeZones.module.scss';

const ZONE_OPTIONS = COMMON_ZONES.map((z) => ({
  value: z.id,
  label: `${z.name} (UTC${z.offset >= 0 ? '+' : ''}${z.offset})`,
}));

const formatOffset = (offset: number) => `UTC${offset >= 0 ? '+' : ''}${offset}`;
const formatHour = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;

export const TimeZonesTool: React.FC = () => {
  const { t } = useTranslation(['time_zones', 'common']);
  const [originId, setOriginId] = useState('utc');
  const [destId, setDestId] = useState('tokyo');
  const [hour, setHour] = useState(12);

  const origin = useMemo(
    () => COMMON_ZONES.find((z) => z.id === originId) || COMMON_ZONES[0],
    [originId],
  );
  const dest = useMemo(
    () => COMMON_ZONES.find((z) => z.id === destId) || COMMON_ZONES[3],
    [destId],
  );

  const result = useMemo(
    () => calculateDestinationTime(hour, origin.offset, dest.offset),
    [hour, origin.offset, dest.offset],
  );

  const dayLabel =
    result.dayOffset === 0
      ? t('same_day')
      : result.dayOffset > 0
        ? t('next_day')
        : t('prev_day');

  const delta = dest.offset - origin.offset;
  const absDelta = Math.abs(delta);
  const rawDest = hour + delta;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Find the hour difference',
      result: delta === 0 ? 'Same zone' : `${delta > 0 ? '+' : ''}${delta} hours`,
      detail:
        delta === 0
          ? `${origin.name} and ${dest.name} share the same time zone (${formatOffset(origin.offset)}).`
          : `${dest.name} (${formatOffset(dest.offset)}) is ${absDelta} ${absDelta === 1 ? 'hour' : 'hours'} ${delta > 0 ? 'ahead of' : 'behind'} ${origin.name} (${formatOffset(origin.offset)}).`,
    },
    {
      label: 'Shift the starting time',
      result: `${rawDest}:00`,
      detail:
        delta === 0
          ? `Start at ${formatHour(hour)} with no shift needed.`
          : `Start at ${formatHour(hour)} and ${delta > 0 ? 'add' : 'subtract'} ${absDelta} ${absDelta === 1 ? 'hour' : 'hours'} to reach ${rawDest}:00.`,
    },
    {
      label: 'Check if it crosses midnight',
      result: `${formatHour(result.hour)} (${dayLabel})`,
      detail:
        result.dayOffset === 0
          ? `${formatHour(result.hour)} stays between 00:00 and 23:00, so it is still the same calendar day.`
          : result.dayOffset > 0
            ? `${rawDest}:00 goes past midnight (24:00). Subtract 24 hours to get ${formatHour(result.hour)} on the next day.`
            : `${rawDest}:00 falls before midnight (00:00). Add 24 hours to get ${formatHour(result.hour)} on the previous day.`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`${formatHour(hour)} in ${origin.name} is`}
          summaryValue={`${formatHour(result.hour)} (${dayLabel})`}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.inputGroup}>
            <CoreSelect
              label={t('origin')}
              value={originId}
              onChange={(val) => setOriginId(val)}
              options={ZONE_OPTIONS}
            />

            <CoreSlider
              min={0}
              max={23}
              value={hour}
              onChange={(val) => setHour(val)}
              className={styles.rangeInput}
            />

            <div className={styles.originTimeCard}>
              <span className={styles.cardCaption}>{origin.name}</span>
              <span className={styles.originTimeValue}>{formatHour(hour)}</span>
            </div>
          </div>

          <div className={styles.resultArea}>
            <CoreSelect
              label={t('destination')}
              value={destId}
              onChange={(val) => setDestId(val)}
              options={ZONE_OPTIONS}
            />

            <div className={styles.destTimeCard}>
              <div className={styles.resultTopRow}>
                <span className={styles.cardCaption}>{dest.name}</span>
                <span className={styles.dayBadge}>{dayLabel}</span>
              </div>
              <div className={styles.resultValue}>{formatHour(result.hour)}</div>
            </div>
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
