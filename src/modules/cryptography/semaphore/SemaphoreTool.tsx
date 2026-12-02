import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { CoreSemaphoreFigure } from '@/components/core/CoreSemaphoreFigure';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { getSemaphorePattern } from './logic';
import styles from './SemaphoreTool.module.scss';

interface CompassClockInfo {
  clock: string;
  compass: string;
  position: string;
}

const ANGLE_MAP: Record<number, CompassClockInfo> = {
  0: { clock: '12:00', compass: 'N', position: 'Straight Up' },
  45: { clock: '1:30', compass: 'NE', position: 'High Right' },
  90: { clock: '3:00', compass: 'E', position: 'Horizontal Right' },
  135: { clock: '4:30', compass: 'SE', position: 'Low Right' },
  180: { clock: '6:00', compass: 'S', position: 'Straight Down' },
  225: { clock: '7:30', compass: 'SW', position: 'Low Left' },
  270: { clock: '9:00', compass: 'W', position: 'Horizontal Left' },
  315: { clock: '10:30', compass: 'NW', position: 'High Left' },
};

const getSemaphoreCircleInfo = (char: string) => {
  const lower = char.toLowerCase();
  if (lower === 'rest') {
    return {
      group: 'Rest position',
      detail: 'Both flags held straight down at 6:00 (S, 180 deg) between words.',
    };
  }
  if ('abcdefg'.includes(lower)) {
    return {
      group: 'Circle 1 (A-G)',
      detail: 'One flag anchors at 6:00 (S, 180 deg) while the other sweeps clockwise.',
    };
  }
  if ('hiklmn'.includes(lower)) {
    return {
      group: 'Circle 2 (H-N, skip J)',
      detail: 'One flag anchors at 7:30 (SW, 225 deg) while the other sweeps clockwise.',
    };
  }
  if ('opqrs'.includes(lower)) {
    return {
      group: 'Circle 3 (O-S)',
      detail: 'One flag anchors at 9:00 (W, 270 deg) while the other sweeps clockwise.',
    };
  }
  if ('tuy'.includes(lower)) {
    return {
      group: 'Circle 4 (T, U, Y)',
      detail:
        'One flag anchors at 10:30 (NW, 315 deg) while the other points to 12:00, 1:30, or 3:00.',
    };
  }
  if ('jv'.includes(lower)) {
    return {
      group: 'Circle 5 (J, V)',
      detail:
        'One flag anchors straight up at 12:00 (N, 0 deg) with the other at 3:00 (J) or 4:30 (V).',
    };
  }
  if ('wx'.includes(lower)) {
    return {
      group: 'Circle 6 (W, X)',
      detail: 'One flag anchors at 1:30 (NE, 45 deg) with the other at 3:00 (W) or 4:30 (X).',
    };
  }
  if (lower === 'z') {
    return {
      group: 'Circle 7 (Z)',
      detail: 'Final circle combining 3:00 (E, 90 deg) and 4:30 (SE, 135 deg).',
    };
  }
  return {
    group: 'Rest position',
    detail: 'Both flags held straight down at 6:00 (S, 180 deg).',
  };
};

export const SemaphoreTool: React.FC = () => {
  const { t } = useTranslation(['semaphore', 'common']);
  const [currentChar, setCurrentChar] = useState<string>('a');
  const [inputText, setInputText] = useState<string>('A');

  const pattern = getSemaphorePattern(currentChar);
  const circleInfo = getSemaphoreCircleInfo(currentChar);
  const leftInfo = ANGLE_MAP[pattern.left] || ANGLE_MAP[180];
  const rightInfo = ANGLE_MAP[pattern.right] || ANGLE_MAP[180];
  const displayChar = currentChar === 'rest' ? 'REST' : currentChar.toUpperCase();

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Semaphore circle mnemonic',
      input: currentChar === 'rest' ? 'Rest' : `Letter ${displayChar}`,
      result: circleInfo.group,
      detail: circleInfo.detail,
    },
    {
      label: 'Left flag position',
      input: `${pattern.left} deg`,
      result: `${leftInfo.clock} (${leftInfo.compass})`,
      detail: `${leftInfo.position} on the 8-point semaphore clock.`,
    },
    {
      label: 'Right flag position',
      input: `${pattern.right} deg`,
      result: `${rightInfo.clock} (${rightInfo.compass})`,
      detail: `${rightInfo.position} on the 8-point semaphore clock.`,
    },
  ];

  const handleInputChange = (val: string) => {
    setInputText(val);
    if (val.length > 0) {
      setCurrentChar(val[val.length - 1].toLowerCase());
    } else {
      setCurrentChar('rest');
    }
  };

  const handleCharSelect = (char: string) => {
    setCurrentChar(char.toLowerCase());
    setInputText(char === 'rest' ? '' : char.toUpperCase());
  };

  return (
    <ModuleWorkbench
      breakdown={
        <CalculationBreakdown
          steps={breakdownSteps}
          summaryFormula={`L ${leftInfo.clock} (${leftInfo.compass}) + R ${rightInfo.clock} (${rightInfo.compass})`}
          summaryValue={displayChar}
        />
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.toolContent}>
          <div className={styles.visualizationArea}>
            <CoreSemaphoreFigure
              leftAngle={pattern.left}
              rightAngle={pattern.right}
              size={240}
              className={styles.figureIcon}
              label={`Semaphore signal for ${displayChar}`}
            />
            <div className={styles.charDisplay}>{displayChar}</div>
          </div>

          <div className={styles.controls}>
            <FUIButton
              variant={currentChar === 'rest' ? 'solid' : 'outline'}
              onClick={() => handleCharSelect('rest')}
            >
              REST
            </FUIButton>
          </div>

          <div className={styles.inputArea}>
            <label htmlFor="semaphore-char-input" className={styles.label}>
              {t('text_input', { defaultValue: 'Text to Signal' })}
            </label>
            <CoreBaseInput
              id="semaphore-char-input"
              value={inputText}
              onChangeValue={handleInputChange}
              placeholder="A"
              maxLength={1}
              allowedChars={/[a-zA-Z]/}
              transformToUpper={true}
            />
          </div>
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
