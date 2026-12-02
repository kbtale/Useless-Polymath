import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { audioService } from '@/services/audio';
import { decodeMorse, encodeMode, REVERSE_MORSE } from './logic';
import styles from './Morse.module.scss';

const calculateMorseTiming = (tokens: string[]) => {
  let totalUnits = 0;
  let ditCount = 0;
  let dahCount = 0;
  let intraGaps = 0;
  let letterGaps = 0;
  let wordGaps = 0;
  let prevWasLetter = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === '/') {
      const hasNextLetter = tokens.slice(i + 1).some((next) => next !== '/');
      if (prevWasLetter && hasNextLetter) {
        totalUnits += 7;
        wordGaps += 1;
      }
      prevWasLetter = false;
      continue;
    }

    const signals = token.split('').filter((c) => c === '.' || c === '-');
    if (signals.length === 0) continue;

    if (prevWasLetter) {
      totalUnits += 3;
      letterGaps += 1;
    }

    for (const sig of signals) {
      if (sig === '.') {
        ditCount += 1;
        totalUnits += 1;
      } else {
        dahCount += 1;
        totalUnits += 3;
      }
    }

    if (signals.length > 1) {
      const intra = signals.length - 1;
      intraGaps += intra;
      totalUnits += intra;
    }

    prevWasLetter = true;
  }

  return { totalUnits, ditCount, dahCount, intraGaps, letterGaps, wordGaps };
};

export const MorseTool: React.FC = () => {
  const { t } = useTranslation(['morse_code', 'common']);
  const [textInput, setTextInput] = useState('SOS');
  const [morseInput, setMorseInput] = useState(() => encodeMode('SOS'));
  const [isKeyDown, setIsKeyDown] = useState(false);
  const keyDownAtRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      audioService.stopMorse();
      audioService.stopTelegraphTone();
    };
  }, []);

  const handleTextChange = (val: string) => {
    setTextInput(val);
    setMorseInput(encodeMode(val));
  };

  const handleMorseChange = (val: string) => {
    setMorseInput(val);
    setTextInput(decodeMorse(val));
  };

  const handleKeyPressStart = () => {
    if (isKeyDown) return;
    setIsKeyDown(true);
    keyDownAtRef.current = Date.now();
    audioService.startTelegraphTone();
  };

  const handleKeyPressEnd = () => {
    if (!isKeyDown) return;
    setIsKeyDown(false);
    audioService.stopTelegraphTone();
    const heldMs = Date.now() - keyDownAtRef.current;
    const symbol = heldMs >= 200 ? '-' : '.';
    const nextMorse = `${morseInput}${symbol}`;
    handleMorseChange(nextMorse);
  };

  const appendSpace = () => {
    if (!morseInput || morseInput.endsWith(' ')) return;
    handleMorseChange(`${morseInput} `);
  };

  const trimmedMorse = morseInput.trim();
  const tokens = trimmedMorse ? trimmedMorse.split(/\s+/).filter(Boolean) : [];
  const letterTokens = tokens.filter((tok) => tok !== '/');
  const breakdownSteps: BreakdownStep[] = [];
  let summaryFormula = '';
  let summaryValue = '';

  if (tokens.length > 0) {
    const timing = calculateMorseTiming(tokens);
    const totalSignals = timing.ditCount + timing.dahCount;
    const wordCount = Math.max(1, timing.wordGaps + 1);
    const mappingPreview = tokens
      .slice(0, 7)
      .map((tok) => {
        if (tok === '/') return 'SPACE -> /';
        const decoded = REVERSE_MORSE[tok] || '?';
        return `${decoded} -> ${tok}`;
      })
      .join(', ');

    breakdownSteps.push(
      {
        label: 'Character-to-code mapping',
        input: textInput.trim() ? textInput.trim().toUpperCase() : trimmedMorse,
        result: `${letterTokens.length} ${letterTokens.length === 1 ? 'character' : 'characters'}`,
        detail: `${mappingPreview}${tokens.length > 7 ? ', ...' : ''}`,
      },
      {
        label: 'Timing units',
        input: 'dit=1, dah=3, letter gap=3, word gap=7',
        result: `${timing.totalUnits} units`,
        detail: `${timing.ditCount} dits (${timing.ditCount}u) + ${timing.dahCount} dahs (${timing.dahCount * 3}u) + ${timing.intraGaps} intra-gaps (${timing.intraGaps}u) + ${timing.letterGaps} letter gaps (${timing.letterGaps * 3}u)${
          timing.wordGaps > 0
            ? ` + ${timing.wordGaps} word ${timing.wordGaps === 1 ? 'gap' : 'gaps'} (${timing.wordGaps * 7}u)`
            : ''
        } = ${timing.totalUnits} units`,
      },
      {
        label: 'Signal counts',
        input: `${totalSignals} keyed ${totalSignals === 1 ? 'signal' : 'signals'}`,
        result: `${timing.ditCount} dits, ${timing.dahCount} dahs`,
        detail: `${letterTokens.length} ${letterTokens.length === 1 ? 'symbol group' : 'symbol groups'} across ${wordCount} ${wordCount === 1 ? 'word' : 'words'}. Standard dah duration equals 3 dits.`,
      },
    );

    summaryFormula = `${timing.ditCount} dits, ${timing.dahCount} dahs (${timing.totalUnits} units)`;
    summaryValue = trimmedMorse.length <= 24 ? trimmedMorse : `${trimmedMorse.slice(0, 24)}...`;
  }

  return (
    <ModuleWorkbench
      breakdown={
        breakdownSteps.length > 0 ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={summaryFormula}
            summaryValue={summaryValue}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.ioSection}>
            <label htmlFor="morse-text-input" className={styles.label}>
              {t('text_input')}
            </label>
            <CoreBaseInput
              id="morse-text-input"
              value={textInput}
              onChangeValue={handleTextChange}
              placeholder="SOS"
              allowedChars={/[a-zA-Z0-9\s]/}
              transformToUpper={true}
            />
          </div>

          <div className={styles.ioSection}>
            <label htmlFor="morse-code-input" className={styles.label}>
              {t('morse_input')}
            </label>
            <CoreBaseInput
              id="morse-code-input"
              value={morseInput}
              onChangeValue={handleMorseChange}
              placeholder="... --- ..."
              allowedChars={/^[.\-/\s]*$/}
            />
          </div>

          <div className={styles.actionGroup}>
            <FUIButton
              variant="solid"
              disabled={!morseInput.trim()}
              onClick={() => audioService.playMorseSequence(morseInput)}
            >
              {t('play_audio', { ns: 'common', defaultValue: 'Play Audio' })}
            </FUIButton>
            <FUIButton variant="outline" onClick={() => audioService.stopMorse()}>
              {t('stop_audio', { ns: 'common', defaultValue: 'Stop' })}
            </FUIButton>
            <FUIButton
              variant={isKeyDown ? 'solid' : 'outline'}
              onPointerDown={handleKeyPressStart}
              onPointerUp={handleKeyPressEnd}
              onPointerLeave={handleKeyPressEnd}
            >
              {t('telegraph_key', { ns: 'common', defaultValue: 'Hold Telegraph Key' })}
            </FUIButton>
            <FUIButton variant="outline" onClick={appendSpace}>
              {t('letter_space', { ns: 'common', defaultValue: 'Space' })}
            </FUIButton>
          </div>

          {morseInput.trim().length > 0 && (
            <div className={styles.visualOutput}>
              {morseInput.split('').map((char, idx) => {
                if (char === '.') return <div key={`${char}-${idx}`} className={styles.dot} />;
                if (char === '-') return <div key={`${char}-${idx}`} className={styles.dash} />;
                if (char === ' ' || char === '/')
                  return <div key={`${char}-${idx}`} className={styles.space} />;
                return null;
              })}
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
