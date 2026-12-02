import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import { calculateSubnet } from './logic';
import styles from './Subnetting.module.scss';

const getRandomProblem = () => {
  const ip = Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join('.');
  const cidr = Math.floor(Math.random() * (30 - 16 + 1)) + 16;
  const type = Math.random() > 0.6 ? 'broadcast' : Math.random() > 0.3 ? 'network' : 'hosts';
  return { ip, cidr, type };
};

export const SubnettingPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('subnetting');
  const { t } = useTranslation(['subnetting', 'common']);
  const [problem, setProblem] = useState(getRandomProblem);
  const targetIp = problem.ip;
  const targetCidr = problem.cidr;
  const targetType = problem.type;

  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const generateProblem = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProblem(getRandomProblem());
    setUserAnswer('');
    setFeedback('idle');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const subnetResult = calculateSubnet(targetIp, targetCidr);
  const expectedAnswer = !subnetResult
    ? ''
    : targetType === 'network'
      ? subnetResult.network
      : targetType === 'broadcast'
        ? subnetResult.broadcast
        : subnetResult.hosts.toString();

  const handleSubmit = () => {
    if (feedback !== 'idle') {
      if (feedback === 'incorrect') {
        generateProblem();
      }
      return;
    }

    const trimmed = userAnswer.trim();
    if (!trimmed || !expectedAnswer) return;

    const normalizedUser = targetType === 'hosts' ? trimmed.replace(/,/g, '') : trimmed;

    if (normalizedUser === expectedAnswer) {
      setFeedback('correct');
      recordCorrect();
      timerRef.current = window.setTimeout(generateProblem, 1500);
    } else {
      setFeedback('incorrect');
      recordIncorrect();
    }
  };

  const getQuestionText = () => {
    switch (targetType) {
      case 'network':
        return t('label_network');
      case 'broadcast':
        return t('label_broadcast');
      case 'hosts':
        return t('label_hosts');
      default:
        return '';
    }
  };

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.container}>
        <div className={styles.questionBlock}>
          <p className={styles.label}>{t('label_calculate')}</p>
          <h3 className={styles.questionTitle}>{getQuestionText()}</h3>
          <p className={styles.label}>{t('label_for')}</p>
          <div className={styles.ipDisplay}>
            {targetIp} / {targetCidr}
          </div>
        </div>

        <div className={styles.inputGroup}>
          <CoreBaseInput
            ref={inputRef}
            aria-label={getQuestionText()}
            value={userAnswer}
            onChangeValue={setUserAnswer}
            onEnter={handleSubmit}
            placeholder={targetType === 'hosts' ? '123' : 'x.x.x.x'}
            allowedChars={targetType === 'hosts' ? /^[0-9,]*$/ : /^[0-9.]*$/}
            disabled={feedback === 'correct'}
            autoFocus
            className={clsx(
              styles.practiceInput,
              feedback === 'correct' && styles.correct,
              feedback === 'incorrect' && styles.incorrect,
            )}
          />
        </div>

        <div className={styles.actionRow}>
          {feedback === 'incorrect' ? (
            <FUIButton onClick={generateProblem} variant="solid">
              {t('next', { ns: 'common' })}
            </FUIButton>
          ) : (
            <FUIButton
              onClick={handleSubmit}
              variant="solid"
              disabled={!userAnswer.trim() || feedback === 'correct'}
            >
              {t('submit', { ns: 'common' })}
            </FUIButton>
          )}
        </div>

        {feedback !== 'idle' && (
          <div className={clsx(styles.feedbackPanel, styles[feedback])}>
            {feedback === 'correct'
              ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
              : `${t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })} (${expectedAnswer})`}
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
