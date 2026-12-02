import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIButton } from '@/components/core/FUIButton';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { usePracticeStreak } from '@/hooks/usePracticeStreak';
import styles from './ColorTheory.module.scss';
import { calculateColorDistance, calculateColorScore, type RGBColor, rgbToHex } from './logic';

const getRandomColor = (): RGBColor => ({
  r: Math.floor(Math.random() * 256),
  g: Math.floor(Math.random() * 256),
  b: Math.floor(Math.random() * 256),
});

export const ColorTheoryPractice: React.FC = () => {
  const { streak, recordCorrect, recordIncorrect } = usePracticeStreak('color_theory');
  const { t } = useTranslation(['color_theory', 'common']);
  const [targetColor, setTargetColor] = useState<RGBColor>(getRandomColor);
  const targetR = targetColor.r;
  const targetG = targetColor.g;
  const targetB = targetColor.b;

  const [userR, setUserR] = useState(128);
  const [userG, setUserG] = useState(128);
  const [userB, setUserB] = useState(128);

  const [matchScore, setMatchScore] = useState<number | null>(null);

  const generateColor = () => {
    setTargetColor(getRandomColor());
    setUserR(128);
    setUserG(128);
    setUserB(128);
    setMatchScore(null);
  };

  const handleSubmit = () => {
    if (matchScore !== null) return;
    const distance = calculateColorDistance([targetR, targetG, targetB], [userR, userG, userB]);
    const calculatedScore = calculateColorScore(distance);
    setMatchScore(calculatedScore);

    if (calculatedScore >= 90) {
      recordCorrect();
    } else {
      recordIncorrect();
    }
  };

  const targetHex = rgbToHex(targetR, targetG, targetB);
  const userHex = rgbToHex(userR, userG, userB);

  return (
    <FUIGlassPanel className={styles.practicePanel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{t('practice_title')}</h2>
        <span className={styles.streakBadge}>
          {t('streak', { ns: 'common' })}: {streak}
        </span>
      </div>

      <div className={styles.container}>
        <div className={clsx(styles.flexRow, styles.flexRowCentered)}>
          <div className={styles.centerCol}>
            <div className={styles.colorPreview} style={{ backgroundColor: targetHex }}>
              <span className={styles.hexDisplay}>
                {matchScore !== null ? (
                  <>
                    <span>{targetHex}</span>
                    <span className={styles.rgbSubtext}>
                      {targetR}, {targetG}, {targetB}
                    </span>
                  </>
                ) : (
                  t('target', { ns: 'common' })
                )}
              </span>
            </div>
          </div>

          <div className={styles.centerCol}>
            <div className={styles.colorPreview} style={{ backgroundColor: userHex }}>
              <span className={styles.hexDisplay}>
                {matchScore !== null ? (
                  <>
                    <span>{userHex}</span>
                    <span className={styles.rgbSubtext}>
                      {userR}, {userG}, {userB}
                    </span>
                  </>
                ) : (
                  t('result', { ns: 'common' })
                )}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.controlsFull}>
          <div className={styles.sliderGroup}>
            <label htmlFor="color-r-slider" className={styles.labelRed}>
              {t('label_red')} ({userR})
            </label>
            <CoreSlider id="color-r-slider" min={0} max={255} value={userR} onChange={setUserR} />
          </div>
          <div className={styles.sliderGroup}>
            <label htmlFor="color-g-slider" className={styles.labelGreen}>
              {t('label_green')} ({userG})
            </label>
            <CoreSlider id="color-g-slider" min={0} max={255} value={userG} onChange={setUserG} />
          </div>
          <div className={styles.sliderGroup}>
            <label htmlFor="color-b-slider" className={styles.labelBlue}>
              {t('label_blue')} ({userB})
            </label>
            <CoreSlider id="color-b-slider" min={0} max={255} value={userB} onChange={setUserB} />
          </div>
        </div>

        <div className={styles.actionRow}>
          <FUIButton onClick={handleSubmit} variant="solid" disabled={matchScore !== null}>
            {t('submit', { ns: 'common' })}
          </FUIButton>
          <FUIButton onClick={generateColor} variant="outline">
            {t('next', { ns: 'common' })}
          </FUIButton>
        </div>

        {matchScore !== null && (
          <div
            className={clsx(
              styles.feedbackPanel,
              matchScore >= 90 ? styles.correct : styles.incorrect,
            )}
          >
            {matchScore >= 90
              ? t('correct', { ns: 'common', defaultValue: 'Correct!' })
              : t('incorrect', { ns: 'common', defaultValue: 'Incorrect' })}{' '}
            ({matchScore}%)
          </div>
        )}
      </div>
    </FUIGlassPanel>
  );
};
