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

  const utcHour = hour - origin.offset;
  const delta = dest.offset - origin.offset;
  const rawDest = hour + delta;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Convert origin to UTC',
      input: `${formatHour(hour)} at ${origin.name} (${formatOffset(origin.offset)})`,
      result: `${formatHour(utcHour)} UTC`,
      detail: `${hour} - (${origin.offset}) = ${utcHour}h UTC`,
    },
    {
      label: 'Apply net offset difference',
      input: `${formatOffset(dest.offset)} - (${formatOffset(origin.offset)})`,
      result: `${delta >= 0 ? '+' : ''}${delta}h`,
      detail: `${hour} + (${delta >= 0 ? '+' : ''}${delta}) = ${rawDest}h raw`,
    },
    {
      label: 'Wrap 24-hour clock',
      input: `${rawDest}h mod 24`,
      result: formatHour(result.hour),
      detail:
        result.dayOffset === 0
          ? 'Stays within 0..23h (same day)'
          : result.dayOffset > 0
            ? `${rawDest} >= 24, subtract 24h (+1 day)`
            : `${rawDest} < 0, add 24h (-1 day)`,
    },
  ];

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`${formatHour(hour)} ${delta >= 0 ? '+' : ''}${delta}h = ${formatHour(result.hour)}`}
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
