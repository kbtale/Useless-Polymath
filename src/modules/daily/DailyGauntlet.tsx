import { toast } from '@ui-sdk/react/toast';
import clsx from 'clsx';
import type React from 'react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { getLocalDateKey, storageService } from '@/services/storage';
import styles from './DailyGauntlet.module.scss';
import {
  type DailyCompletionRecord,
  type DailyHistory,
  formatShareGrid,
  generateDailyGauntlet,
  getChallengeNumber,
} from './logic';

const DAILY_STORAGE_KEY = 'polymath_daily_gauntlet';

const loadDailyHistory = (): DailyHistory => {
  return storageService.getItem<DailyHistory>(DAILY_STORAGE_KEY, {
    records: {},
    currentStreak: 0,
    bestStreak: 0,
  });
};

const saveDailyResult = (dateKey: string, results: boolean[]): DailyHistory => {
  const history = loadDailyHistory();
  if (history.records[dateKey]) return history;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  const nextStreak = history.records[yesterdayKey] ? history.currentStreak + 1 : 1;
  const nextBest = Math.max(history.bestStreak, nextStreak);
  const record: DailyCompletionRecord = {
    dateKey,
    results,
    score: results.filter(Boolean).length,
    completedAt: new Date().toISOString(),
  };

  const updated: DailyHistory = {
    records: { ...history.records, [dateKey]: record },
    currentStreak: nextStreak,
    bestStreak: nextBest,
  };
  storageService.setItem(DAILY_STORAGE_KEY, updated);
  return updated;
};

interface DailyGauntletProps {
  onOpenModule?: (moduleId: string, mode: 'tool' | 'practice' | 'guide') => void;
}

export const DailyGauntlet: React.FC<DailyGauntletProps> = ({ onOpenModule }) => {
  const { t } = useTranslation(['common', 'navigation']);
  const todayKey = useMemo(() => getLocalDateKey(), []);
  const challengeNumber = useMemo(() => getChallengeNumber(todayKey), [todayKey]);
  const questions = useMemo(() => generateDailyGauntlet(todayKey), [todayKey]);

  const [history, setHistory] = useState<DailyHistory>(loadDailyHistory);
  const existingRecord = history.records[todayKey];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>(() => existingRecord?.results ?? []);
  const [input, setInput] = useState('');
  const [currentFeedback, setCurrentFeedback] = useState<'pass' | 'fail' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isCompleted = Boolean(existingRecord) || results.length === questions.length;
  const currentQuestion = questions[currentIndex];

  const handleCheck = () => {
    if (!currentQuestion) return;
    if (currentFeedback !== null) {
      handleAdvance();
      return;
    }
    if (!input.trim()) return;

    const passed = currentQuestion.check(input);
    setCurrentFeedback(passed ? 'pass' : 'fail');
    storageService.recordPracticeAttempt(currentQuestion.moduleId, passed);

    const nextResults = [...results, passed];
    setResults(nextResults);
    if (nextResults.length === questions.length) {
      setHistory(saveDailyResult(todayKey, nextResults));
    }
  };

  const handleAdvance = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((idx) => idx + 1);
      setInput('');
      setCurrentFeedback(null);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const handleShare = async () => {
    const shareText = formatShareGrid(todayKey, existingRecord?.results ?? results);
    try {
      await navigator.clipboard.writeText(shareText);
      toast(t('daily_copied', { defaultValue: 'Daily score copied to clipboard!' }));
    } catch {
      toast(shareText);
    }
  };

  const finalResults = existingRecord?.results ?? results;

  return (
    <FUIGlassPanel className={styles.panel}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <h2 className={styles.title}>
            {t('daily_gauntlet_title', { defaultValue: 'Daily Polymath Gauntlet' })} #
            {challengeNumber}
          </h2>
          <p className={styles.subtitle}>
            {t('daily_gauntlet_subtitle', {
              defaultValue: '5 deterministic questions across 5 domains. Resets every day.',
            })}
          </p>
        </div>
        <div className={styles.streakBadge}>
          {t('daily_streak', { defaultValue: 'Daily Streak' })}: {history.currentStreak}
        </div>
      </div>

      <div className={styles.pipsRow} aria-hidden="true">
        {questions.map((q, idx) => {
          const outcome = finalResults[idx];
          return (
            <div
              key={q.id}
              className={clsx(
                styles.pip,
                outcome === true && styles.pass,
                outcome === false && styles.fail,
                outcome === undefined && idx === currentIndex && !isCompleted && styles.current,
              )}
            />
          );
        })}
      </div>

      {isCompleted && currentFeedback === null ? (
        <div className={styles.summaryBox}>
          <div className={styles.scoreBig}>
            {finalResults.filter(Boolean).length} / {questions.length}
          </div>
          <div className={styles.emojiGrid} role="img" aria-label="Result grid">
            {finalResults.map((ok) => (ok ? '🟩' : '🟥')).join('')}
          </div>
          <div className={styles.summaryActions}>
            <FUIButton onClick={handleShare} variant="solid">
              {t('daily_share', { defaultValue: 'Share Score Grid' })}
            </FUIButton>
          </div>
          <div className={styles.reviewList}>
            {questions.map((q, idx) => (
              <div key={q.id} className={styles.reviewItem}>
                <span>
                  {finalResults[idx] ? '🟩' : '🟥'} {q.prompt} <strong>{q.expectedDisplay}</strong>
                </span>
                {onOpenModule && (
                  <FUIButton
                    variant="outline"
                    onClick={() => onOpenModule(q.moduleId, 'practice')}
                  >
                    {t('practice')}
                  </FUIButton>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        currentQuestion && (
          <div className={styles.questionCard}>
            <span className={styles.domainTag}>
              {t(`modules.${currentQuestion.domain}`, { defaultValue: currentQuestion.domain })} (
              {currentIndex + 1}/{questions.length})
            </span>

            <p className={styles.prompt}>{currentQuestion.prompt}</p>

            <div className={styles.inputRow}>
              <CoreBaseInput
                ref={inputRef}
                aria-label={currentQuestion.prompt}
                value={input}
                onChangeValue={setInput}
                onEnter={handleCheck}
                placeholder={currentQuestion.placeholder}
                disabled={currentFeedback !== null}
                className={styles.answerInput}
                autoFocus
              />
              {currentFeedback === null ? (
                <FUIButton onClick={handleCheck} variant="solid" disabled={!input.trim()}>
                  {t('submit')}
                </FUIButton>
              ) : currentIndex + 1 < questions.length ? (
                <FUIButton onClick={handleAdvance} variant="solid">
                  {t('next')}
                </FUIButton>
              ) : (
                <FUIButton onClick={() => setCurrentFeedback(null)} variant="solid">
                  {t('daily_finish', { defaultValue: 'View Summary' })}
                </FUIButton>
              )}
            </div>

            {currentFeedback !== null && (
              <div className={clsx(styles.feedbackBox, styles[currentFeedback])}>
                <span className={styles.feedbackHeader}>
                  {currentFeedback === 'pass'
                    ? t('correct')
                    : t('correct_answer', { answer: currentQuestion.expectedDisplay })}
                </span>
                <p className={styles.explanation}>{currentQuestion.explanation}</p>
              </div>
            )}
          </div>
        )
      )}
    </FUIGlassPanel>
  );
};
