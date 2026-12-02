import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { audioService } from '@/services/audio';
import { decodeMorse, encodeMode } from './logic';
import styles from './Morse.module.scss';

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

  return (
    <FUIGlassPanel className={styles.panel}>
      <h2 className={styles.title}>{t('title')}</h2>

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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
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
  );
};
