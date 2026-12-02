import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { ELEMENTS, type Element, type ElementCategory } from './logic';
import styles from './PeriodicTable.module.scss';

const MAIN_ELEMENTS = ELEMENTS.filter((e) => e.period <= 7);
const F_BLOCK_ELEMENTS = ELEMENTS.filter((e) => e.period > 7);
const DEFAULT_ELEMENT = ELEMENTS.find((e) => e.number === 6) ?? ELEMENTS[0];

const CATEGORY_TRAITS: Record<ElementCategory, string> = {
  alkali: 'Soft, shiny metals with 1 outer electron that react eagerly with water and air.',
  alkaline: 'Reactive metals with 2 outer electrons, commonly found in rocks and minerals.',
  transition:
    'Sturdy everyday metals that conduct heat and electricity well and form colorful compounds.',
  lanthanide: 'Rare-earth metals prized for strong magnets, lasers, and bright display screens.',
  actinide: 'Heavy radioactive metals; every element past Uranium is made in laboratories.',
  metalloid:
    'In-between elements that act partly like metals and partly like nonmetals, ideal for computer chips.',
  nonmetal:
    'Elements that share or attract electrons easily and form the building blocks of air and living things.',
  halogen: 'Highly reactive salt-forming elements that need just 1 more electron to feel stable.',
  noble: 'Calm, colorless gases with full outer electron shells that rarely react with anything.',
  unknown:
    'Very heavy lab-made elements that exist for fractions of a second before breaking apart.',
};

export const PeriodicTableTool: React.FC = () => {
  const { t } = useTranslation('periodic_table');
  const [selectedElement, setSelectedElement] = useState<Element>(DEFAULT_ELEMENT);

  const protons = selectedElement.number;
  const electrons = selectedElement.number;
  const roundedMass = Math.round(selectedElement.mass);
  const neutrons = Math.max(0, roundedMass - protons);
  const actualPeriod =
    selectedElement.period <= 7 ? selectedElement.period : selectedElement.period === 8 ? 6 : 7;
  const categoryLabel = t(`category_${selectedElement.category}`);
  const elementName = t(`elements.${selectedElement.symbol}`);
  const familyPlacement =
    selectedElement.period > 7
      ? `Row ${actualPeriod} means its electrons sit in ${actualPeriod} shells around the nucleus. It sits in the ${categoryLabel.toLowerCase()} row below the main chart so the table stays compact.`
      : selectedElement.category === 'unknown'
        ? `Row ${actualPeriod} means its electrons sit in ${actualPeriod} ${actualPeriod === 1 ? 'shell' : 'shells'} around the nucleus, and column ${selectedElement.group} places it among the superheavy lab-made elements.`
        : `Row ${actualPeriod} means its electrons sit in ${actualPeriod} ${actualPeriod === 1 ? 'shell' : 'shells'} around the nucleus, and column ${selectedElement.group} places it in the ${categoryLabel.toLowerCase()} family.`;

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Count the particles inside',
      result: `${protons} protons, ${neutrons} neutrons`,
      detail: `${elementName} has atomic number ${protons}, which means ${protons} ${protons === 1 ? 'proton' : 'protons'} and ${electrons} ${electrons === 1 ? 'electron' : 'electrons'}. Subtracting ${protons} from its rounded atomic mass (${roundedMass}) gives about ${neutrons} ${neutrons === 1 ? 'neutron' : 'neutrons'}.`,
    },
    {
      label: 'Find its row and column',
      result: `Row ${actualPeriod}, Column ${selectedElement.group}`,
      detail: familyPlacement,
    },
    {
      label: 'What makes this family special',
      result: categoryLabel,
      detail: CATEGORY_TRAITS[selectedElement.category],
    },
  ];

  return (
    <div className={styles.toolContainer}>
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.scrollContainer}>
          <div className={styles.gridWrapper}>
            <div className={styles.mainGrid}>
              {MAIN_ELEMENTS.map((el) => (
                <button
                  key={el.number}
                  type="button"
                  aria-label={`${el.symbol}, atomic number ${el.number}`}
                  aria-pressed={selectedElement.number === el.number}
                  className={clsx(
                    styles.elementCell,
                    styles[el.category],
                    selectedElement.number === el.number && styles.active,
                  )}
                  style={{
                    gridColumn: el.group,
                    gridRow: el.period,
                  }}
                  onClick={() => setSelectedElement(el)}
                  onMouseEnter={() => setSelectedElement(el)}
                >
                  <div className={styles.atomicNumber}>{el.number}</div>
                  <div className={styles.symbol}>{el.symbol}</div>
                </button>
              ))}
            </div>

            <div className={styles.fBlockGrid}>
              {F_BLOCK_ELEMENTS.map((el) => {
                const colOffset = 3;
                const indexInRow = el.number >= 89 ? el.number - 89 : el.number - 57;

                return (
                  <button
                    key={el.number}
                    type="button"
                    aria-label={`${el.symbol}, atomic number ${el.number}`}
                    aria-pressed={selectedElement.number === el.number}
                    className={clsx(
                      styles.elementCell,
                      styles[el.category],
                      selectedElement.number === el.number && styles.active,
                    )}
                    style={{
                      gridColumn: colOffset + indexInRow,
                      gridRow: el.period - 7,
                    }}
                    onClick={() => setSelectedElement(el)}
                    onMouseEnter={() => setSelectedElement(el)}
                  >
                    <div className={styles.atomicNumber}>{el.number}</div>
                    <div className={styles.symbol}>{el.symbol}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FUIGlassPanel>

      <ModuleWorkbench
        breakdown={
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${elementName} (atomic number ${protons}, mass ${selectedElement.mass})`}
            summaryValue={`${selectedElement.symbol} #${protons}`}
          />
        }
      >
        <FUIGlassPanel className={styles.detailCard}>
          <div className={styles.panelHeader}>
            <h3 className={styles.detailTitle}>{elementName}</h3>
            <span className={styles.atomicBadge}>#{selectedElement.number}</span>
          </div>

          <div className={styles.detailPanel}>
            <div className={clsx(styles.largeSymbol, styles[selectedElement.category])}>
              {selectedElement.symbol}
            </div>
            <div className={styles.info}>
              <div className={styles.prop}>
                <span className={styles.propKey}>{t('label_no')}</span>
                <strong className={styles.propVal}>{selectedElement.number}</strong>
              </div>
              <div className={styles.prop}>
                <span className={styles.propKey}>{t('label_mass')}</span>
                <strong className={styles.propVal}>{selectedElement.mass}</strong>
              </div>
              <div className={styles.prop}>
                <span className={styles.propKey}>{t('label_group')}</span>
                <strong className={styles.propVal}>
                  {selectedElement.group} ({t('suffix_std')})
                </strong>
              </div>
              <div className={styles.prop}>
                <span className={styles.propKey}>{t('label_period')}</span>
                <strong className={styles.propVal}>
                  {selectedElement.period <= 7
                    ? selectedElement.period
                    : selectedElement.period === 8
                      ? `6 (${t('suffix_lan')})`
                      : `7 (${t('suffix_act')})`}
                </strong>
              </div>
              <div className={styles.prop}>
                <span className={styles.propKey}>{t('label_category')}</span>
                <strong className={styles.propVal}>{categoryLabel}</strong>
              </div>
            </div>
          </div>
        </FUIGlassPanel>
      </ModuleWorkbench>
    </div>
  );
};
