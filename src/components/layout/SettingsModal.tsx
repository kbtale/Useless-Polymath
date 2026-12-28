import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { audioService } from '@/services/audio';
import { type DateFormat, storageService } from '@/services/storage';
import { formatDefaultTitle, toTitleCase } from '@/utils/text';
import { FUIButton } from '../core/FUIButton';
import styles from './AppShell.module.scss';

export interface ModuleItem {
  id: string;
  categoryKey: string;
}

export interface StyleOption {
  id: string;
  label: string;
}

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  modules: ModuleItem[];
  stylesList: StyleOption[];
  activeStyle: string;
  onStyleChange: (style: string) => void;
  hiddenCategories: string[];
  onToggleCategory: (categoryKey: string) => void;
  hiddenModules: string[];
  onToggleModule: (moduleId: string) => void;
  onResetIndividual: (moduleId: string) => void;
  onResetAll: () => void;
  scoresVersion: number;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  modules,
  stylesList,
  activeStyle,
  onStyleChange,
  hiddenCategories,
  onToggleCategory,
  hiddenModules,
  onToggleModule,
  onResetIndividual,
  onResetAll,
  scoresVersion,
}) => {
  const { t, i18n } = useTranslation(['common', 'navigation']);
  const [dateFormat, setDateFormatState] = useState<DateFormat>(() =>
    storageService.getDateFormat(),
  );
  const [sfxEnabled, setSfxEnabledState] = useState<boolean>(() => audioService.isSfxEnabled());
  const [confirmingResetAll, setConfirmingResetAll] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDateFormatState(storageService.getDateFormat());
      setSfxEnabledState(audioService.isSfxEnabled());
    } else {
      setConfirmingResetAll(false);
    }
  }, [isOpen]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    storageService.setLanguage(lng);
  };

  const currentLang = (i18n.language || 'en').slice(0, 2);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogBackdrop className={styles.modalOverlay} />
      <DialogContent aria-labelledby="settings-dialog-title" className={styles.settingsModal}>
        <div className={styles.modalHeader}>
          <DialogTitle id="settings-dialog-title" className={styles.modalTitle}>
            {t('settings', 'Settings')}
          </DialogTitle>
          <DialogClose
            aria-label={t('close', { ns: 'common', defaultValue: 'Close settings' })}
            className={styles.closeBtn}
          >
            ×
          </DialogClose>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.settingsSection}>
            <h3 className={styles.sectionHeader}>{t('general', 'General')}</h3>

            <div className={styles.settingsRow}>
              <label htmlFor="settings-theme-select" className={styles.rowLabel}>
                {t('theme', 'Style Theme')}
              </label>
              <select
                id="settings-theme-select"
                aria-label={t('theme', 'Style Theme')}
                value={activeStyle}
                onChange={(e) => onStyleChange(e.target.value)}
                className={styles.selectInput}
              >
                {stylesList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.settingsRow}>
              <span className={styles.rowLabel}>{t('language', 'Language')}</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['en', 'es', 'it'].map((lng) => (
                  <FUIButton
                    key={lng}
                    aria-label={`Switch language to ${lng.toUpperCase()}`}
                    onClick={() => changeLanguage(lng)}
                    variant={currentLang === lng ? 'solid' : 'outline'}
                    style={{
                      padding: '0.25rem 0.75rem',
                      minHeight: '32px',
                      fontSize: '0.7rem',
                    }}
                  >
                    {lng.toUpperCase()}
                  </FUIButton>
                ))}
              </div>
            </div>

            <div className={styles.settingsRow}>
              <label htmlFor="settings-date-format-select" className={styles.rowLabel}>
                {t('date_format', 'Date Format')}
              </label>
              <select
                id="settings-date-format-select"
                aria-label={t('date_format', 'Date Format')}
                value={dateFormat}
                onChange={(e) => {
                  const next = e.target.value as DateFormat;
                  setDateFormatState(next);
                  storageService.setDateFormat(next);
                }}
                className={styles.selectInput}
              >
                <option value="DMY">DD / MM / YYYY</option>
                <option value="MDY">MM / DD / YYYY</option>
                <option value="YMD">YYYY / MM / DD</option>
              </select>
            </div>

            <div className={styles.settingsRow}>
              <span className={styles.rowLabel}>
                {t('tactile_sfx', { defaultValue: 'Tactile Sound Effects' })}
              </span>
              <FUIButton
                variant={sfxEnabled ? 'solid' : 'outline'}
                onClick={() => {
                  const next = !sfxEnabled;
                  setSfxEnabledState(next);
                  audioService.setSfxEnabled(next);
                  if (next) audioService.playSfx('correct');
                }}
                style={{ padding: '0.3rem 0.75rem', fontSize: '0.72rem' }}
              >
                {sfxEnabled
                  ? t('sfx_on', { defaultValue: 'On' })
                  : t('sfx_off', { defaultValue: 'Off' })}
              </FUIButton>
            </div>

            <div
              className={styles.settingsRow}
              style={{
                marginTop: '1.25rem',
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '1.25rem',
              }}
            >
              <span className={styles.rowLabel}>
                {t('master_stats_control', 'Reset All Progress')}
              </span>
              {confirmingResetAll ? (
                <div className={styles.inlineConfirmBox} role="alert">
                  <p className={styles.inlineConfirmText}>{t('confirm_reset_all')}</p>
                  <div className={styles.inlineConfirmActions}>
                    <FUIButton onClick={() => setConfirmingResetAll(false)} variant="outline">
                      {t('cancel', 'Cancel')}
                    </FUIButton>
                    <FUIButton
                      onClick={() => {
                        setConfirmingResetAll(false);
                        onResetAll();
                      }}
                      variant="outline"
                      style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                    >
                      {t('confirm', 'Confirm')}
                    </FUIButton>
                  </div>
                </div>
              ) : (
                <FUIButton
                  onClick={() => setConfirmingResetAll(true)}
                  variant="outline"
                  style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                >
                  {t('reset_all_scores', 'Reset All Practice Scores')}
                </FUIButton>
              )}
            </div>
          </div>

          <div className={clsx(styles.settingsSection, styles.scoreboardSection)}>
            <h3 className={styles.sectionHeader}>
              {t('practice_scoreboards', 'Practice Scoreboards & Visibility')}
            </h3>
            <div key={scoresVersion} className={styles.scoreboardTableContainer}>
              <table className={styles.scoreboardTable}>
                <thead>
                  <tr>
                    <th>{t('category_header', 'Category')}</th>
                    <th>{t('module_header', 'Module')}</th>
                    <th style={{ textAlign: 'center' }}>{t('visible_header', 'Show')}</th>
                    <th>{t('streak_header', 'Streak')}</th>
                    <th>{t('high_score_header', 'High Score')}</th>
                    <th>{t('actions_header', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {modules.map((m) => {
                    const streak = storageService.getStreak(m.id);
                    const high = storageService.getHighScore(m.id);
                    const isCatVisible = !hiddenCategories.includes(m.categoryKey);
                    const isModVisible = !hiddenModules.includes(m.id);
                    const categoryName = toTitleCase(t(m.categoryKey, { ns: 'common' }));
                    const moduleName = toTitleCase(
                      t(m.id, {
                        ns: 'navigation',
                        defaultValue: formatDefaultTitle(m.id),
                      }),
                    );
                    return (
                      <tr key={m.id}>
                        <td>
                          <label
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Toggle category ${categoryName}`}
                              checked={isCatVisible}
                              onChange={() => onToggleCategory(m.categoryKey)}
                              className={styles.visibilityCheckbox}
                            />
                            <span style={{ opacity: isCatVisible ? 1 : 0.5 }}>{categoryName}</span>
                          </label>
                        </td>
                        <td style={{ opacity: isModVisible && isCatVisible ? 1 : 0.5 }}>
                          {moduleName}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            aria-label={`Toggle module ${moduleName}`}
                            checked={isModVisible}
                            onChange={() => onToggleModule(m.id)}
                            disabled={!isCatVisible}
                            className={styles.visibilityCheckbox}
                          />
                        </td>
                        <td>{streak}</td>
                        <td>{high}</td>
                        <td>
                          <button
                            type="button"
                            className={styles.rowResetBtn}
                            aria-label={`Reset score for ${moduleName}`}
                            onClick={() => onResetIndividual(m.id)}
                          >
                            {t('reset', 'Reset')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
