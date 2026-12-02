import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { audioService } from '@/services/audio';
import { toNato } from './logic';
import styles from './Nato.module.scss';

export const NatoTool: React.FC = () => {
  const { t } = useTranslation(['nato_alphabet', 'common']);
  const [input, setInput] = useState('');

  const result = toNato(input);
  const spokenWords = result.map((item) => item.word).filter((w): w is string => Boolean(w));

  return (
    <FUIGlassPanel className={styles.panel}>
      <h2 className={styles.title}>{t('title')}</h2>

      <div className={styles.container}>
        <div className={styles.inputArea}>
          <label htmlFor="nato-text-input" className={styles.label}>
            {t('text_input')}
          </label>
          <CoreBaseInput
            id="nato-text-input"
            value={input}
            onChangeValue={setInput}
            placeholder="Hello World"
            allowedChars={/[a-zA-Z0-9\s]/}
          />
          <div style={{ marginTop: '0.75rem' }}>
            <FUIButton
              variant="outline"
              disabled={spokenWords.length === 0}
              onClick={() => audioService.speakWords(spokenWords)}
            >
              {t('speak_audio', { ns: 'common', defaultValue: 'Speak Aloud' })}
            </FUIButton>
          </div>
        </div>

        <div className={styles.outputArea}>
          {result.length === 0 && <div className={styles.emptyHint} />}
          {result.map((item, idx) => (
            <button
              key={`${item.char}-${idx}`}
              type="button"
              className={clsx(styles.card, !item.word && styles.unknown)}
              onClick={() => {
                if (item.word) audioService.speakWords([item.word]);
              }}
            >
              <span className={styles.char}>{item.char}</span>
              {item.word && <span className={styles.word}>{item.word}</span>}
            </button>
          ))}
        </div>
      </div>
    </FUIGlassPanel>
  );
};
