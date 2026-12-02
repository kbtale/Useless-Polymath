import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './Binary.module.scss';
import { BitBulb } from './components/BitBulb';
import { getActivePowers } from './logic';

const BIT_POWERS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

export const BinaryPractice: React.FC = () => {
  const { t } = useTranslation(['binary', 'common']);
  const { streak, setStreak } = usePracticeStreak('binary');
  const getRandomTarget = () => Math.floor(Math.random() * 255) + 1;

  const [target, setTarget] = useState(getRandomTarget);
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState<'read' | 'write'>('write');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [inputValue, setInputValue] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateTarget = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTarget(getRandomTarget());
    setCurrent(0);
    setInputValue('');
    setFeedback(null);
  };

  const activePowers = getActivePowers(current);
  const targetPowers = getActivePowers(target);

  const handleSuccess = () => {
    setFeedback('correct');
    setStreak((s) => s + 1);
    timerRef.current = window.setTimeout(generateTarget, 1000);
  };

  const toggleBit = (bitValue: number) => {
    if (mode === 'read' || feedback === 'correct') return;

    let newValue = current;
    if (activePowers.includes(bitValue)) {
      newValue -= bitValue;
    } else {
      newValue += bitValue;
    }
    setCurrent(newValue);

    if (newValue === target) {
      handleSuccess();
    }
  };

  const checkReadAnswer = () => {
    if (feedback === 'correct' || !inputValue.trim()) return;
    if (parseInt(inputValue, 10) === target) {
      handleSuccess();
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  };

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t('practice_mode', { ns: 'common' })}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.controls}>
        <FUIButton
          variant={mode === 'write' ? 'solid' : 'outline'}
          onClick={() => {
            setMode('write');
            generateTarget();
          }}
        >
          DEC to BIN
        </FUIButton>
        <FUIButton
          variant={mode === 'read' ? 'solid' : 'outline'}
          onClick={() => {
            setMode('read');
            generateTarget();
          }}
        >
          BIN to DEC
        </FUIButton>
      </div>

      <div className={styles.targetDisplay}>
        <div className={styles.label}>{t('target', { ns: 'common' })}</div>
        {mode === 'write' ? (
          <div className={styles.targetValue}>{target}</div>
        ) : (
          <div className={styles.bulbContainer}>
            {BIT_POWERS.map((bit) => (
              <BitBulb
                key={bit}
                value={bit}
                active={targetPowers.includes(bit)}
                onClick={() => {}}
                disabled
              />
            ))}
          </div>
        )}
      </div>

      {mode === 'write' && (
        <div className={styles.bulbContainer}>
          {BIT_POWERS.map((bit) => (
            <BitBulb
              key={bit}
              value={bit}
              active={activePowers.includes(bit)}
              onClick={() => toggleBit(bit)}
            />
          ))}
        </div>
      )}

      {mode === 'read' && (
        <div className={styles.inputArea}>
          <CoreBaseInput
            id="binary-decimal-input"
            aria-label={t('input_label', { ns: 'common', defaultValue: 'Input' })}
            value={inputValue}
            onChangeValue={setInputValue}
            allowedChars={/[0-9]/}
            maxLength={3}
            onEnter={checkReadAnswer}
            placeholder="0 - 255"
            className={styles.input}
          />
          <FUIButton onClick={checkReadAnswer} variant="solid">
            {t('check', { ns: 'common' })}
          </FUIButton>
        </div>
      )}

      {feedback && (
        <div className={clsx(styles.feedback, styles[feedback])}>
          {feedback === 'correct'
            ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
            : t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })}
        </div>
      )}
    </FUIGlassPanel>
  );
};
