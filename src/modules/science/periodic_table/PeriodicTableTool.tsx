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
  alkali: '1 valence electron; soft, highly reactive metals forming +1 ions',
  alkaline: '2 valence electrons; reactive metals forming +2 ions',
  transition: 'Partially filled d-orbitals; variable oxidation states and high conductivity',
  lanthanide: '4f-block rare-earth metals with strong magnetic and optical properties',
  actinide: '5f-block heavy radioactive metals; mostly synthetic beyond Uranium',
  metalloid: 'Semiconductor bridge sharing metallic and nonmetallic traits',
  nonmetal: 'High electronegativity; gain or share electrons in covalent bonds',
  halogen: '7 valence electrons; reactive salt-formers needing 1 electron for an octet',
  noble: 'Complete valence shell; chemically inert monatomic gases',
  unknown: 'Superheavy synthetic element with predicted chemical behavior',
};

const getElementBlock = (el: Element): string => {
  if (el.period > 7) return 'f-block';
  if (el.number === 2) return 's-block';
  if (el.group <= 2) return 's-block';
  if (el.group >= 13) return 'p-block';
  return 'd-block';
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
  const block = getElementBlock(selectedElement);
  const categoryLabel = t(`category_${selectedElement.category}`);
  const elementName = t(`elements.${selectedElement.symbol}`);

  const breakdownSteps: BreakdownStep[] = [
    {
      label: 'Subatomic particles',
      input: `Z = ${protons}, Mass = ${selectedElement.mass}`,
      result: `${protons}p / ${neutrons}n / ${electrons}e`,
      detail: `Protons = ${protons}, Electrons = ${electrons}, Neutrons ~ round(${selectedElement.mass}) - ${protons} = ${neutrons}`,
    },
    {
      label: 'Period & orbital block',
      input: `Period ${actualPeriod}, Group ${selectedElement.group}`,
      result: `${actualPeriod} ${actualPeriod === 1 ? 'shell' : 'shells'} (${block})`,
      detail: `Period ${actualPeriod} sets ${actualPeriod} electron shell${actualPeriod === 1 ? '' : 's'}; valence electrons fill the ${block}`,
    },
    {
      label: 'Chemical family traits',
      input: categoryLabel,
      result: selectedElement.symbol,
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
            summaryFormula={`${elementName} (Z=${protons}, A~${roundedMass})`}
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
