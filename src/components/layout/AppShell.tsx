import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { storageService } from '@/services/storage';
import { formatDefaultTitle, toTitleCase } from '@/utils/text';
import { FUIButton } from '../core/FUIButton';
import { StatsModal } from '../stats/StatsModal';
import styles from './AppShell.module.scss';
import { CommandPalette } from './CommandPalette';
import { SettingsModal } from './SettingsModal';

interface Module {
  id: string;
  categoryKey: string;
}

const MODULES: Module[] = [
  { id: 'doomsday', categoryKey: 'modules.chronometry' },
  { id: 'time_zones', categoryKey: 'modules.chronometry' },
  { id: 'moon', categoryKey: 'modules.chronometry' },
  { id: 'ordinal', categoryKey: 'modules.chronometry' },

  { id: 'binary', categoryKey: 'modules.logic' },
  { id: 'hexadecimal', categoryKey: 'modules.logic' },
  { id: 'roman_numerals', categoryKey: 'modules.logic' },
  { id: 'bitwise', categoryKey: 'modules.logic' },
  { id: 'rule_72', categoryKey: 'modules.logic' },
  { id: 'luhn_algorithm', categoryKey: 'modules.logic' },
  { id: 'ean_13', categoryKey: 'modules.logic' },

  { id: 'morse_code', categoryKey: 'modules.cryptography' },
  { id: 'nato_alphabet', categoryKey: 'modules.cryptography' },
  { id: 'caesar_cipher', categoryKey: 'modules.cryptography' },
  { id: 'braille', categoryKey: 'modules.cryptography' },
  { id: 'semaphore', categoryKey: 'modules.cryptography' },

  { id: 'subnetting', categoryKey: 'modules.networks' },
  { id: 'color_theory', categoryKey: 'modules.networks' },
  { id: 'ascii', categoryKey: 'modules.networks' },
  { id: 'storage_units', categoryKey: 'modules.networks' },

  { id: 'periodic_table', categoryKey: 'modules.science' },
  { id: 'thermodynamics', categoryKey: 'modules.science' },

  { id: 'resistor_codes', categoryKey: 'modules.electronics' },

  { id: 'card_counting', categoryKey: 'modules.games' },
];

interface AppShellProps {
  children: React.ReactNode;
  activeModule: string;
  onModuleChange: (id: string) => void;
  mode: 'tool' | 'practice' | 'guide';
  onModeChange: (mode: 'tool' | 'practice' | 'guide') => void;
  onNavigate?: (id: string, mode?: 'tool' | 'practice' | 'guide') => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  activeModule,
  onModuleChange,
  mode,
  onModeChange,
  onNavigate,
}) => {
  const { t, i18n } = useTranslation(['common', 'navigation']);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showMasterResetConfirm, setShowMasterResetConfirm] = useState(false);
  const [scoresVersion, setScoresVersion] = useState(0);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return storageService.getSidebarCollapsed();
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      storageService.setSidebarCollapsed(next);
      return next;
    });
  };

  const [hiddenModules, setHiddenModules] = useState<string[]>(() => {
    return storageService.getHiddenModules();
  });

  const [hiddenCategories, setHiddenCategories] = useState<string[]>(() => {
    return storageService.getHiddenCategories();
  });

  const [collapsedCategories, setCollapsedCategories] = useState<string[]>(() => {
    return storageService.getCollapsedCategories();
  });

  const toggleCategoryCollapse = (catKey: string) => {
    setCollapsedCategories((prev) => {
      const next = prev.includes(catKey) ? prev.filter((k) => k !== catKey) : [...prev, catKey];
      storageService.setCollapsedCategories(next);
      return next;
    });
  };

  const toggleModuleVisibility = (moduleId: string) => {
    setHiddenModules((prev) => {
      const next = prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId];
      storageService.setHiddenModules(next);
      return next;
    });
  };

  const toggleCategoryVisibility = (catKey: string) => {
    setHiddenCategories((prev) => {
      const next = prev.includes(catKey) ? prev.filter((k) => k !== catKey) : [...prev, catKey];
      storageService.setHiddenCategories(next);
      return next;
    });
  };

  const handleIndividualReset = (moduleId: string) => {
    storageService.resetModuleScores(moduleId);
    setScoresVersion((v) => v + 1);
  };

  const handleMasterReset = () => {
    setShowMasterResetConfirm(true);
  };

  const confirmMasterReset = () => {
    storageService.resetAllScores(MODULES);
    setScoresVersion((v) => v + 1);
    setShowMasterResetConfirm(false);
  };

  const STYLES = [
    { id: 'mono', label: 'MONO' },
    { id: 'wellfound', label: 'WELLFOUND' },
    { id: 'ori', label: 'ORI' },
    { id: 'motherduck', label: 'MOTHERDUCK' },
  ];

  const [activeStyle, setActiveStyle] = useState(() => {
    return storageService.getAppStyle('mono');
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-style', activeStyle);
    storageService.setAppStyle(activeStyle);
  }, [activeStyle]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    storageService.setLanguage(lng);
  };

  const categories = Array.from(new Set(MODULES.map((m) => m.categoryKey)));

  const currentModule = MODULES.find((m) => m.id === activeModule);

  const isSpecialRoute = activeModule === 'daily' || activeModule === 'review';

  const categoryName =
    activeModule === 'daily'
      ? t('daily_label', { defaultValue: 'Daily' })
      : activeModule === 'review'
        ? t('smart_review_tab', { defaultValue: 'Smart Review' })
        : currentModule
          ? toTitleCase(t(currentModule.categoryKey, { ns: 'common' }))
          : 'UNKNOWN';

  const moduleName =
    activeModule === 'daily'
      ? t('daily_gauntlet_title', { defaultValue: 'Daily Polymath Gauntlet' })
      : activeModule === 'review'
        ? t('blitz_tab', { defaultValue: 'Smart Review & 60s Blitz' })
        : currentModule
          ? toTitleCase(
              t(currentModule.id, {
                ns: 'navigation',
                defaultValue: formatDefaultTitle(currentModule.id),
              }),
            )
          : 'UNKNOWN';

  return (
    <div className={styles.appShell}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => {
              if (window.innerWidth <= 768) {
                setIsMobileMenuOpen((prev) => !prev);
              } else {
                toggleSidebar();
              }
            }}
            aria-label="Toggle Navigation Sidebar"
            aria-expanded={!isSidebarCollapsed}
            aria-controls="main-sidebar"
          >
            ☰
          </button>
          <div className={styles.title}>
            <img src="/Logo.svg" alt="Useless Polymath" className={styles.logo} />
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.styleControl}>
            <label htmlFor="theme-style-select" className={styles.styleLabel}>
              {t('style_label')}:
            </label>
            <select
              id="theme-style-select"
              aria-label="Theme Style"
              value={activeStyle}
              onChange={(e) => setActiveStyle(e.target.value)}
              className={styles.styleSelect}
            >
              {STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.langControl}>
            <label
              htmlFor="header-language-select"
              className={styles.langLabel}
              title={t('language', { ns: 'common', defaultValue: 'Language' })}
            >
              <svg
                className={styles.langIcon}
                viewBox="0 0 24 24"
                width="16"
                height="16"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 8 6 6" />
                <path d="m4 14 6-6 2-3" />
                <path d="M2 5h12" />
                <path d="M7 2h1" />
                <path d="m22 22-5-10-5 10" />
                <path d="M14 18h6" />
              </svg>
            </label>
            <select
              id="header-language-select"
              aria-label={t('language', 'Language')}
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className={styles.langSelect}
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="it">IT</option>
            </select>
          </div>

          <FUIButton
            id="command-open-btn"
            aria-label={t('command_palette', { defaultValue: 'Command Palette' })}
            onClick={() => setShowCommandPalette(true)}
            variant="outline"
          >
            ⌘K
          </FUIButton>

          <FUIButton
            id="stats-open-btn"
            aria-haspopup="dialog"
            aria-expanded={showStats}
            onClick={() => setShowStats(true)}
          >
            {t('stats', { ns: 'common', defaultValue: 'Stats' })}
          </FUIButton>

          <FUIButton
            id="settings-open-btn"
            aria-haspopup="dialog"
            aria-expanded={showSettings}
            onClick={() => setShowSettings(true)}
          >
            {t('settings')}
          </FUIButton>
        </div>
        <div className={styles.cornerDeco} />
      </header>

      <div className={styles.mainLayout}>
        <aside
          id="main-sidebar"
          data-testid="main-sidebar"
          aria-label="Module Navigation"
          className={clsx(
            styles.sidebar,
            isSidebarCollapsed && styles.collapsed,
            isMobileMenuOpen && styles.mobileOpen,
          )}
        >
          <div className={styles.scrollArea}>
            <div className={styles.categorySection}>
              <button
                type="button"
                aria-current={activeModule === 'daily' ? 'page' : undefined}
                className={clsx(styles.menuItem, activeModule === 'daily' && styles.active)}
                onClick={() => {
                  onModuleChange('daily');
                  setIsMobileMenuOpen(false);
                }}
              >
                {t('daily_gauntlet_title', { defaultValue: 'Daily Gauntlet' })}
              </button>
              <button
                type="button"
                aria-current={activeModule === 'review' ? 'page' : undefined}
                className={clsx(styles.menuItem, activeModule === 'review' && styles.active)}
                onClick={() => {
                  onModuleChange('review');
                  setIsMobileMenuOpen(false);
                }}
              >
                {t('smart_review_tab', { defaultValue: 'Smart Review & Blitz' })}
              </button>
            </div>
            {categories
              .filter((catKey) => {
                if (hiddenCategories.includes(catKey)) return false;
                const catModules = MODULES.filter((m) => m.categoryKey === catKey);
                const visibleCatModules = catModules.filter((m) => !hiddenModules.includes(m.id));
                return visibleCatModules.length > 0;
              })
              .map((catKey) => {
                const isCollapsed = collapsedCategories.includes(catKey);
                const visibleCatModules = MODULES.filter(
                  (m) => m.categoryKey === catKey && !hiddenModules.includes(m.id),
                );

                return (
                  <div key={catKey} className={styles.categorySection}>
                    <button
                      type="button"
                      className={styles.sectionHeaderBtn}
                      onClick={() => toggleCategoryCollapse(catKey)}
                      aria-expanded={!isCollapsed}
                      aria-controls={`category-modules-${catKey}`}
                    >
                      <span className={styles.sectionTitle}>
                        {t(catKey, { ns: 'common', defaultValue: catKey })}
                      </span>
                      <span className={styles.collapseIcon} aria-hidden="true">
                        {isCollapsed ? '+' : '−'}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <ul id={`category-modules-${catKey}`} className={styles.menuList}>
                        {visibleCatModules.map((m) => (
                          <li key={m.id}>
                            <button
                              type="button"
                              aria-current={activeModule === m.id ? 'page' : undefined}
                              className={clsx(
                                styles.menuItem,
                                activeModule === m.id && styles.active,
                              )}
                              onClick={() => {
                                onModuleChange(m.id);
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              {toTitleCase(
                                t(m.id, {
                                  ns: 'navigation',
                                  defaultValue: formatDefaultTitle(m.id),
                                }),
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
          </div>

          <div className={`${styles.crosshair} ${styles['ch-tl']}`} />
          <div className={`${styles.crosshair} ${styles['ch-br']}`} />
        </aside>

        {isMobileMenuOpen && (
          <button
            type="button"
            className={styles.mobileBackdrop}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
          />
        )}

        <main className={styles.contentArea}>
          <div className={styles.statusBar} role="status">
            {`${t('home')} > ${categoryName} > ${moduleName}`}
          </div>

          {!isSpecialRoute && (
            <div className={styles.tabs} role="tablist" aria-label="Module Views">
              <div className={styles.tabGroup}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'tool'}
                  aria-controls="tab-content-panel"
                  className={clsx(styles.tabBtn, mode === 'tool' && styles.active)}
                  onClick={() => onModeChange('tool')}
                >
                  {t('visualizer')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'practice'}
                  aria-controls="tab-content-panel"
                  className={clsx(styles.tabBtn, mode === 'practice' && styles.active)}
                  onClick={() => onModeChange('practice')}
                >
                  {t('practice')}
                </button>
              </div>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'guide'}
                aria-controls="tab-content-panel"
                className={clsx(styles.tabBtn, mode === 'guide' && styles.active, styles.helpTab)}
                onClick={() => onModeChange('guide')}
              >
                {t('guide')}
              </button>
            </div>
          )}

          <div id="tab-content-panel" role="tabpanel" className={styles.workspace}>
            {children}
          </div>
        </main>
      </div>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        modules={MODULES}
        stylesList={STYLES}
        activeStyle={activeStyle}
        onStyleChange={setActiveStyle}
        hiddenCategories={hiddenCategories}
        onToggleCategory={toggleCategoryVisibility}
        hiddenModules={hiddenModules}
        onToggleModule={toggleModuleVisibility}
        onResetIndividual={handleIndividualReset}
        onResetAll={handleMasterReset}
        scoresVersion={scoresVersion}
      />

      <StatsModal isOpen={showStats} onClose={() => setShowStats(false)} />

      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        modules={MODULES}
        stylesList={STYLES}
        onSelectModule={(id, targetMode) => {
          if (onNavigate) {
            onNavigate(id, targetMode ?? 'tool');
          } else {
            onModuleChange(id);
            if (targetMode) onModeChange(targetMode);
          }
        }}
        onSelectStyle={setActiveStyle}
        onSelectLanguage={changeLanguage}
        onOpenStats={() => setShowStats(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <AlertDialog open={showMasterResetConfirm} onOpenChange={setShowMasterResetConfirm}>
        <AlertDialogBackdrop className={styles.modalOverlay} />
        <AlertDialogContent className={styles.confirmDialog}>
          <AlertDialogTitle className={styles.confirmTitle}>
            {t('master_stats_control', { defaultValue: 'Master Stats Reset' })}
          </AlertDialogTitle>
          <AlertDialogDescription className={styles.confirmDesc}>
            {t('confirm_reset_all')}
          </AlertDialogDescription>
          <div className={styles.confirmActions}>
            <AlertDialogClose className={styles.confirmCancelBtn}>
              {t('cancel', { defaultValue: 'Cancel' })}
            </AlertDialogClose>
            <FUIButton
              onClick={confirmMasterReset}
              variant="outline"
              style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
            >
              {t('confirm', { defaultValue: 'Confirm' })}
            </FUIButton>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
