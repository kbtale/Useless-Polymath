import clsx from 'clsx';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { storageService } from '@/services/storage';
import { formatDefaultTitle, toTitleCase } from '@/utils/text';
import {
  type DifficultyLevel,
  generateReviewQuestion,
  rankWeakestModules,
  type ReviewQuestion,
  SUPPORTED_REVIEW_MODULES,
} from './logic';
import styles from './SmartReview.module.scss';

type ArenaMode = 'weakest' | 'blitz';

const BLITZ_SECONDS = 60;
const BLITZ_BEST_KEY = (diff: DifficultyLevel) => `polymath_blitz_best_${diff}`;

export const SmartReview: React.FC = () => {
  const { t } = useTranslation(['common', 'navigation']);
  const [arenaMode, setArenaMode] = useState<ArenaMode>('weakest');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('normal');

  const rankedQueue = useMemo(() => {
    return rankWeakestModules(storageService.getAllModuleTelemetry(), 6);
  }, []);

  const pickNextModule = (mode: ArenaMode, idx: number): string => {
    if (mode === 'weakest' && rankedQueue.length > 0) {
      return rankedQueue[idx % rankedQueue.length].moduleId;
    }
    return SUPPORTED_REVIEW_MODULES[Math.floor(Math.random() * SUPPORTED_REVIEW_MODULES.length)];
  };

  const [queueIndex, setQueueIndex] = useState(0);
  const [question, setQuestion] = useState<ReviewQuestion>(() =>
    generateReviewQuestion(pickNextModule('weakest', 0), 'normal'),
  );
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'pass' | 'fail' | null>(null);

  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzDone, setBlitzDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzAttempts, setBlitzAttempts] = useState(0);
  const [blitzBest, setBlitzBest] = useState<number>(() =>
    storageService.getItem<number>(BLITZ_BEST_KEY('normal'), 0),
  );

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setBlitzBest(storageService.getItem<number>(BLITZ_BEST_KEY(difficulty), 0));
  }, [difficulty]);

  useEffect(() => {
    if (!blitzActive) return;
    if (timeLeft <= 0) {
      setBlitzActive(false);
      setBlitzDone(true);
      if (blitzScore > blitzBest) {
        storageService.setItem(BLITZ_BEST_KEY(difficulty), blitzScore);
        setBlitzBest(blitzScore);
      }
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [blitzActive, blitzBest, blitzScore, difficulty, timeLeft]);

  const loadQuestion = (mode: ArenaMode, diff: DifficultyLevel, nextIdx: number) => {
    setQueueIndex(nextIdx);
    setQuestion(generateReviewQuestion(pickNextModule(mode, nextIdx), diff));
    setInput('');
    setFeedback(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const switchMode = (nextMode: ArenaMode) => {
    setArenaMode(nextMode);
    setBlitzActive(false);
    setBlitzDone(false);
    setTimeLeft(BLITZ_SECONDS);
    setBlitzScore(0);
    setBlitzAttempts(0);
    loadQuestion(nextMode, difficulty, 0);
  };

  const switchDifficulty = (nextDiff: DifficultyLevel) => {
    setDifficulty(nextDiff);
    if (!blitzActive) {
      loadQuestion(arenaMode, nextDiff, 0);
    }
  };

  const startBlitz = () => {
    setBlitzScore(0);
    setBlitzAttempts(0);
    setTimeLeft(BLITZ_SECONDS);
    setBlitzDone(false);
    setBlitzActive(true);
    loadQuestion('blitz', difficulty, 0);
  };

  const handleSubmit = () => {
    if (arenaMode === 'blitz' && !blitzActive) return;
    if (feedback !== null) {
      loadQuestion(arenaMode, difficulty, queueIndex + 1);
      return;
    }
    if (!input.trim()) return;

    const passed = question.check(input);
    storageService.recordPracticeAttempt(question.moduleId, passed);

    if (arenaMode === 'blitz') {
      setBlitzAttempts((a) => a + 1);
      if (passed) {
        setBlitzScore((s) => s + 1);
      }
      loadQuestion('blitz', difficulty, queueIndex + 1);
      return;
    }

    setFeedback(passed ? 'pass' : 'fail');
  };

  return (
    <FUIGlassPanel className={styles.panel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>
          {arenaMode === 'weakest'
            ? t('smart_review_title', { defaultValue: 'Weakest Skills Review' })
            : t('blitz_title', { defaultValue: '60s Polymath Blitz' })}
        </h2>
        <div className={styles.pillGroup}>
          <FUIButton
            variant={arenaMode === 'weakest' ? 'solid' : 'outline'}
            onClick={() => switchMode('weakest')}
          >
            {t('smart_review_tab', { defaultValue: 'Smart Review' })}
          </FUIButton>
          <FUIButton
            variant={arenaMode === 'blitz' ? 'solid' : 'outline'}
            onClick={() => switchMode('blitz')}
          >
            {t('blitz_tab', { defaultValue: '60s Blitz' })}
          </FUIButton>
        </div>
      </div>

      <div className={styles.controlsBar}>
        <div className={styles.pillGroup}>
          {(['easy', 'normal', 'hard'] as const).map((diff) => (
            <FUIButton
              key={diff}
              variant={difficulty === diff ? 'solid' : 'outline'}
              onClick={() => switchDifficulty(diff)}
              disabled={blitzActive}
            >
              {t(`difficulty_${diff}`, {
                defaultValue: `${diff.charAt(0).toUpperCase()}${diff.slice(1)}`,
              })}
            </FUIButton>
          ))}
        </div>
        {arenaMode === 'blitz' && (
          <span>
            {t('high_score_header', { defaultValue: 'Best' })}: <strong>{blitzBest}</strong>
          </span>
        )}
      </div>

      {arenaMode === 'weakest' && rankedQueue.length > 0 && (
        <div className={styles.queueChips}>
          {rankedQueue.map((item) => (
            <span
              key={item.moduleId}
              className={clsx(styles.chip, question.moduleId === item.moduleId && styles.activeChip)}
            >
              {toTitleCase(
                t(item.moduleId, {
                  ns: 'navigation',
                  defaultValue: formatDefaultTitle(item.moduleId),
                }),
              )}
              {item.attempts > 0 ? ` (${item.accuracy}%)` : ''}
            </span>
          ))}
        </div>
      )}

      {arenaMode === 'blitz' && !blitzActive && !blitzDone && (
        <div className={styles.blitzSummary}>
          <p className={styles.explanation}>
            {t('blitz_desc', {
              defaultValue: 'Answer as many cross-domain questions as you can in 60 seconds.',
            })}
          </p>
          <FUIButton onClick={startBlitz} variant="solid">
            {t('start')}
          </FUIButton>
        </div>
      )}

      {arenaMode === 'blitz' && blitzDone && (
        <div className={styles.blitzSummary}>
          <div className={styles.scoreBig}>{blitzScore}</div>
          <p className={styles.explanation}>
            {blitzScore} / {blitzAttempts}{' '}
            {blitzAttempts > 0 ? `(${Math.round((blitzScore / blitzAttempts) * 100)}%)` : ''}
          </p>
          <FUIButton onClick={startBlitz} variant="solid">
            {t('retry')}
          </FUIButton>
        </div>
      )}

      {(arenaMode === 'weakest' || blitzActive) && (
        <div className={styles.questionCard}>
          {arenaMode === 'blitz' && (
            <div className={styles.statsBar}>
              <span className={clsx(timeLeft <= 10 && styles.timerUrgent)}>
                {timeLeft}s
              </span>
              <span>
                {t('score')}: {blitzScore}
              </span>
            </div>
          )}

          <p className={styles.prompt}>{question.prompt}</p>

          <div className={styles.inputRow}>
            <CoreBaseInput
              ref={inputRef}
              aria-label={question.prompt}
              value={input}
              onChangeValue={setInput}
              onEnter={handleSubmit}
              placeholder={question.placeholder}
              disabled={feedback !== null}
              className={styles.answerInput}
              autoFocus
            />
            {feedback === null ? (
              <FUIButton onClick={handleSubmit} variant="solid" disabled={!input.trim()}>
                {t('submit')}
              </FUIButton>
            ) : (
              <FUIButton
                onClick={() => loadQuestion(arenaMode, difficulty, queueIndex + 1)}
                variant="solid"
              >
                {t('next')}
              </FUIButton>
            )}
          </div>

          {feedback !== null && (
            <div className={clsx(styles.feedbackBox, styles[feedback])}>
              <strong>
                {feedback === 'pass'
                  ? t('correct')
                  : t('correct_answer', { answer: question.expectedDisplay })}
              </strong>
              <p className={styles.explanation}>{question.explanation}</p>
            </div>
          )}
        </div>
      )}
    </FUIGlassPanel>
  );
};
