import clsx from 'clsx';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type GuideCheckpoint, getGuideCheckpoints } from '@/modules/guide/checkpoints';
import { audioService } from '@/services/audio';
import { storageService } from '@/services/storage';
import { type GuideLessonStep, parseGuideIntoSteps } from '@/utils/guideParser';
import { CoreMarkdownRenderer } from './CoreMarkdownRenderer';
import { FUIButton } from './FUIButton';
import { FUIGlassPanel } from './FUIGlassPanel';
import styles from './InteractiveGuide.module.scss';

export interface InteractiveGuideProps {
  moduleId: string;
  content: string;
  onStartPractice?: () => void;
}

type GuideViewMode = 'interactive' | 'text';

type InteractiveItem =
  | { kind: 'lesson'; id: string; step: GuideLessonStep }
  | { kind: 'checkpoint'; id: string; badge: 'quick' | 'final'; checkpoint: GuideCheckpoint };

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const InteractiveGuide: React.FC<InteractiveGuideProps> = ({
  moduleId,
  content,
  onStartPractice,
}) => {
  const { t, i18n } = useTranslation(['common']);
  const [viewMode, setViewMode] = useState<GuideViewMode>(() =>
    storageService.hasSeenGuide(moduleId) ? 'text' : 'interactive',
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [solvedCheckpoints, setSolvedCheckpoints] = useState<Record<string, boolean>>({});
  const [revealedCheckpoints, setRevealedCheckpoints] = useState<Record<string, boolean>>({});
  const markdownWrapperRef = useRef<HTMLDivElement>(null);

  const items = useMemo<InteractiveItem[]>(() => {
    const lessonSteps = parseGuideIntoSteps(content);
    const checkpoints = getGuideCheckpoints(moduleId, i18n.language || 'en');
    const result: InteractiveItem[] = [];

    if (lessonSteps.length === 0) return result;

    const midInsertAfter = Math.min(Math.max(1, Math.floor(lessonSteps.length / 2)), lessonSteps.length - 1);

    lessonSteps.forEach((step, idx) => {
      result.push({ kind: 'lesson', id: step.id, step });
      if (idx + 1 === midInsertAfter && checkpoints[0]) {
        result.push({
          kind: 'checkpoint',
          id: checkpoints[0].id,
          badge: 'quick',
          checkpoint: checkpoints[0],
        });
      }
    });

    if (checkpoints.length > 0) {
      const finalCheckpoint = checkpoints[1] ?? (lessonSteps.length === 1 ? checkpoints[0] : undefined);
      if (finalCheckpoint && !result.some((item) => item.id === finalCheckpoint.id)) {
        result.push({
          kind: 'checkpoint',
          id: finalCheckpoint.id,
          badge: 'final',
          checkpoint: finalCheckpoint,
        });
      }
    }

    return result;
  }, [content, moduleId, i18n.language]);

  useEffect(() => {
    const alreadySeen = storageService.hasSeenGuide(moduleId);
    setViewMode(alreadySeen ? 'text' : 'interactive');
    setCurrentIndex(0);
    setIsCompleted(false);
    setRecallMode(false);
    setSelectedAnswers({});
    setSolvedCheckpoints({});
    setRevealedCheckpoints({});

    if (!alreadySeen) {
      const timer = window.setTimeout(() => {
        storageService.markGuideSeen(moduleId);
      }, 1200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [moduleId]);

  useEffect(() => {
    const container = markdownWrapperRef.current;
    if (!container || !recallMode) return undefined;

    const cells = Array.from(container.querySelectorAll<HTMLTableCellElement>('tbody td')).filter(
      (cell) => cell.cellIndex > 0,
    );

    const toggleCell = (cell: HTMLTableCellElement) => {
      cell.classList.toggle(styles.revealedCell);
    };

    const handleClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const cell = target?.closest('td');
      if (cell && cell.cellIndex > 0) {
        toggleCell(cell);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const target = e.target as HTMLElement | null;
      const cell = target?.closest('td');
      if (cell && cell.cellIndex > 0) {
        e.preventDefault();
        toggleCell(cell);
      }
    };

    for (const cell of cells) {
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('role', 'button');
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('click', handleClick);
      container.removeEventListener('keydown', handleKeyDown);
      for (const cell of cells) {
        cell.removeAttribute('tabindex');
        cell.removeAttribute('role');
        cell.classList.remove(styles.revealedCell);
      }
    };
  }, [recallMode]);

  const handleModeSwitch = (nextMode: GuideViewMode) => {
    storageService.markGuideSeen(moduleId);
    setRecallMode(false);
    setViewMode(nextMode);
    if (nextMode === 'interactive' && isCompleted) {
      setIsCompleted(false);
      setCurrentIndex(0);
    }
  };

  const handleSelectOption = (checkpoint: GuideCheckpoint, optionIdx: number) => {
    storageService.markGuideSeen(moduleId);
    setSelectedAnswers((prev) => ({ ...prev, [checkpoint.id]: optionIdx }));
    if (optionIdx === checkpoint.correctIndex) {
      setSolvedCheckpoints((prev) => ({ ...prev, [checkpoint.id]: true }));
      audioService.playSfx('correct');
    } else {
      audioService.playSfx('incorrect');
    }
  };

  const handleRevealCheckpoint = (checkpoint: GuideCheckpoint) => {
    setSelectedAnswers((prev) => ({ ...prev, [checkpoint.id]: checkpoint.correctIndex }));
    setSolvedCheckpoints((prev) => ({ ...prev, [checkpoint.id]: true }));
    setRevealedCheckpoints((prev) => ({ ...prev, [checkpoint.id]: true }));
  };

  const handleNext = () => {
    storageService.markGuideSeen(moduleId);
    setRecallMode(false);
    if (currentIndex + 1 >= items.length) {
      setIsCompleted(true);
      audioService.playSfx('correct');
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setRecallMode(false);
    if (isCompleted) {
      setIsCompleted(false);
      return;
    }
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleRestart = () => {
    setRecallMode(false);
    setCurrentIndex(0);
    setIsCompleted(false);
    setSelectedAnswers({});
    setSolvedCheckpoints({});
    setRevealedCheckpoints({});
    setViewMode('interactive');
  };

  const canUseInteractive = items.length > 0;
  const effectiveMode: GuideViewMode = canUseInteractive ? viewMode : 'text';
  const currentItem = items[Math.min(currentIndex, Math.max(0, items.length - 1))];
  const progressPercent = isCompleted
    ? 100
    : items.length > 0
      ? Math.round(((currentIndex + 1) / items.length) * 100)
      : 0;

  const isCurrentCheckpointSolved =
    currentItem?.kind !== 'checkpoint' || Boolean(solvedCheckpoints[currentItem.checkpoint.id]);

  return (
    <div className={styles.guideShell}>
      <FUIGlassPanel className={styles.guideCard}>
        <div className={styles.guideHeader}>
          <div className={styles.headerMeta}>
            {effectiveMode === 'interactive' ? (
              <>
                <span className={styles.stepPill}>
                  {isCompleted
                    ? t('guide_completed_badge', { defaultValue: 'Completed' })
                    : t('guide_step_counter', {
                        current: currentIndex + 1,
                        total: items.length,
                        defaultValue: `Step ${currentIndex + 1} of ${items.length}`,
                      })}
                </span>
                {!isCompleted && currentItem && (
                  <span className={styles.sectionEyebrow}>
                    {currentItem.kind === 'lesson'
                      ? currentItem.step.sectionTitle
                      : currentItem.badge === 'final'
                        ? t('guide_final_check', { defaultValue: 'Final Check' })
                        : t('guide_quick_check', { defaultValue: 'Quick Check' })}
                  </span>
                )}
              </>
            ) : (
              <span className={styles.referenceTitle}>
                {t('guide_full_reference', { defaultValue: 'Full Reference Guide' })}
              </span>
            )}
          </div>

          {canUseInteractive && (
            <div
              className={styles.modeSwitch}
              role="tablist"
              aria-label={t('guide_view_mode', { defaultValue: 'Guide view mode' })}
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveMode === 'interactive'}
                className={clsx(
                  styles.modeBtn,
                  effectiveMode === 'interactive' && styles.modeBtnActive,
                )}
                onClick={() => handleModeSwitch('interactive')}
              >
                {t('guide_mode_interactive', { defaultValue: 'Interactive' })}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveMode === 'text'}
                className={clsx(styles.modeBtn, effectiveMode === 'text' && styles.modeBtnActive)}
                onClick={() => handleModeSwitch('text')}
              >
                {t('guide_mode_text', { defaultValue: 'Full Text' })}
              </button>
            </div>
          )}
        </div>

        {effectiveMode === 'text' ? (
          <div className={styles.fullTextBody}>
            <CoreMarkdownRenderer content={content} />
          </div>
        ) : (
          <div className={styles.interactiveBody}>
            <div className={styles.progressTrack} aria-hidden="true">
              <div
                className={styles.progressFill}
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>

            {isCompleted ? (
              <div className={styles.completeCard}>
                <div className={styles.completeBadge} aria-hidden="true">
                  ✓
                </div>
                <h2 className={styles.completeTitle}>
                  {t('guide_complete_title', { defaultValue: 'Walkthrough Complete' })}
                </h2>
                <p className={styles.completeDesc}>
                  {t('guide_complete_desc', {
                    defaultValue:
                      'You have covered every step and checkpoint. Ready to test your recall in Practice mode, or browse the full text reference anytime.',
                  })}
                </p>
                <div className={styles.completeActions}>
                  {onStartPractice && (
                    <FUIButton variant="solid" onClick={onStartPractice}>
                      {t('guide_start_practice', { defaultValue: 'Start Practice' })}
                    </FUIButton>
                  )}
                  <FUIButton variant="outline" onClick={() => handleModeSwitch('text')}>
                    {t('guide_mode_text', { defaultValue: 'Full Text' })}
                  </FUIButton>
                  <FUIButton variant="outline" onClick={handleRestart}>
                    {t('guide_restart', { defaultValue: 'Restart' })}
                  </FUIButton>
                </div>
              </div>
            ) : currentItem?.kind === 'lesson' ? (
              <div className={styles.lessonPane}>
                <div className={styles.lessonTitleRow}>
                  <h2 className={styles.lessonTitle}>{currentItem.step.title}</h2>
                  {currentItem.step.hasTable && (
                    <button
                      type="button"
                      className={clsx(styles.recallToggle, recallMode && styles.recallToggleActive)}
                      aria-pressed={recallMode}
                      onClick={() => setRecallMode((prev) => !prev)}
                    >
                      {recallMode
                        ? t('guide_recall_off', { defaultValue: 'Show All Table Cells' })
                        : t('guide_recall_on', { defaultValue: 'Quiz Me on This Table' })}
                    </button>
                  )}
                </div>

                {recallMode && currentItem.step.hasTable && (
                  <p className={styles.recallHint}>
                    {t('guide_recall_hint', {
                      defaultValue: 'Tap or click any hidden cell to check your memory.',
                    })}
                  </p>
                )}

                <div
                  ref={markdownWrapperRef}
                  className={clsx(styles.lessonMarkdown, recallMode && styles.recallMode)}
                >
                  <CoreMarkdownRenderer content={currentItem.step.content} />
                </div>
              </div>
            ) : currentItem?.kind === 'checkpoint' ? (
              <div className={styles.checkpointPane}>
                <span className={styles.checkpointTag}>
                  {currentItem.badge === 'final'
                    ? t('guide_final_check', { defaultValue: 'Final Check' })
                    : t('guide_quick_check', { defaultValue: 'Quick Check' })}
                </span>
                <h2 className={styles.checkpointPrompt}>{currentItem.checkpoint.prompt}</h2>

                <div className={styles.optionsList}>
                  {currentItem.checkpoint.options.map((option, idx) => {
                    const selected = selectedAnswers[currentItem.checkpoint.id];
                    const isPicked = selected === idx;
                    const isSolved = Boolean(solvedCheckpoints[currentItem.checkpoint.id]);
                    const isCorrectChoice = idx === currentItem.checkpoint.correctIndex;
                    const showCorrect = isSolved && isCorrectChoice;
                    const showWrong = isPicked && !isCorrectChoice;

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isSolved}
                        className={clsx(
                          styles.choiceBtn,
                          showCorrect && styles.choiceCorrect,
                          showWrong && styles.choiceWrong,
                        )}
                        onClick={() => handleSelectOption(currentItem.checkpoint, idx)}
                      >
                        <span className={styles.choiceKey}>{CHOICE_LETTERS[idx] ?? idx + 1}</span>
                        <span className={styles.choiceText}>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedAnswers[currentItem.checkpoint.id] !== undefined && (
                  <div
                    className={clsx(
                      styles.checkpointFeedback,
                      solvedCheckpoints[currentItem.checkpoint.id]
                        ? styles.feedbackPass
                        : styles.feedbackRetry,
                    )}
                  >
                    {solvedCheckpoints[currentItem.checkpoint.id] ? (
                      <>
                        <div className={styles.feedbackTitle}>
                          {revealedCheckpoints[currentItem.checkpoint.id]
                            ? t('correct_answer', { defaultValue: 'Answer' })
                            : t('correct', { defaultValue: 'Correct!' })}
                        </div>
                        <p className={styles.feedbackText}>{currentItem.checkpoint.explanation}</p>
                      </>
                    ) : (
                      <div className={styles.retryRow}>
                        <span>
                          {t('guide_try_again', {
                            defaultValue: 'Not quite. Give another option a try.',
                          })}
                        </span>
                        <button
                          type="button"
                          className={styles.revealLink}
                          onClick={() => handleRevealCheckpoint(currentItem.checkpoint)}
                        >
                          {t('guide_show_answer', { defaultValue: 'Show answer' })}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : null}

            {!isCompleted && (
              <div className={styles.stepFooter}>
                <FUIButton variant="outline" onClick={handlePrev} disabled={currentIndex === 0}>
                  {t('guide_back', { defaultValue: 'Back' })}
                </FUIButton>

                <div className={styles.stepDots} aria-hidden="true">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      tabIndex={-1}
                      className={clsx(
                        styles.stepDot,
                        idx === currentIndex && styles.stepDotCurrent,
                        idx < currentIndex && styles.stepDotDone,
                        item.kind === 'checkpoint' && styles.stepDotCheck,
                      )}
                      onClick={() => {
                        if (idx <= currentIndex || isCurrentCheckpointSolved) {
                          setRecallMode(false);
                          setCurrentIndex(idx);
                        }
                      }}
                    />
                  ))}
                </div>

                <FUIButton
                  variant="solid"
                  onClick={handleNext}
                  disabled={!isCurrentCheckpointSolved}
                >
                  {currentIndex + 1 >= items.length
                    ? t('guide_finish', { defaultValue: 'Finish' })
                    : t('guide_continue', { defaultValue: 'Continue' })}
                </FUIButton>
              </div>
            )}
          </div>
        )}
      </FUIGlassPanel>
    </div>
  );
};
