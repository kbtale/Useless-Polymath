import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDefaultTitle, toTitleCase } from '@/utils/text';
import styles from './CommandPalette.module.scss';

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  keywords: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  modules: readonly { id: string; categoryKey: string }[];
  stylesList: readonly { id: string; label: string }[];
  onSelectModule: (id: string, mode?: 'tool' | 'practice' | 'guide') => void;
  onSelectStyle: (styleId: string) => void;
  onSelectLanguage: (lng: string) => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  modules,
  stylesList,
  onSelectModule,
  onSelectStyle,
  onSelectLanguage,
  onOpenStats,
  onOpenSettings,
}) => {
  const { t } = useTranslation(['common', 'navigation']);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: 'action-daily',
        label: t('daily_gauntlet_title', { defaultValue: 'Daily Polymath Gauntlet' }),
        group: t('daily_label', { defaultValue: 'Daily' }),
        keywords: 'daily gauntlet challenge hub streak',
        onSelect: () => onSelectModule('daily', 'tool'),
      },
      {
        id: 'action-review',
        label: `${t('smart_review_tab', { defaultValue: 'Smart Review' })} / ${t('blitz_tab', { defaultValue: '60s Blitz' })}`,
        group: t('practice', { defaultValue: 'Practice' }),
        keywords: 'review weakest skills spaced blitz sprint 60s timer difficulty',
        onSelect: () => onSelectModule('review', 'tool'),
      },
      {
        id: 'action-stats',
        label: t('stats', { defaultValue: 'Stats' }),
        group: t('actions_header', { defaultValue: 'Actions' }),
        keywords: 'stats analytics telemetry achievements heatmap',
        onSelect: onOpenStats,
      },
      {
        id: 'action-settings',
        label: t('settings', { defaultValue: 'Settings' }),
        group: t('actions_header', { defaultValue: 'Actions' }),
        keywords: 'settings preferences reset date format',
        onSelect: onOpenSettings,
      },
    ];

    for (const mod of modules) {
      const modName = toTitleCase(
        t(mod.id, { ns: 'navigation', defaultValue: formatDefaultTitle(mod.id) }),
      );
      const catName = toTitleCase(t(mod.categoryKey, { ns: 'common' }));
      list.push({
        id: `mod-tool-${mod.id}`,
        label: modName,
        group: catName,
        keywords: `${mod.id} ${modName} ${catName} tool visualizer`,
        onSelect: () => onSelectModule(mod.id, 'tool'),
      });
      list.push({
        id: `mod-practice-${mod.id}`,
        label: `${modName} - ${t('practice')}`,
        group: catName,
        keywords: `${mod.id} ${modName} ${catName} practice drill quiz`,
        onSelect: () => onSelectModule(mod.id, 'practice'),
      });
    }

    for (const s of stylesList) {
      list.push({
        id: `theme-${s.id}`,
        label: `${t('theme', { defaultValue: 'Theme' })}: ${s.label}`,
        group: t('style_label', { defaultValue: 'Style' }),
        keywords: `theme style ${s.id} ${s.label}`,
        onSelect: () => onSelectStyle(s.id),
      });
    }

    for (const lng of ['en', 'es', 'it']) {
      list.push({
        id: `lang-${lng}`,
        label: `${t('language', { defaultValue: 'Language' })}: ${lng.toUpperCase()}`,
        group: t('language', { defaultValue: 'Language' }),
        keywords: `language locale ${lng}`,
        onSelect: () => onSelectLanguage(lng),
      });
    }

    return list;
  }, [
    modules,
    onOpenSettings,
    onOpenStats,
    onSelectLanguage,
    onSelectModule,
    onSelectStyle,
    stylesList,
    t,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 18);
  }, [items, query]);

  const executeItem = (item: CommandItem | undefined) => {
    if (!item) return;
    onClose();
    item.onSelect();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(filtered[activeIndex]);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogBackdrop className={styles.backdrop} />
      <DialogContent className={styles.dialog} aria-labelledby="command-palette-title">
        <DialogTitle id="command-palette-title" style={{ display: 'none' }}>
          {t('command_palette', { defaultValue: 'Command Palette' })}
        </DialogTitle>
        <div className={styles.searchBar}>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={t('command_placeholder', {
              defaultValue: 'Jump to module, practice drill, theme, or language...',
            })}
            aria-label={t('command_palette', { defaultValue: 'Command Palette' })}
            className={styles.searchInput}
          />
          <span className={styles.kbdHint}>ESC</span>
        </div>

        <div className={styles.resultsList} role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              {t('no_results', { defaultValue: 'No matching commands.' })}
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={clsx(styles.resultItem, idx === activeIndex && styles.active)}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => executeItem(item)}
              >
                <span>{item.label}</span>
                <span className={styles.itemGroup}>{item.group}</span>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
