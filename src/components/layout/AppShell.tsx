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
import { useEffect, useRef, useState } from 'react';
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
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setIsMobileViewport(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0;
    }
  }, [isMobileMenuOpen]);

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
    { id: 'mono', label: 'Mono' },
    { id: 'wellfound', label: 'Wellfound' },
    { id: 'ori', label: 'Ori' },
    { id: 'motherduck', label: 'Motherduck' },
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
          : t('home');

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
          : formatDefaultTitle(activeModule);

  const currentLang = (i18n.language || 'en').slice(0, 2);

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
            aria-expanded={isMobileViewport ? isMobileMenuOpen : !isSidebarCollapsed}
            aria-controls="main-sidebar"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>

          <button
            type="button"
            className={styles.brandButton}
            onClick={() => onModuleChange('daily')}
          >
            <img src="/Logo.svg" alt="Useless Polymath" className={styles.logo} />
            <span className={styles.brandWordmark}>Useless Polymath</span>
          </button>
        </div>

        <div className={styles.headerRight}>
          <button
            id="command-open-btn"
            type="button"
            className={styles.commandTrigger}
            aria-label={t('command_palette', { defaultValue: 'Command Palette' })}
            onClick={() => setShowCommandPalette(true)}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className={styles.commandLabel}>
              {t('command_palette', { defaultValue: 'Search' })}
            </span>
            <kbd className={styles.commandKbd}>⌘K</kbd>
          </button>

          <div className={styles.selectPill}>
            <select
              id="theme-style-select"
              aria-label="Theme Style"
              value={activeStyle}
              onChange={(e) => setActiveStyle(e.target.value)}
              className={styles.headerSelect}
            >
              {STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.selectPill}>
            <select
              id="header-language-select"
              aria-label={t('language', { defaultValue: 'Language' })}
              value={currentLang}
              onChange={(e) => changeLanguage(e.target.value)}
              className={styles.headerSelect}
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="it">IT</option>
            </select>
          </div>

          <button
            id="stats-open-btn"
            type="button"
            className={styles.headerActionBtn}
            aria-haspopup="dialog"
            aria-expanded={showStats}
            onClick={() => setShowStats(true)}
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>{t('stats', { ns: 'common', defaultValue: 'Stats' })}</span>
          </button>

          <button
            id="settings-open-btn"
            type="button"
            className={styles.headerActionBtn}
            aria-haspopup="dialog"
            aria-expanded={showSettings}
            onClick={() => setShowSettings(true)}
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>{t('settings')}</span>
          </button>
        </div>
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
          <div ref={scrollAreaRef} className={styles.scrollArea}>
            <div className={styles.featuredSection}>
              <button
                type="button"
                aria-current={activeModule === 'daily' ? 'page' : undefined}
                className={clsx(styles.featuredItem, activeModule === 'daily' && styles.active)}
                onClick={() => {
                  onModuleChange('daily');
                  setIsMobileMenuOpen(false);
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="5" />
                </svg>
                <span>{t('daily_gauntlet_title', { defaultValue: 'Daily Gauntlet' })}</span>
              </button>

              <button
                type="button"
                aria-current={activeModule === 'review' ? 'page' : undefined}
                className={clsx(styles.featuredItem, activeModule === 'review' && styles.active)}
                onClick={() => {
                  onModuleChange('review');
                  setIsMobileMenuOpen(false);
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span>{t('smart_review_tab', { defaultValue: 'Smart Review' })}</span>
              </button>
            </div>

            <div className={styles.sidebarDivider} />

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
                      <span className={styles.sectionMeta}>
                        <span className={styles.sectionCount}>{visibleCatModules.length}</span>
                        <svg
                          viewBox="0 0 24 24"
                          width="13"
                          height="13"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className={clsx(styles.chevron, isCollapsed && styles.chevronCollapsed)}
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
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
          <div className={styles.workspaceBar}>
            <div className={styles.breadcrumb} role="status">
              <span className={styles.breadcrumbDim}>{categoryName}</span>
              <span className={styles.breadcrumbSep} aria-hidden="true">
                /
              </span>
              <span className={styles.breadcrumbCurrent}>{moduleName}</span>
            </div>

            {!isSpecialRoute && (
              <div className={styles.segmentedTabs} role="tablist" aria-label="Module Views">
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
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'guide'}
                  aria-controls="tab-content-panel"
                  className={clsx(styles.tabBtn, mode === 'guide' && styles.active)}
                  onClick={() => onModeChange('guide')}
                >
                  {t('guide')}
                </button>
              </div>
            )}
          </div>

          <div id="tab-content-panel" role="tabpanel" className={styles.workspace}>
            <div className={styles.workspaceInner}>{children}</div>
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
