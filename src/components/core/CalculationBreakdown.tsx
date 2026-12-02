import clsx from 'clsx';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './CalculationBreakdown.module.scss';
import { FUIGlassPanel } from './FUIGlassPanel';

export interface BreakdownStep {
  label: string;
  input?: string;
  result: string;
  detail?: string;
}

export interface CalculationBreakdownProps {
  title?: string;
  steps: BreakdownStep[];
  summaryLabel?: string;
  summaryFormula?: string;
  summaryValue?: string;
  className?: string;
}

export const CalculationBreakdown: React.FC<CalculationBreakdownProps> = ({
  title,
  steps,
  summaryLabel,
  summaryFormula,
  summaryValue,
  className,
}) => {
  const { t } = useTranslation(['common']);

  if (steps.length === 0) return null;

  return (
    <FUIGlassPanel className={clsx(styles.breakdownPanel, className)}>
      <div className={styles.panelHeader}>
        <h3 className={styles.title}>
          {title || t('how_it_works', { defaultValue: 'How it works' })}
        </h3>
        <span className={styles.stepCountBadge}>{steps.length}</span>
      </div>

      <div className={styles.stepList}>
        {steps.map((step, idx) => (
          <div key={`${step.label}-${step.result}`} className={styles.stepCard}>
            <div className={styles.stepIndex} aria-hidden="true">
              {String(idx + 1).padStart(2, '0')}
            </div>
            <div className={styles.stepBody}>
              <div className={styles.stepHeader}>
                <span className={styles.stepTitle}>{step.label}</span>
                <span className={styles.stepResultPill}>{step.result}</span>
              </div>
              {(step.input || step.detail) && (
                <div className={styles.stepContent}>
                  {step.input && (
                    <div className={styles.stepInputRow}>
                      <span className={styles.stepMetaKey}>
                        {t('input_label', { defaultValue: 'Input' })}
                      </span>
                      <span className={styles.stepMetaVal}>{step.input}</span>
                    </div>
                  )}
                  {step.detail && <div className={styles.stepDetails}>{step.detail}</div>}
                </div>
              )}
            </div>
          </div>
        ))}

        {summaryValue && (
          <div className={styles.finalResult}>
            <div className={styles.finalResultMeta}>
              <span className={styles.finalResultLabel}>
                {summaryLabel || t('result_label', { defaultValue: 'Result' })}
              </span>
              {summaryFormula && (
                <span className={styles.finalResultFormula}>{summaryFormula}</span>
              )}
            </div>
            <div className={styles.finalResultValue}>{summaryValue}</div>
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};

export interface ModuleWorkbenchProps {
  children: React.ReactNode;
  breakdown?: React.ReactNode;
  className?: string;
}

export const ModuleWorkbench: React.FC<ModuleWorkbenchProps> = ({
  children,
  breakdown,
  className,
}) => {
  if (!breakdown) {
    return <div className={clsx(styles.singleWorkbench, className)}>{children}</div>;
  }

  return (
    <div className={clsx(styles.workbenchLayout, className)}>
      <div className={styles.primaryColumn}>{children}</div>
      <div className={styles.breakdownColumn}>{breakdown}</div>
    </div>
  );
};
