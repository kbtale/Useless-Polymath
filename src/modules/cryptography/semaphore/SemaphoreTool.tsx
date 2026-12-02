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

interface ClockPositionInfo {
  clock: string;
  phrase: string;
}

const ANGLE_MAP: Record<number, ClockPositionInfo> = {
  0: { clock: "12 o'clock", phrase: 'straight up' },
  45: { clock: '1:30', phrase: 'diagonally up-right' },
  90: { clock: "3 o'clock", phrase: 'straight out to the right' },
  135: { clock: '4:30', phrase: 'diagonally down-right' },
  180: { clock: "6 o'clock", phrase: 'straight down' },
  225: { clock: '7:30', phrase: 'diagonally down-left' },
  270: { clock: "9 o'clock", phrase: 'straight out to the left' },
  315: { clock: '10:30', phrase: 'diagonally up-left' },
};

const getSemaphoreCircleInfo = (char: string) => {
  const lower = char.toLowerCase();
  if (lower === 'rest') {
    return {
      group: 'Rest position',
      detail:
        "Imagine standing at the center of a clock face. Between words, both flags hang straight down at 6 o'clock.",
    };
  }
  if ('abcdefg'.includes(lower)) {
    return {
      group: 'First group (A to G)',
      detail:
        "Imagine standing at the center of a clock face. Letters A through G keep one flag pointing straight down at 6 o'clock while the other sweeps around.",
    };
  }
  if ('hiklmn'.includes(lower)) {
    return {
      group: 'Second group (H to N, skipping J)',
      detail:
        'Imagine standing at the center of a clock face. Letters H through N (skipping J) hold one flag diagonally down-left at 7:30 while the other sweeps around.',
    };
  }
  if ('opqrs'.includes(lower)) {
    return {
      group: 'Third group (O to S)',
      detail:
        "Imagine standing at the center of a clock face. Letters O through S hold one flag straight out to the left at 9 o'clock while the other sweeps around.",
    };
  }
  if ('tuy'.includes(lower)) {
    return {
      group: 'Fourth group (T, U, and Y)',
      detail:
        "Imagine standing at the center of a clock face. Letters T, U, and Y hold one flag diagonally up-left at 10:30 while the other points to 12 o'clock, 1:30, or 3 o'clock.",
    };
  }
  if ('jv'.includes(lower)) {
    return {
      group: 'Fifth group (J and V)',
      detail:
        "Imagine standing at the center of a clock face. Letters J and V hold one flag straight up at 12 o'clock while the other points to 3 o'clock for J or 4:30 for V.",
    };
  }
  if ('wx'.includes(lower)) {
    return {
      group: 'Sixth group (W and X)',
      detail:
        "Imagine standing at the center of a clock face. Letters W and X hold one flag diagonally up-right at 1:30 while the other points to 3 o'clock for W or 4:30 for X.",
    };
  }
  if (lower === 'z') {
    return {
      group: 'Final letter (Z)',
      detail:
        "Imagine standing at the center of a clock face. Letter Z is the last pair on the dial, combining 3 o'clock and 4:30.",
    };
  }
  return {
    group: 'Rest position',
    detail:
      "Imagine standing at the center of a clock face. Between words, both flags hang straight down at 6 o'clock.",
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
      label: 'Picture a clock face',
      result: circleInfo.group,
      detail: circleInfo.detail,
    },
    {
      label: 'Position both flags',
      result: `${leftInfo.clock} and ${rightInfo.clock}`,
      detail:
        currentChar === 'rest'
          ? "For the rest signal, let both flags hang straight down at 6 o'clock."
          : `For letter ${displayChar}, hold your left flag ${leftInfo.phrase} at ${leftInfo.clock} and your right flag ${rightInfo.phrase} at ${rightInfo.clock}.`,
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
          summaryFormula={`Left at ${leftInfo.clock}, right at ${rightInfo.clock}`}
          summaryValue={currentChar === 'rest' ? 'Rest' : `Letter ${displayChar}`}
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
