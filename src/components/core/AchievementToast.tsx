import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from '@ui-sdk/react/toast';
import type React from 'react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ACHIEVEMENT_UNLOCKED_EVENT, type AchievementUnlockedDetail } from '@/services/storage';
import styles from './AchievementToast.module.scss';

export const AchievementToast: React.FC = () => {
  const { t } = useTranslation(['stats', 'common']);

  useEffect(() => {
    const handleUnlock = (event: Event) => {
      const customEvent = event as CustomEvent<AchievementUnlockedDetail>;
      if (!customEvent.detail) return;

      const title = t(customEvent.detail.titleKey, { defaultValue: customEvent.detail.id });
      const description = t(customEvent.detail.descriptionKey, { defaultValue: '' });
      toast(title, {
        description,
        duration: 5000,
      });
    };

    window.addEventListener(ACHIEVEMENT_UNLOCKED_EVENT, handleUnlock);
    return () => window.removeEventListener(ACHIEVEMENT_UNLOCKED_EVENT, handleUnlock);
  }, [t]);

  return (
    <ToastRegion
      className={styles.toastContainer}
      aria-label={t('achievement_unlocked_banner', { defaultValue: 'Notifications' })}
    >
      {() => (
        <Toast className={styles.toast}>
          <div className={styles.toastContent}>
            <span className={styles.toastTag}>
              {t('achievement_unlocked_banner', { defaultValue: 'Achievement Unlocked' })}
            </span>
            <ToastTitle className={styles.toastTitle} />
            <ToastDescription className={styles.toastDesc} />
          </div>
          <ToastClose
            className={styles.closeButton}
            aria-label={t('close', { ns: 'common', defaultValue: 'Close' })}
          >
            ×
          </ToastClose>
        </Toast>
      )}
    </ToastRegion>
  );
};
