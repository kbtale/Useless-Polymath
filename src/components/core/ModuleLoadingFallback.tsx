import clsx from 'clsx';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './ModuleLoadingFallback.module.scss';

export const ModuleLoadingFallback: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <div
      className={styles.skeletonWorkbench}
      role="status"
      aria-busy="true"
      aria-label={t('loading_system', { defaultValue: 'Loading module' })}
    >
      <div className={styles.skeletonCard}>
        <div className={clsx(styles.skeletonLine, styles.titleLine)} />
        <div className={clsx(styles.skeletonLine, styles.shortLine)} />
        <div className={clsx(styles.skeletonLine, styles.blockLine)} />
        <div className={clsx(styles.skeletonLine, styles.tallBlock)} />
      </div>
      <div className={styles.skeletonCard}>
        <div className={clsx(styles.skeletonLine, styles.mediumLine)} />
        <div className={clsx(styles.skeletonLine, styles.tallBlock)} />
        <div className={clsx(styles.skeletonLine, styles.mediumLine)} />
      </div>
    </div>
  );
};
